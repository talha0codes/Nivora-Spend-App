import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Shield, Lock, FileCheck, CheckCircle2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueWithGoogle: () => void;
  isConnecting?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onContinueWithGoogle,
  isConnecting = false,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Connect with Google"
      subtitle="Private multi-device cloud synchronization for SmartSpend"
      maxWidth="md"
    >
      <div className="space-y-5">
        {/* Privacy & Scope Transparency */}
        <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800 space-y-3">
          <div className="flex items-center gap-2 text-emerald-400">
            <Shield className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Privacy First & Least Privilege Guarantee
            </span>
          </div>

          <p className="text-xs text-neutral-300 leading-relaxed">
            SmartSpend uses your Google account to sign you in and synchronize your expenses across devices. We only request the minimum permissions needed to operate:
          </p>

          <ul className="space-y-2 text-xs text-neutral-400">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-neutral-200">Basic Account Info:</strong> Your name and email to identify your personal session.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-neutral-200">App-Specific Drive Access:</strong> Creates and reads <code className="text-emerald-400 font-mono text-[11px]">smartspend_data.json</code> in your personal Drive.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-neutral-200">Zero Unrelated Access:</strong> SmartSpend cannot see, search, or open any other Google Drive files, emails, or personal documents.
              </span>
            </li>
          </ul>
        </div>

        {/* Google Sign-in CTA */}
        <div className="pt-2 flex flex-col items-center gap-3">
          <button
            onClick={onContinueWithGoogle}
            disabled={isConnecting}
            className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl bg-neutral-100 hover:bg-white text-neutral-900 font-medium text-sm transition-all shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            {/* Google Logo SVG */}
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{isConnecting ? 'Connecting to Google...' : 'Continue with Google'}</span>
          </button>

          <p className="text-[11px] text-neutral-500 text-center">
            By continuing, SmartSpend will establish a secure session with Google Identity. No passwords are stored.
          </p>
        </div>
      </div>
    </Modal>
  );
};
