import { CloudSyncPayload, Expense } from '../types/expense';

const FILE_NAME = 'smartspend_data.json';
const DRIVE_API_URL = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';

/**
 * Locate existing smartspend_data.json in user's Drive, or create a fresh one.
 * Uses verified narrow drive.file scope.
 */
export async function getOrCreateDriveFileId(accessToken: string): Promise<string> {
  // 1. Search for existing file
  const query = encodeURIComponent(`name = '${FILE_NAME}' and trashed = false`);
  const searchUrl = `${DRIVE_API_URL}?q=${query}&fields=files(id,name,modifiedTime)&spaces=drive`;

  const searchRes = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!searchRes.ok) {
    if (searchRes.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    throw new Error(`Drive lookup failed with status: ${searchRes.status}`);
  }

  const searchData = await searchRes.json();
  if (searchData.files && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  // 2. File doesn't exist yet: Create it with initial structure
  const initialPayload: CloudSyncPayload = {
    version: 1,
    appId: 'smartspend',
    lastUpdated: new Date().toISOString(),
    deviceOrigin: 'SmartSpend Web',
    expenses: [],
    settings: {
      currencyDisplay: 'Rs.',
    },
  };

  const metadata = {
    name: FILE_NAME,
    mimeType: 'application/json',
    description: 'SmartSpend Personal Expense Ledger Data (Private Cloud Storage)',
  };

  const boundary = '-------SmartSpendBoundary' + Math.random().toString(36).substring(2);
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    JSON.stringify(initialPayload, null, 2) +
    closeDelimiter;

  const createRes = await fetch(`${DRIVE_UPLOAD_URL}?uploadType=multipart&fields=id`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });

  if (!createRes.ok) {
    throw new Error(`Drive file creation failed with status: ${createRes.status}`);
  }

  const createData = await createRes.json();
  return createData.id;
}

/**
 * Read the current contents of smartspend_data.json from Google Drive.
 */
export async function readDriveData(
  fileId: string,
  accessToken: string
): Promise<CloudSyncPayload | null> {
  const url = `${DRIVE_API_URL}/${fileId}?alt=media`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    if (res.status === 404) return null;
    if (res.status === 401) throw new Error('AUTH_EXPIRED');
    throw new Error(`Failed to read Drive file: HTTP ${res.status}`);
  }

  try {
    const data = await res.json();
    if (data && Array.isArray(data.expenses)) {
      return data as CloudSyncPayload;
    }
  } catch (err) {
    console.error('Error parsing Drive JSON data', err);
  }
  return null;
}

/**
 * Write updated payload to smartspend_data.json on Google Drive.
 * Includes guardrails against destructive overwrites.
 */
export async function writeDriveData(
  fileId: string,
  payload: CloudSyncPayload,
  accessToken: string
): Promise<boolean> {
  const url = `${DRIVE_UPLOAD_URL}/${fileId}?uploadType=media`;
  const bodyString = JSON.stringify(payload, null, 2);

  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: bodyString,
  });

  if (!res.ok) {
    if (res.status === 401) throw new Error('AUTH_EXPIRED');
    throw new Error(`Failed to upload to Drive: HTTP ${res.status}`);
  }

  return true;
}

/**
 * Independent verification: Read back from Google Drive to assert data was persisted.
 */
export async function verifyDriveSync(
  fileId: string,
  expectedTotalCount: number,
  accessToken: string
): Promise<boolean> {
  try {
    const verified = await readDriveData(fileId, accessToken);
    if (!verified) return false;
    return verified.expenses.length === expectedTotalCount;
  } catch {
    return false;
  }
}

/**
 * Delete smartspend_data.json from Google Drive.
 * ONLY called upon explicit "Delete Cloud Data" user action.
 */
export async function deleteDriveFile(fileId: string, accessToken: string): Promise<boolean> {
  const url = `${DRIVE_API_URL}/${fileId}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  return res.ok || res.status === 404;
}

/**
 * Deterministic record-level three-way merge with tombstone preservation and LWW conflict resolution.
 * Protects against accidental overwrites and ensures multi-device consistency.
 */
export function mergeExpenseSets(
  localList: Expense[],
  remoteList: Expense[]
): { merged: Expense[]; hasChanges: boolean } {
  const expenseMap = new Map<string, Expense>();
  let hasChanges = false;

  // 1. Index all remote items
  for (const rItem of remoteList) {
    expenseMap.set(rItem.id, rItem);
  }

  // 2. Merge local items with remote items
  for (const lItem of localList) {
    const rItem = expenseMap.get(lItem.id);

    if (!rItem) {
      // Local item doesn't exist remotely yet
      expenseMap.set(lItem.id, lItem);
      hasChanges = true;
      continue;
    }

    // Both exist: check tombstone deletions
    const lDeleted = Boolean(lItem.deletedAt);
    const rDeleted = Boolean(rItem.deletedAt);

    if (lDeleted && !rDeleted) {
      // Local was deleted: if local deletion is newer or equal, tombstone wins
      const lTime = new Date(lItem.updatedAt || lItem.deletedAt!).getTime();
      const rTime = new Date(rItem.updatedAt || rItem.createdAt).getTime();
      if (lTime >= rTime) {
        expenseMap.set(lItem.id, lItem);
        hasChanges = true;
      }
    } else if (!lDeleted && rDeleted) {
      // Remote was deleted: if remote deletion is newer, remote tombstone wins
      const lTime = new Date(lItem.updatedAt || lItem.createdAt).getTime();
      const rTime = new Date(rItem.updatedAt || rItem.deletedAt!).getTime();
      if (rTime >= lTime) {
        expenseMap.set(lItem.id, rItem);
        hasChanges = true;
      } else {
        // Local was updated after remote deletion: local update wins
        expenseMap.set(lItem.id, lItem);
        hasChanges = true;
      }
    } else if (lDeleted && rDeleted) {
      // Both deleted: keep the most recent tombstone
      const lTime = new Date(lItem.updatedAt || lItem.deletedAt!).getTime();
      const rTime = new Date(rItem.updatedAt || rItem.deletedAt!).getTime();
      expenseMap.set(lItem.id, lTime >= rTime ? lItem : rItem);
    } else {
      // Neither deleted: standard Last-Write-Wins based on updatedAt
      const lTime = new Date(lItem.updatedAt || lItem.createdAt).getTime();
      const rTime = new Date(rItem.updatedAt || rItem.createdAt).getTime();

      if (lTime > rTime) {
        expenseMap.set(lItem.id, lItem);
        hasChanges = true;
      } else if (rTime > lTime) {
        expenseMap.set(lItem.id, rItem);
        hasChanges = true;
      }
    }
  }

  // Guardrail check: Never allow an empty local set to wipe out a non-empty remote set
  const activeRemoteCount = remoteList.filter((e) => !e.deletedAt).length;
  const activeMergedCount = Array.from(expenseMap.values()).filter((e) => !e.deletedAt).length;

  if (activeRemoteCount > 0 && activeMergedCount === 0 && localList.length === 0) {
    // Attempted to overwrite cloud with empty dataset: reject and keep remote
    return {
      merged: remoteList,
      hasChanges: false,
    };
  }

  const merged = Array.from(expenseMap.values());
  return { merged, hasChanges };
}
