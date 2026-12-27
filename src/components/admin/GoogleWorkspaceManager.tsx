import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  HardDrive,
  Image as ImageIcon,
  LogOut,
  Plus,
  RefreshCw,
  Replace,
  Save,
  Table2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState, type FormEvent} from 'react';
import {formatFileSize} from '../../data/verifiedPortfolio';
import {
  connectGoogleWorkspaceAccount,
  disconnectGoogleWorkspaceAccount,
  getGoogleAccessToken,
  initGoogleWorkspaceAuth,
  type GoogleWorkspaceSessionState,
} from '../../lib/googleAuth';
import {
  buildMigrationPreview,
  deleteDriveMedia,
  deleteGoogleSheetRecord,
  disconnectGoogleWorkspaceServer,
  DRIVE_SUBFOLDERS,
  fetchAllGoogleSheets,
  fetchDriveMediaBlob,
  fetchGoogleStatus,
  fetchServerGoogleAuthUrl,
  initializeGoogleWorkspace,
  reorderGoogleSheetRecords,
  replaceDriveMedia,
  runGoogleMigration,
  runWorkspaceDiagnostics,
  setDriveMediaPublished,
  setGooglePublicSourceEnabled,
  SHEET_TABS,
  syncGooglePublicCache,
  testServerGoogleTokenRefresh,
  uploadDriveMedia,
  upsertGoogleSheetRecord,
  type DriveSubfolderName,
  type GoogleWorkspaceStatus,
  type SheetRowRecord,
  type SheetTabName,
  type WorkspaceDiagnosticsReport,
} from '../../services/googleWorkspaceService';
import type {PortfolioSnapshot} from '../../types/portfolio';
import {BTN_PRIMARY, BTN_SECONDARY, INPUT_CLS, LABEL_CLS, ToggleSwitch} from './adminUi';

type WorkspaceSubTab = 'overview' | 'migration' | 'sheets' | 'drive';

interface ConfirmDialogState {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'danger' | 'accent';
  onConfirm: () => Promise<void> | void;
}

function GoogleSignInButton({
  busy,
  onClick,
}: {
  busy: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={onClick}
      className="inline-flex min-h-[42px] cursor-pointer items-center gap-3 rounded-lg border border-[#DADCE0] bg-white px-4 py-2 text-sm font-medium text-[#1F1F1F] shadow-sm transition-all hover:bg-[#F8F9FA] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <svg
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        className="h-5 w-5 shrink-0"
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
      <span>{busy ? 'Connecting to Google…' : 'Sign in with Google'}</span>
    </button>
  );
}

