import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { GoogleUser } from '../types/expense';

// Initialize Firebase App instance safely (singleton)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Provider with verified least-privilege scopes
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive.file');

// Volatile in-memory token cache ONLY. Never saved to localStorage, sessionStorage, or IndexedDB.
let cachedAccessToken: string | null = null;
let isSigningIn = false;

/**
 * Format a Firebase User into a minimal clean GoogleUser object
 */
export function formatGoogleUser(user: User | null): GoogleUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

/**
 * Subscribe to authentication state changes.
 * Automatically clears volatile token memory when user logs out.
 */
export function subscribeToAuthChange(
  onUserChanged: (user: GoogleUser | null, token: string | null) => void
): () => void {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onUserChanged(formatGoogleUser(user), cachedAccessToken);
      } else if (!isSigningIn) {
        // User session restored from Firebase client storage, but volatile Drive token needs refresh or prompt
        onUserChanged(formatGoogleUser(user), null);
      }
    } else {
      cachedAccessToken = null;
      onUserChanged(null, null);
    }
  });
}

/**
 * Sign in using Google's official popup flow.
 * Captures access token in memory for Google Drive operations.
 */
export async function signInWithGoogle(): Promise<{ user: GoogleUser; token: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);

    if (!credential?.accessToken) {
      throw new Error('Could not obtain access token from Google identity provider.');
    }

    cachedAccessToken = credential.accessToken;
    const formatted = formatGoogleUser(result.user);
    if (!formatted) {
      throw new Error('Invalid user identity received.');
    }

    return { user: formatted, token: cachedAccessToken };
  } catch (error: any) {
    // Sanitize technical details for client display; never log tokens or secrets
    if (error?.code === 'auth/popup-closed-by-user') {
      throw new Error('Sign-in was canceled before completion.');
    } else if (error?.code === 'auth/popup-blocked') {
      throw new Error('Sign-in popup was blocked by your browser. Please allow popups for SmartSpend.');
    } else if (error?.code === 'auth/network-request-failed') {
      throw new Error('Network connection failed. Please check your internet connection.');
    }
    throw new Error('Google sign-in could not be completed. Please try again.');
  } finally {
    isSigningIn = false;
  }
}

/**
 * Terminate the user session and purge all in-memory credentials.
 */
export async function signOutUser(): Promise<void> {
  cachedAccessToken = null;
  await signOut(auth);
}

/**
 * Access the cached token in memory.
 */
export function getAccessToken(): string | null {
  return cachedAccessToken;
}

/**
 * Manually update the in-memory token (e.g. after interactive re-auth).
 */
export function setCachedAccessToken(token: string | null): void {
  cachedAccessToken = token;
}

/**
 * Get current authenticated user profile.
 */
export function getCurrentUser(): GoogleUser | null {
  return formatGoogleUser(auth.currentUser);
}
