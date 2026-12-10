import { Check, FolderSync, LogOut, RefreshCw } from 'lucide-react';
import type { User } from 'firebase/auth';
import { TARGET_DRIVE_FOLDER_NAME } from '../lib/googleDriveCakes';

export interface DriveSyncState {
  user: User | null;
  isSyncing: boolean;
  hasSynced: boolean;
  folderName: string | null;
  matchedPhotoCount: number;
  matchedDescriptionCount: number;
  error: string | null;
}

interface GoogleDriveSyncBarProps {
  syncState: DriveSyncState;
  onSignInAndSync: () => void;
  onResync: () => void;
  onSignOut: () => void;
  compact?: boolean;
}

export function GoogleDriveSyncBar({
  syncState,
  onSignInAndSync,
  onResync,
  onSignOut,
  compact = false,
}: GoogleDriveSyncBarProps) {
  const {
    user,
    isSyncing,
    hasSynced,
    folderName,
    matchedPhotoCount,
    matchedDescriptionCount,
    error,
  } = syncState;

  return (
    <div
      data-testid="drive-sync-bar"
      className={`border border-black/12 bg-[#F9F9F7] ${
        compact ? 'px-4 py-3' : 'px-5 py-4 sm:px-6'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754]">
            <FolderSync className="h-3.5 w-3.5 text-[#C4161C]" aria-hidden="true" />
            <span>
              Google Drive Archive · “{folderName ?? TARGET_DRIVE_FOLDER_NAME}”
            </span>
          </div>

          {hasSynced ? (
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#111111]">
              <span className="inline-flex items-center gap-1 font-medium text-[#C4161C]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Synced from Drive
              </span>
              <span className="text-[#575754]">
                {matchedPhotoCount} cake photos &amp; {matchedDescriptionCount} descriptions loaded
                {user?.email ? ` (${user.email})` : ''}.
              </span>
            </p>
          ) : (
            <p className="mt-1 text-xs leading-relaxed text-[#575754]">
              All 21 studio cake photographs &amp; descriptions from{' '}
              <span className="font-medium text-[#111111]">“{TARGET_DRIVE_FOLDER_NAME}”</span> are
              loaded. Sign in with Google to pull live updates directly from your Drive folder.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!user ? (
            <button
              type="button"
              onClick={onSignInAndSync}
              disabled={isSyncing}
              className="gsi-material-button"
              aria-label="Sign in with Google to load the complete 21 cakes folder from Google Drive"
            >
              <div className="gsi-material-button-state" />
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {isSyncing ? 'Connecting Drive…' : 'Sign in with Google'}
                </span>
              </div>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onResync}
                disabled={isSyncing}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-black/15 bg-white px-3.5 py-2 text-xs font-medium text-[#111111] transition-colors hover:border-[#C4161C] hover:text-[#C4161C] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSyncing ? 'Syncing 21 Cakes…' : 'Refresh Drive Folder'}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-black/12 bg-white px-3 py-2 text-xs text-[#575754] transition-colors hover:border-black/30 hover:text-[#111111]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2.5 border-t border-black/8 pt-2.5 text-xs text-[#C4161C]">
          {error}
        </p>
      )}
    </div>
  );
}