function ConfirmModal({
  state,
  busy,
  onCancel,
}: {
  state: ConfirmDialogState | null;
  busy: boolean;
  onCancel: () => void;
}) {
  if (!state) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-confirm-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#B76E79]/35 bg-[#19060E] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <h3 id="google-confirm-title" className="font-editorial text-xl font-semibold text-[#F1E5DC]">
            {state.title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close confirmation dialog"
            className="cursor-pointer rounded-lg p-1 text-[#B9A9AF] hover:bg-[#2A0B18] hover:text-[#F1E5DC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-sm leading-[1.6] text-[#D9CAD0]">{state.description}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button type="button" onClick={onCancel} disabled={busy} className={BTN_SECONDARY}>
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void state.onConfirm()}
            className={
              state.tone === 'danger'
                ? 'inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#9B4154] px-4 py-2 text-xs font-semibold text-[#F1E5DC] hover:bg-[#B24D62] disabled:opacity-50'
                : BTN_PRIMARY
            }
          >
            {busy ? 'Processing…' : state.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function GoogleWorkspaceManager({
  migrationSourceSnapshot,
  onSuccess,
  onError,
  onPublicSourceChanged,
}: {
  migrationSourceSnapshot: PortfolioSnapshot;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
  onPublicSourceChanged?: () => Promise<void> | void;
}) {
  const [subTab, setSubTab] = useState<WorkspaceSubTab>('overview');
  const [googleSession, setGoogleSession] = useState<GoogleWorkspaceSessionState>(() => ({
    connected: Boolean(getGoogleAccessToken()),
    email: null,
  }));
  const [status, setStatus] = useState<GoogleWorkspaceStatus | null>(null);
  const [sheetsData, setSheetsData] = useState<Record<SheetTabName, SheetRowRecord[]> | null>(null);
  const [selectedTab, setSelectedTab] = useState<SheetTabName>('Skills');
  const [editingRecord, setEditingRecord] = useState<{
    originalUpdatedAt?: string;
    isNew: boolean;
    draft: SheetRowRecord;
  } | null>(null);

  const [uploadFolder, setUploadFolder] = useState<DriveSubfolderName>('Certificates');
  const [uploadLinkedTab, setUploadLinkedTab] = useState<string>('Certificates');
  const [uploadLinkedId, setUploadLinkedId] = useState<string>('');
  const [uploadNotes, setUploadNotes] = useState<string>('');
  const [uploadPublished, setUploadPublished] = useState<boolean>(false);
  const [selectedUploadFile, setSelectedUploadFile] = useState<File | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceTarget, setReplaceTarget] = useState<SheetRowRecord | null>(null);

  const [overwriteMigration, setOverwriteMigration] = useState(false);
  const [previewMedia, setPreviewMedia] = useState<{
    url: string;
    fileName: string;
    mimeType: string;
  } | null>(null);

  const [busy, setBusy] = useState(false);
  const [loadingSheets, setLoadingSheets] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmDialogState | null>(null);
  const [diagnostics, setDiagnostics] = useState<WorkspaceDiagnosticsReport | null>(null);
  const oauthPopupRef = useRef<Window | null>(null);
  const oauthPollRef = useRef<number | null>(null);

  const serverRefreshActive = Boolean(status?.oauth?.hasRefreshToken && !status?.oauth?.revoked);
  const isGoogleConnected = googleSession.connected || serverRefreshActive;
  const activeGoogleEmail =
    status?.oauth?.connectedEmail || googleSession.email || status?.config?.connectedEmail || null;

  const migrationPreview = useMemo(
    () => buildMigrationPreview(migrationSourceSnapshot),
    [migrationSourceSnapshot]
  );

  const stopOAuthPolling = useCallback(() => {
    if (oauthPollRef.current !== null) {
      window.clearInterval(oauthPollRef.current);
      oauthPollRef.current = null;
    }
  }, []);

  const refreshStatus = useCallback(async () => {
    try {
      const next = await fetchGoogleStatus();
      setStatus(next);
    } catch (err) {
      onError(err);
    }
  }, [onError]);

  const loadSheets = useCallback(async () => {
    if (!getGoogleAccessToken() && !serverRefreshActive) return;
    setLoadingSheets(true);
    try {
      const res = await fetchAllGoogleSheets();
      setSheetsData(res.sheets);
    } catch (err) {
      onError(err);
    } finally {
      setLoadingSheets(false);
    }
  }, [onError, serverRefreshActive]);

  useEffect(() => {
    void refreshStatus();
    const unsub = initGoogleWorkspaceAuth((next) => {
      setGoogleSession(next);
    });
    return () => unsub();
  }, [refreshStatus]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!oauthPopupRef.current || event.source !== oauthPopupRef.current) return;
      if (event.data?.type === 'GOOGLE_OAUTH_SUCCESS') {
        stopOAuthPolling();
        oauthPopupRef.current = null;
        setBusy(false);
        void (async () => {
          await refreshStatus();
          onSuccess('Google account connected with encrypted server-side refresh token.');
        })();
      } else if (event.data?.type === 'GOOGLE_OAUTH_ERROR') {
        stopOAuthPolling();
        oauthPopupRef.current = null;
        setBusy(false);
        onError(new Error(String(event.data.error || 'Google authorization failed.')));
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      stopOAuthPolling();
    };
  }, [onError, onSuccess, refreshStatus, stopOAuthPolling]);

  useEffect(() => {
    if (isGoogleConnected && status?.config.spreadsheetId) {
      void loadSheets();
    }
  }, [isGoogleConnected, status?.config.spreadsheetId, loadSheets]);

  useEffect(() => {
    return () => {
      if (previewMedia?.url) {
        URL.revokeObjectURL(previewMedia.url);
      }
    };
  }, [previewMedia]);

  const handleConnectGoogle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (status?.oauth?.serverOAuthConfigured) {
        const {url} = await fetchServerGoogleAuthUrl();
        const popup = window.open(url, 'google_workspace_oauth', 'width=560,height=680');
        if (!popup) {
          setBusy(false);
          onError(new Error('Pop-up was blocked. Allow pop-ups for this site and try again.'));
          return;
        }
        oauthPopupRef.current = popup;
        stopOAuthPolling();
        oauthPollRef.current = window.setInterval(() => {
          if (!popup.closed) return;
          stopOAuthPolling();
          oauthPopupRef.current = null;
          setBusy(false);
          void refreshStatus();
        }, 500);
        return;
      }

      const next = await connectGoogleWorkspaceAccount();
      setGoogleSession(next);
      onSuccess(`Connected Google account (${next.email || 'verified'}) in preview pop-up mode.`);
      await refreshStatus();
      if (status?.config.spreadsheetId) {
        await loadSheets();
      }
      setBusy(false);
    } catch (err) {
      setBusy(false);
      onError(
        err instanceof Error
          ? err
          : new Error('Google sign-in was cancelled or blocked. Allow pop-ups and try again.')
      );
    }
  };

  const handleTestRefresh = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await testServerGoogleTokenRefresh();
      await refreshStatus();
      onSuccess(
        `Automatic token refresh succeeded for ${result.connectedEmail || 'connected account'}.`
      );
    } catch (err) {
      await refreshStatus();
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleRunDiagnostics = () => {
    setConfirmState({
      title: 'Run live Google Workspace integration test?',
      description:
        'This safely creates a temporary hidden row in Skills and a tiny private PDF in Other-Media, verifies read/write/download/replace (plus server-side refresh if enabled), and deletes both test items automatically.',
      confirmLabel: 'Run Integration Test',
      tone: 'accent',
      onConfirm: async () => {
        setBusy(true);
        try {
          const report = await runWorkspaceDiagnostics();
          setDiagnostics(report);
          await refreshStatus();
          if (report.passed) {
            onSuccess('Live Google Workspace diagnostics finished with no failures.');
          } else {
            onError(new Error('One or more diagnostic checks failed. Review the results card.'));
          }
        } catch (err) {
          onError(err);
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const handleDisconnectGoogle = () => {
    setConfirmState({
      title: 'Disconnect Google account?',
      description:
        'This ends your in-memory Google Drive and Sheets session in this browser. Your existing Drive folders and Portfolio-Database spreadsheet will NOT be deleted.',
      confirmLabel: 'Disconnect Account',
      tone: 'accent',
      onConfirm: async () => {
        setBusy(true);
        try {
          await disconnectGoogleWorkspaceAccount();
          await disconnectGoogleWorkspaceServer(false);
          setGoogleSession({connected: false, email: null});
          setSheetsData(null);
          await refreshStatus();
          onSuccess('Google account disconnected safely.');
        } catch (err) {
          onError(err);
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const handleInitializeWorkspace = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const cfg = await initializeGoogleWorkspace();
      await refreshStatus();
      await loadSheets();
      onSuccess(
        `Workspace ready: Nexora-Portfolio-Database & Portfolio-Database (${cfg.spreadsheetId?.slice(0, 12)}…) verified.`
      );
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleSyncCache = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await syncGooglePublicCache();
      await refreshStatus();
      await loadSheets();
      if (onPublicSourceChanged) await onPublicSourceChanged();
      onSuccess(
        `Public cache refreshed from Google Sheets (${result.publishedMediaCount} published media file(s)).`
      );
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePublicSource = (nextEnabled: boolean) => {
    setConfirmState({
      title: nextEnabled
        ? 'Switch public portfolio to Google Sheets?'
        : 'Switch public portfolio back to existing source?',
      description: nextEnabled
        ? 'Visitors will see published content from the synced Portfolio-Database cache. Your existing Firebase config and records remain completely untouched.'
        : 'Visitors will read from the existing portfolio source again. Your Google Sheets data and Drive files remain safely stored.',
      confirmLabel: nextEnabled ? 'Use Google Sheets Cache' : 'Use Existing Source',
      tone: 'accent',
      onConfirm: async () => {
        setBusy(true);
        try {
          await setGooglePublicSourceEnabled(nextEnabled);
          await refreshStatus();
          if (onPublicSourceChanged) await onPublicSourceChanged();
          onSuccess(
            nextEnabled
              ? 'Public portfolio now reads published records from Google Sheets.'
              : 'Public portfolio switched back to the existing data source.'
          );
        } catch (err) {
          onError(err);
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      source: 'existing-portfolio-snapshot',
      snapshot: migrationSourceSnapshot,
      mappedSheets: migrationPreview.mappedTabs,
      issues: migrationPreview.issues,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onSuccess('Exported portfolio JSON backup.');
  };

  const handleRunMigration = () => {
    setConfirmState({
      title: overwriteMigration
        ? 'Migrate and overwrite matching Sheet IDs?'
        : 'Migrate existing records into Google Sheets?',
      description: overwriteMigration
        ? `This will write ${migrationPreview.totalRecords} mapped records across 16 tabs in Portfolio-Database and update any matching existing IDs. Existing Firebase data is NOT deleted.`
        : `This will add new records from the ${migrationPreview.totalRecords} mapped items into Portfolio-Database while skipping any IDs that already exist. Existing Firebase data is NOT deleted.`,
      confirmLabel: 'Run Migration',
      tone: 'accent',
      onConfirm: async () => {
        setBusy(true);
        try {
          const result = await runGoogleMigration(migrationPreview.mappedTabs, overwriteMigration);
          await refreshStatus();
          await loadSheets();
          onSuccess(
            `Migration complete: ${result.created} created, ${result.updated} updated, ${result.skipped} skipped.`
          );
        } catch (err) {
          onError(err);
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const startNewRow = () => {
    const headers = status?.sheetHeaders[selectedTab] || [];
    const draft: SheetRowRecord = {};
    for (const h of headers) {
      if (h === 'published') draft[h] = 'true';
      else if (h === 'visibility') draft[h] = 'published';
      else if (h === 'order') draft[h] = String((sheetsData?.[selectedTab]?.length || 0) + 1);
      else draft[h] = '';
    }
    setEditingRecord({isNew: true, draft});
  };

  const handleSaveSheetRow = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingRecord || busy) return;
    setBusy(true);
    try {
      const result = await upsertGoogleSheetRecord(
        selectedTab,
        editingRecord.draft,
        editingRecord.originalUpdatedAt
      );
      setEditingRecord(null);
      await loadSheets();
      await refreshStatus();
      if (onPublicSourceChanged) await onPublicSourceChanged();
      onSuccess(
        `${selectedTab} record "${result.record.id}" ${result.action} in Google Sheets.`
      );
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleSheetRowVisibility = async (row: SheetRowRecord, nextVisible: boolean) => {
    if (busy) return;
    setBusy(true);
    try {
      await upsertGoogleSheetRecord(
        selectedTab,
        {
          ...row,
          published: nextVisible ? 'true' : 'false',
          visibility: nextVisible ? 'published' : 'hidden',
        },
        row.updatedAt
      );
      await loadSheets();
      await refreshStatus();
      if (onPublicSourceChanged) await onPublicSourceChanged();
      onSuccess(`"${row.id}" is now ${nextVisible ? 'published' : 'hidden'}.`);
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSheetRow = (row: SheetRowRecord) => {
    setConfirmState({
      title: `Delete "${row.id}" from ${selectedTab}?`,
      description:
        'This permanently deletes the row from your Google Sheets Portfolio-Database and refreshes the public cache.',
      confirmLabel: 'Delete Row',
      tone: 'danger',
      onConfirm: async () => {
        setBusy(true);
        try {
          await deleteGoogleSheetRecord(selectedTab, row.id);
          await loadSheets();
          await refreshStatus();
          if (onPublicSourceChanged) await onPublicSourceChanged();
          onSuccess(`Deleted "${row.id}" from ${selectedTab}.`);
        } catch (err) {
          onError(err);
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const handleMoveSheetRow = async (index: number, direction: -1 | 1) => {
    const rows = [...(sheetsData?.[selectedTab] || [])].sort(
      (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)
    );
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= rows.length || busy) return;
    const swapped = [...rows];
    const [moved] = swapped.splice(index, 1);
    swapped.splice(targetIdx, 0, moved);
    setBusy(true);
    try {
      await reorderGoogleSheetRecords(
        selectedTab,
        swapped.map((r) => r.id)
      );
      await loadSheets();
      if (onPublicSourceChanged) await onPublicSourceChanged();
      onSuccess(`Reordered ${selectedTab} rows in Google Sheets.`);
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadDriveFile = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedUploadFile || busy) {
      onError(new Error('Choose a PDF or image file (JPEG, PNG, WEBP) to upload.'));
      return;
    }
    setBusy(true);
    try {
      const result = await uploadDriveMedia({
        file: selectedUploadFile,
        folderName: uploadFolder,
        linkedTab: uploadLinkedTab,
        linkedRecordId: uploadLinkedId.trim(),
        notes: uploadNotes.trim(),
        published: uploadPublished,
      });
      setSelectedUploadFile(null);
      setUploadLinkedId('');
      setUploadNotes('');
      setUploadPublished(false);
      if (uploadInputRef.current) uploadInputRef.current.value = '';
      await loadSheets();
      await refreshStatus();
      if (onPublicSourceChanged) await onPublicSourceChanged();
      onSuccess(
        `Uploaded "${result.mediaRecord.fileName}" to ${uploadFolder} (Drive ID: ${result.driveFileId}).`
      );
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handlePreviewDriveFile = async (row: SheetRowRecord) => {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await fetchDriveMediaBlob(row.driveFileId, false);
      if (previewMedia?.url) URL.revokeObjectURL(previewMedia.url);
      setPreviewMedia({
        url: URL.createObjectURL(blob),
        fileName: row.fileName || 'preview',
        mimeType: row.mimeType || blob.type,
      });
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadDriveFile = async (row: SheetRowRecord) => {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await fetchDriveMediaBlob(row.driveFileId, true);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = row.fileName || 'download';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleMediaVisibility = async (row: SheetRowRecord, nextPublished: boolean) => {
    if (busy) return;
    setBusy(true);
    try {
      await setDriveMediaPublished(row.driveFileId, nextPublished);
      await loadSheets();
      await refreshStatus();
      if (onPublicSourceChanged) await onPublicSourceChanged();
      onSuccess(
        `"${row.fileName}" is now ${nextPublished ? 'published for the public site' : 'private (admin only)'}.`
      );
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDriveFile = (row: SheetRowRecord) => {
    setConfirmState({
      title: `Delete "${row.fileName}" from Google Drive?`,
      description:
        'This deletes the file from your private Drive folder, removes it from Media-Registry, and clears any published public cache copy.',
      confirmLabel: 'Delete File',
      tone: 'danger',
      onConfirm: async () => {
        setBusy(true);
        try {
          await deleteDriveMedia(row.driveFileId, row.id);
          await loadSheets();
          await refreshStatus();
          if (onPublicSourceChanged) await onPublicSourceChanged();
          onSuccess(`Deleted "${row.fileName}" from Google Drive.`);
        } catch (err) {
          onError(err);
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const handleReplaceFileSelected = async (file: File) => {
    if (!replaceTarget) return;
    const target = replaceTarget;
    setReplaceTarget(null);
    setConfirmState({
      title: `Replace "${target.fileName}" with "${file.name}"?`,
      description:
        'This keeps the same Drive file ID and updates the file contents in place inside Google Drive.',
      confirmLabel: 'Replace File',
      tone: 'accent',
      onConfirm: async () => {
        setBusy(true);
        try {
          await replaceDriveMedia(target.driveFileId, file);
          await loadSheets();
          await refreshStatus();
          if (onPublicSourceChanged) await onPublicSourceChanged();
          onSuccess(`Replaced "${target.fileName}" in Google Drive.`);
        } catch (err) {
          onError(err);
        } finally {
          setBusy(false);
          setConfirmState(null);
          if (replaceInputRef.current) replaceInputRef.current.value = '';
        }
      },
    });
  };

  const cfg = status?.config;
  const workspaceReady = Boolean(cfg?.spreadsheetId && cfg?.rootFolderId);
  const currentTabRows = useMemo(
    () =>
      [...(sheetsData?.[selectedTab] || [])].sort(
        (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)
      ),
    [sheetsData, selectedTab]
  );
  const mediaRows = useMemo(() => sheetsData?.['Media-Registry'] || [], [sheetsData]);

  return (
    <div className="space-y-6">
      {/* Header & Connection Status */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#B76E79]/28 bg-[#19060E] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D9A0A7]">
            Google Workspace Data System
          </p>
          <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#F1E5DC]">
            Google Sheets &amp; Google Drive
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[#B9A9AF]">
            Manage structured portfolio data in <span className="text-[#F1E5DC]">Portfolio-Database</span>{' '}
            and private files in <span className="text-[#F1E5DC]">Nexora-Portfolio-Database</span>{' '}
            using least-privilege app-scoped access (<span className="font-mono text-xs">drive.file</span> only — no access to unrelated personal Drive files or spreadsheets).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!isGoogleConnected ? (
            <GoogleSignInButton busy={busy} onClick={() => void handleConnectGoogle()} />
          ) : (
            <>
              <span className="inline-flex items-center gap-2 rounded-lg border border-[#8FD1AE]/40 bg-[#10261C] px-3 py-2 text-xs font-medium text-[#D7F5E5]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#8FD1AE]" aria-hidden="true" />
                {activeGoogleEmail || 'Google Connected'}
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={handleDisconnectGoogle}
                className={BTN_SECONDARY}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Disconnect
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ['overview', 'Overview & Setup', Database],
            ['migration', 'Migration Preview', RefreshCw],
            ['sheets', 'Sheets Editor (16 Tabs)', Table2],
            ['drive', 'Drive File Manager', HardDrive],
          ] as const
        ).map(([id, label, Icon]) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#E7B8A8]/55 bg-[#351020] text-[#F1E5DC]'
                  : 'border-[#B76E79]/22 bg-[#16060D] text-[#B9A9AF] hover:bg-[#220914] hover:text-[#F1E5DC]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 text-[#E7B8A8]" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Overview & Setup */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
                  Workspace Resources
                </h3>
                {cfg?.spreadsheetUrl && (
                  <a
                    href={cfg.spreadsheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E7B8A8] hover:text-[#F1E5DC]"
                  >
                    Open Sheet
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
              <div className="space-y-2 text-xs text-[#D9CAD0]">
                <p>
                  <strong className="text-[#E7B8A8]">Spreadsheet ID:</strong>{' '}
                  <span className="font-mono break-all">
                    {cfg?.spreadsheetId || 'Not initialized yet'}
                  </span>
                </p>
                <p>
                  <strong className="text-[#E7B8A8]">Root Drive Folder:</strong>{' '}
                  <span className="font-mono break-all">
                    {cfg?.rootFolderId || 'Not initialized yet'}
                  </span>
                </p>
                <p>
                  <strong className="text-[#E7B8A8]">Last Synced:</strong>{' '}
                  {cfg?.lastSyncedAt ? new Date(cfg.lastSyncedAt).toLocaleString() : 'Never'}
                </p>
                <p>
                  <strong className="text-[#E7B8A8]">Public Cache Files:</strong>{' '}
                  {status?.publishedMediaCount ?? 0} published file(s)
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={busy || !isGoogleConnected}
                  onClick={() => void handleInitializeWorkspace()}
                  className={BTN_PRIMARY}
                >
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  {workspaceReady ? 'Verify / Reuse Workspace' : 'Initialize Workspace'}
                </button>
                <button
                  type="button"
                  disabled={busy || !isGoogleConnected || !workspaceReady}
                  onClick={() => void handleSyncCache()}
                  className={BTN_SECONDARY}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingSheets ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  Refresh Public Cache
                </button>
                <button
                  type="button"
                  disabled={busy || !isGoogleConnected || !workspaceReady}
                  onClick={handleRunDiagnostics}
                  className={BTN_SECONDARY}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Run Live Test
                </button>
                <button type="button" onClick={handleExportBackup} className={BTN_SECONDARY}>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Backup JSON
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6 space-y-4">
              <h3 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
                Public Website Data Source
              </h3>
              <p className="text-xs leading-[1.65] text-[#B9A9AF]">
                Keep your existing portfolio source active until you initialize{' '}
                <span className="text-[#F1E5DC]">Portfolio-Database</span>, migrate your records,
                and verify everything. When enabled, visitors receive only published records from
                the server-side cache — no OAuth tokens are ever sent to visitors.
              </p>
              <div className="flex items-center justify-between gap-4 rounded-lg border border-[#B76E79]/20 bg-[#14050B] px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-[#F1E5DC]">
                    Serve Public Portfolio from Google Sheets Cache
                  </p>
                  <p className="text-[11px] text-[#B9A9AF]">
                    {status?.cacheAvailable
                      ? `Latest cache ready (${status.cacheUpdatedAt ? new Date(status.cacheUpdatedAt).toLocaleString() : 'synced'})`
                      : 'Sync Google Sheets once before enabling'}
                  </p>
                </div>
                <ToggleSwitch
                  checked={Boolean(cfg?.useGooglePublicSource)}
                  disabled={busy || (!status?.cacheAvailable && !cfg?.useGooglePublicSource)}
                  ariaLabel="Toggle public portfolio Google Sheets source"
                  onLabel="Google Sheets"
                  offLabel="Existing"
                  onChange={handleTogglePublicSource}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-3">
                {DRIVE_SUBFOLDERS.map((sub) => (
                  <div
                    key={sub}
                    className="rounded-lg border border-[#B76E79]/18 bg-[#14050B] px-2.5 py-2"
                  >
                    <p className="truncate font-medium text-[#F1E5DC]">{sub}</p>
                    <p className="truncate font-mono text-[10px] text-[#9E8A92]">
                      {cfg?.subfolders?.[sub] ? `${cfg.subfolders[sub]!.slice(0, 10)}…` : 'Pending'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* OAuth Persistence & Diagnostics Readiness */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
                  OAuth Persistence Mode
                </h3>
                <span
                  className={`rounded-md border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                    status?.oauth?.serverOAuthConfigured
                      ? 'border-[#8FD1AE]/40 bg-[#10261C] text-[#D7F5E5]'
                      : 'border-[#D9A0A7]/35 bg-[#260A16] text-[#E7B8A8]'
                  }`}
                >
                  {status?.oauth?.serverOAuthConfigured
                    ? 'Production Server OAuth'
                    : 'Preview Pop-Up Mode'}
                </span>
              </div>
              <p className="text-xs leading-[1.6] text-[#B9A9AF]">
                {status?.oauth?.serverOAuthConfigured
                  ? 'Authorization codes are exchanged on the backend and refresh tokens are stored encrypted with AES-256-GCM. No client secrets or refresh tokens ever reach the browser.'
                  : 'Persistent refresh tokens are NOT active in this dynamic preview environment. Re-clicking Sign in with Google is required after reloads or ~1h token expiry. Configure the four production environment variables on your fixed domain to enable unattended refresh.'}
              </p>
              <div className="space-y-1.5 text-xs text-[#D9CAD0]">
                <p>
                  <strong className="text-[#E7B8A8]">Scope:</strong>{' '}
                  <span className="font-mono text-[11px]">drive.file</span> (app-created files &amp; sheets only)
                </p>
                <p>
                  <strong className="text-[#E7B8A8]">Callback Path:</strong>{' '}
                  <span className="font-mono text-[11px]">
                    {status?.oauth?.redirectUri || status?.oauth?.expectedCallbackPath || '/api/google/oauth/callback'}
                  </span>
                </p>
                <p>
                  <strong className="text-[#E7B8A8]">Refresh Token:</strong>{' '}
                  {status?.oauth?.revoked
                    ? 'Revoked or expired — reconnect required'
                    : status?.oauth?.hasRefreshToken
                      ? `Stored encrypted on server${status.oauth.lastRefreshedAt ? ` (last refreshed ${new Date(status.oauth.lastRefreshedAt).toLocaleString()})` : ''}`
                      : 'Not stored (preview mode or not yet connected)'}
                </p>
                {status?.oauth?.missingVars && status.oauth.missingVars.length > 0 && (
                  <p className="text-[11px] text-[#E7B8A8]">
                    <strong>Required for production:</strong>{' '}
                    <span className="font-mono">{status.oauth.missingVars.join(', ')}</span>
                  </p>
                )}
              </div>
              {status?.oauth?.revoked && (
                <div className="rounded-lg border border-[#D98292]/45 bg-[#2B0C16] px-3 py-2 text-xs text-[#F5D3D9]">
                  Your Google authorization was revoked or expired. Click Disconnect and reconnect your Google account.
                </div>
              )}
              {serverRefreshActive && (
                <div className="pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleTestRefresh()}
                    className={BTN_SECONDARY}
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Test Token Refresh
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
                  Live Integration Checks
                </h3>
                {diagnostics && (
                  <span className="font-mono text-[10px] text-[#B9A9AF]">
                    {new Date(diagnostics.executedAt).toLocaleTimeString()}
                  </span>
                )}
              </div>
              {!diagnostics ? (
                <p className="text-xs leading-[1.6] text-[#B9A9AF]">
                  Connect Google and initialize the workspace, then click <span className="text-[#F1E5DC]">Run Live Test</span> to verify Sheets read/write/update/delete, Drive PDF upload/download/replace/delete, folder confinement, and token refresh. All test items are cleaned up automatically.
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {diagnostics.checks.map((c) => (
                    <li
                      key={c.id}
                      className="rounded-lg border border-[#B76E79]/20 bg-[#14050B] px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-[#F1E5DC]">{c.label}</span>
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-[0.08em] ${
                            c.status === 'pass'
                              ? 'text-[#8FD1AE]'
                              : c.status === 'fail'
                                ? 'text-[#F09BA8]'
                                : 'text-[#E7B8A8]'
                          }`}
                        >
                          {c.status}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#B9A9AF]">{c.detail}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* 16-tab overview grid */}
          <div className="rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6">
            <h3 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
              16-Sheet Portfolio Database Structure
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {SHEET_TABS.map((tab) => {
                const count = sheetsData?.[tab]?.length;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setSelectedTab(tab);
                      setSubTab('sheets');
                    }}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#B76E79]/20 bg-[#14050B] px-3 py-2.5 text-left transition-colors hover:border-[#E7B8A8]/50 hover:bg-[#220914]"
                  >
                    <span className="truncate text-xs font-medium text-[#F1E5DC]">{tab}</span>
                    <span className="font-mono text-[11px] tabular-nums text-[#E7B8A8]">
                      {typeof count === 'number' ? count : '—'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Migration Preview */}
      {subTab === 'migration' && (
        <div className="space-y-5 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">
                Existing Portfolio Migration Preview
              </h3>
              <p className="mt-1 text-xs text-[#B9A9AF]">
                {migrationPreview.totalRecords} records inventoried from your current portfolio.
                Firebase configuration and existing records remain completely untouched.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleExportBackup} className={BTN_SECONDARY}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export Backup JSON
              </button>
              <button
                type="button"
                disabled={busy || !isGoogleConnected || !workspaceReady}
                onClick={handleRunMigration}
                className={BTN_PRIMARY}
              >
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                Run Migration
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-[#B76E79]/22 bg-[#14050B] px-4 py-3">
            <div>
              <p className="text-xs font-medium text-[#F1E5DC]">
                Overwrite matching IDs if already present in Google Sheets
              </p>
              <p className="text-[11px] text-[#B9A9AF]">
                Off by default so re-running migration skips existing rows and prevents overwriting edits.
              </p>
            </div>
            <ToggleSwitch
              checked={overwriteMigration}
              ariaLabel="Toggle overwrite existing rows during migration"
              onLabel="Overwrite"
              offLabel="Skip Existing"
              onChange={setOverwriteMigration}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {SHEET_TABS.map((tab) => (
              <div
                key={tab}
                className="flex items-center justify-between rounded-lg border border-[#B76E79]/18 bg-[#14050B] px-3 py-2 text-xs"
              >
                <span className="truncate text-[#D9CAD0]">{tab}</span>
                <span className="font-mono font-semibold tabular-nums text-[#E7B8A8]">
                  {migrationPreview.counts[tab]}
                </span>
              </div>
            ))}
          </div>

          {migrationPreview.issues.length > 0 && (
            <div className="rounded-xl border border-[#D9A0A7]/35 bg-[#260A16] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#E7B8A8]">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>Items Requiring Manual Follow-Up ({migrationPreview.issues.length})</span>
              </div>
              <ul className="space-y-1.5 text-xs text-[#D9CAD0]">
                {migrationPreview.issues.map((issue, idx) => (
                  <li key={`${issue.tab}-${issue.recordId}-${issue.field}-${idx}`}>
                    <strong className="text-[#F1E5DC]">
                      {issue.tab} / {issue.recordId} ({issue.field}):
                    </strong>{' '}
                    {issue.note}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Sheets Records Editor */}
      {subTab === 'sheets' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="google-sheet-tab" className="text-xs font-medium text-[#D9CAD0]">
                Active Sheet:
              </label>
              <select
                id="google-sheet-tab"
                value={selectedTab}
                onChange={(e) => {
                  setSelectedTab(e.target.value as SheetTabName);
                  setEditingRecord(null);
                }}
                className="h-9 rounded-lg border border-[#B76E79]/30 bg-[#100B10] px-3 text-xs text-[#F1E5DC]"
              >
                {SHEET_TABS.map((tab) => (
                  <option key={tab} value={tab}>
                    {tab} ({sheetsData?.[tab]?.length ?? 0})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy || loadingSheets || !isGoogleConnected || !workspaceReady}
                onClick={() => void loadSheets()}
                className={BTN_SECONDARY}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingSheets ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                Reload
              </button>
              <button
                type="button"
                disabled={busy || !isGoogleConnected || !workspaceReady}
                onClick={startNewRow}
                className={BTN_PRIMARY}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Record
              </button>
            </div>
          </div>

          {!isGoogleConnected || !workspaceReady ? (
            <div className="rounded-xl border border-[#B76E79]/22 bg-[#19060E] p-6 text-sm text-[#B9A9AF]">
              Connect your Google account and initialize the workspace under{' '}
              <strong className="text-[#F1E5DC]">Overview &amp; Setup</strong> to view and edit live
              Google Sheets records.
            </div>
          ) : editingRecord ? (
            <form
              onSubmit={handleSaveSheetRow}
              className="space-y-4 rounded-xl border border-[#B76E79]/28 bg-[#19060E] p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">
                  {editingRecord.isNew
                    ? `Add Record to ${selectedTab}`
                    : `Edit ${selectedTab}: ${editingRecord.draft.id}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className={BTN_SECONDARY}
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(status?.sheetHeaders[selectedTab] || [])
                  .filter((h) => h !== 'createdAt' && h !== 'updatedAt')
                  .map((field) => {
                    const isLong =
                      field.endsWith('Json') ||
                      field === 'summary' ||
                      field === 'description' ||
                      field === 'content' ||
                      field === 'abstract' ||
                      field === 'challenge' ||
                      field === 'solution' ||
                      field === 'architecture' ||
                      field === 'quote' ||
                      field === 'notes' ||
                      field === 'metaDescription';
                    return (
                      <div key={field} className={isLong ? 'md:col-span-2' : undefined}>
                        <label className={LABEL_CLS}>{field}</label>
                        {isLong ? (
                          <textarea
                            rows={2}
                            className={INPUT_CLS}
                            value={editingRecord.draft[field] ?? ''}
                            onChange={(e) =>
                              setEditingRecord({
                                ...editingRecord,
                                draft: {...editingRecord.draft, [field]: e.target.value},
                              })
                            }
                          />
                        ) : (
                          <input
                            className={INPUT_CLS}
                            value={editingRecord.draft[field] ?? ''}
                            disabled={field === 'id' && !editingRecord.isNew}
                            onChange={(e) =>
                              setEditingRecord({
                                ...editingRecord,
                                draft: {...editingRecord.draft, [field]: e.target.value},
                              })
                            }
                          />
                        )}
                      </div>
                    );
                  })}
              </div>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button type="submit" disabled={busy} className={BTN_PRIMARY}>
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  {busy ? 'Saving…' : 'Save to Google Sheets'}
                </button>
              </div>
            </form>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
              {currentTabRows.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#B9A9AF]">
                  No rows in <span className="text-[#F1E5DC]">{selectedTab}</span> yet. Click{' '}
                  <strong className="text-[#E7B8A8]">Add Record</strong> or run the migration preview.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#B76E79]/18 text-[#B9A9AF]">
                        <th className="px-4 py-3 font-medium">ID</th>
                        <th className="px-3 py-3 font-medium">Label / Summary</th>
                        <th className="px-3 py-3 font-medium">Order</th>
                        <th className="px-3 py-3 font-medium">Visibility</th>
                        <th className="px-4 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#B76E79]/14">
                      {currentTabRows.map((row, idx) => {
                        const visible =
                          row.visibility !== 'hidden' &&
                          row.visibility !== 'draft' &&
                          row.visibility !== 'archived' &&
                          row.published !== 'false';
                        const label =
                          row.title ||
                          row.name ||
                          row.fullName ||
                          row.degree ||
                          row.organization ||
                          row.label ||
                          row.siteTitle ||
                          row.fileName ||
                          row.authorName ||
                          row.content?.slice(0, 60) ||
                          row.publicEmail ||
                          row.id;
                        return (
                          <tr key={row.id} className="hover:bg-[#240915] transition-colors">
                            <td className="px-4 py-3 font-mono text-[11px] text-[#E7B8A8] whitespace-nowrap">
                              {row.id}
                            </td>
                            <td className="px-3 py-3 max-w-xs truncate text-[#F1E5DC]">{label}</td>
                            <td className="px-3 py-3 whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <span className="font-mono text-[#B9A9AF] w-6">
                                  {row.order || idx + 1}
                                </span>
                                <button
                                  type="button"
                                  disabled={busy || idx === 0}
                                  onClick={() => void handleMoveSheetRow(idx, -1)}
                                  aria-label="Move row up"
                                  className="cursor-pointer rounded p-1 text-[#B9A9AF] hover:bg-[#330E1E] hover:text-[#F1E5DC] disabled:opacity-35"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busy || idx === currentTabRows.length - 1}
                                  onClick={() => void handleMoveSheetRow(idx, 1)}
                                  aria-label="Move row down"
                                  className="cursor-pointer rounded p-1 text-[#B9A9AF] hover:bg-[#330E1E] hover:text-[#F1E5DC] disabled:opacity-35"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap">
                              <ToggleSwitch
                                checked={visible}
                                disabled={busy}
                                ariaLabel={`Toggle visibility for ${row.id}`}
                                onChange={(next) => void handleToggleSheetRowVisibility(row, next)}
                              />
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingRecord({
                                      isNew: false,
                                      originalUpdatedAt: row.updatedAt,
                                      draft: {...row},
                                    })
                                  }
                                  className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1 text-xs text-[#E7B8A8] hover:border-[#E7B8A8] hover:bg-[#330E1E]"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleDeleteSheetRow(row)}
                                  aria-label={`Delete ${row.id}`}
                                  className="cursor-pointer rounded-lg border border-[#B76E79]/24 p-1.5 text-[#E89BA8] hover:bg-[#3A1020]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Drive File Manager */}
      {subTab === 'drive' && (
        <div className="space-y-5">
          <form
            onSubmit={handleUploadDriveFile}
            className="space-y-4 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6"
          >
            <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">
              Upload File to Private Google Drive
            </h3>
            <p className="text-xs text-[#B9A9AF]">
              PDFs (≤10 MB) and JPEG/PNG/WEBP images (≤5 MB) are validated server-side before
              uploading inside <span className="text-[#F1E5DC]">Nexora-Portfolio-Database</span>.
              Files remain private unless you explicitly publish them.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className={LABEL_CLS}>Destination Subfolder</label>
                <select
                  className={INPUT_CLS}
                  value={uploadFolder}
                  onChange={(e) => setUploadFolder(e.target.value as DriveSubfolderName)}
                >
                  {DRIVE_SUBFOLDERS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Linked Sheet Tab (optional)</label>
                <select
                  className={INPUT_CLS}
                  value={uploadLinkedTab}
                  onChange={(e) => setUploadLinkedTab(e.target.value)}
                >
                  <option value="">None</option>
                  {SHEET_TABS.filter((t) => t !== 'Media-Registry').map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Linked Record ID (optional)</label>
                <input
                  className={INPUT_CLS}
                  placeholder="e.g. cert-infosys-oop-python"
                  value={uploadLinkedId}
                  onChange={(e) => setUploadLinkedId(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Choose PDF or Image File *</label>
                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="application/pdf,.pdf,image/jpeg,image/png,image/webp"
                  onChange={(e) => setSelectedUploadFile(e.target.files?.[0] ?? null)}
                  className="mt-1.5 block w-full rounded-lg border border-[#B76E79]/28 bg-[#100B10] px-3 py-2 text-xs text-[#D9CAD0] file:mr-3 file:rounded file:border-0 file:bg-[#390D20] file:px-3 file:py-1 file:text-xs file:font-medium file:text-[#F1E5DC]"
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Internal Notes</label>
                <input
                  className={INPUT_CLS}
                  placeholder="Optional description"
                  value={uploadNotes}
                  onChange={(e) => setUploadNotes(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ToggleSwitch
                  checked={uploadPublished}
                  ariaLabel="Publish uploaded file to public cache"
                  onLabel="Public Copy Cached"
                  offLabel="Private Only"
                  onChange={setUploadPublished}
                />
              </div>
              <button
                type="submit"
                disabled={busy || !isGoogleConnected || !workspaceReady}
                className={BTN_PRIMARY}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {busy ? 'Uploading…' : 'Upload to Google Drive'}
              </button>
            </div>
          </form>

          <input
            ref={replaceInputRef}
            type="file"
            accept="application/pdf,.pdf,image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleReplaceFileSelected(file);
            }}
          />

          <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
            <div className="border-b border-[#B76E79]/18 px-5 py-3.5 text-xs font-semibold text-[#F1E5DC]">
              Media-Registry ({mediaRows.length} file(s))
            </div>
            {mediaRows.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#B9A9AF]">
                No Drive files registered yet. Upload a PDF or image above to populate{' '}
                <span className="text-[#F1E5DC]">Media-Registry</span>.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#B76E79]/16 text-[#B9A9AF]">
                      <th className="px-4 py-3 font-medium">File</th>
                      <th className="px-3 py-3 font-medium">Folder</th>
                      <th className="px-3 py-3 font-medium">Drive File ID</th>
                      <th className="px-3 py-3 font-medium">Access</th>
                      <th className="px-4 py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#B76E79]/14">
                    {mediaRows.map((row) => {
                      const isPub =
                        row.visibility !== 'hidden' &&
                        row.visibility !== 'draft' &&
                        row.published !== 'false';
                      const isPdf = row.mimeType === 'application/pdf';
                      return (
                        <tr key={row.id} className="hover:bg-[#240915] transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2 text-[#F1E5DC]">
                              {isPdf ? (
                                <FileText className="h-4 w-4 text-[#D9A0A7]" />
                              ) : (
                                <ImageIcon className="h-4 w-4 text-[#D9A0A7]" />
                              )}
                              <div>
                                <p className="font-medium">{row.fileName}</p>
                                <p className="text-[11px] text-[#9E8A92]">
                                  {formatFileSize(Number(row.fileSizeBytes))}
                                  {row.linkedRecordId ? ` · Linked: ${row.linkedRecordId}` : ''}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-[#D9CAD0] whitespace-nowrap">
                            {row.folderName}
                          </td>
                          <td className="px-3 py-3 font-mono text-[11px] text-[#E7B8A8]">
                            {row.driveFileId?.slice(0, 14)}…
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <ToggleSwitch
                              checked={isPub}
                              disabled={busy}
                              ariaLabel={`Toggle public visibility for ${row.fileName}`}
                              onLabel="Published"
                              offLabel="Private"
                              onChange={(next) => void handleToggleMediaVisibility(row, next)}
                            />
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handlePreviewDriveFile(row)}
                                title="Preview"
                                className="cursor-pointer rounded-lg border border-[#B76E79]/24 p-1.5 text-[#E7B8A8] hover:bg-[#330E1E]"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleDownloadDriveFile(row)}
                                title="Download"
                                className="cursor-pointer rounded-lg border border-[#B76E79]/24 p-1.5 text-[#E7B8A8] hover:bg-[#330E1E]"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                  setReplaceTarget(row);
                                  replaceInputRef.current?.click();
                                }}
                                title="Replace file"
                                className="cursor-pointer rounded-lg border border-[#B76E79]/24 p-1.5 text-[#E7B8A8] hover:bg-[#330E1E]"
                              >
                                <Replace className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteDriveFile(row)}
                                title="Delete file"
                                className="cursor-pointer rounded-lg border border-[#B76E79]/24 p-1.5 text-[#E89BA8] hover:bg-[#3A1020]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Drive file preview"
        >
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#B76E79]/35 bg-[#16060D] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#B76E79]/20 px-5 py-3.5">
              <p className="truncate text-sm font-semibold text-[#F1E5DC]">
                {previewMedia.fileName}
              </p>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewMedia.url);
                  setPreviewMedia(null);
                }}
                aria-label="Close preview"
                className="cursor-pointer rounded-lg p-1.5 text-[#B9A9AF] hover:bg-[#2A0B18] hover:text-[#F1E5DC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-[#0E070D] p-3">
              {previewMedia.mimeType === 'application/pdf' ? (
                <iframe
                  title={previewMedia.fileName}
                  src={previewMedia.url}
                  className="h-full w-full rounded-lg border border-[#B76E79]/20 bg-white"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <img
                    src={previewMedia.url}
                    alt={previewMedia.fileName}
                    className="max-h-full max-w-full rounded-lg object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        state={confirmState}
        busy={busy}
        onCancel={() => {
          if (!busy) setConfirmState(null);
        }}
      />
    </div>
  );
}
