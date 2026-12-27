import {CheckCircle2, Download, FileText, Plus, Trash2} from 'lucide-react';
import {useRef, useState, type FormEvent} from 'react';
import {formatFileSize} from '../../data/verifiedPortfolio';
import {PORTFOLIO_LIMITS} from '../../lib/validation';
import {
  deleteResumeVersion,
  saveResumeVersion,
  saveSettings,
  setActiveResumeVersion,
  updateRecordVisibility,
  uploadResumePdfToStorage,
} from '../../services/firestoreService';
import {
  resolveVisibility,
  type CertificateItem,
  type ResumeVersionItem,
  type SiteSettings,
} from '../../types/portfolio';
import {
  BTN_ICON,
  BTN_PRIMARY,
  BTN_SECONDARY,
  ConfirmDeleteDialog,
  INPUT_CLS,
  LABEL_CLS,
  SectionEmptyState,
  ToggleSwitch,
  UploadProgressBar,
  VisibilityLabel,
} from './adminUi';

interface ResumeManagerProps {
  resumes: ResumeVersionItem[];
  settings: SiteSettings;
  profileResumeUrl?: string;
  onRefresh: () => Promise<void>;
  onPreviewPdf: (certLike: CertificateItem) => void;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}

export function ResumeManager({
  resumes,
  settings,
  profileResumeUrl,
  onRefresh,
  onPreviewPdf,
  onSuccess,
  onError,
}: ResumeManagerProps) {
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [label, setLabel] = useState('');
  const [notes, setNotes] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [setActive, setSetActive] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ResumeVersionItem | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeResume = resumes.find((r) => r.isActive);
  const isSectionVisible = settings.showResume !== false;

  const handleToggleSection = async () => {
    setBusy(true);
    try {
      await saveSettings({...settings, showResume: !isSectionVisible});
      await onRefresh();
      onSuccess(`Resume section ${!isSectionVisible ? 'shown' : 'hidden'} on the public site.`);
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadOrSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!label.trim()) {
      onError(new Error('Enter a version label (e.g., "2026 Full-Stack & AI Resume").'));
      return;
    }
    if (!selectedFile && !PORTFOLIO_LIMITS.httpsUrlPattern.test(pdfUrl.trim())) {
      onError(new Error('Select a resume PDF file or paste a verified https:// PDF URL.'));
      return;
    }

    setBusy(true);
    try {
      let url = pdfUrl.trim();
      let storagePath = 'external-link';
      let fileName = `${label.trim().replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`;
      let fileSizeBytes = 1024;

      if (selectedFile) {
        setUploadProgress(0);
        const uploaded = await uploadResumePdfToStorage(
          selectedFile,
          setActive,
          setUploadProgress
        );
        url = uploaded.url;
        storagePath = uploaded.storagePath;
        fileName = uploaded.fileName;
        fileSizeBytes = uploaded.fileSizeBytes;
      }

      await saveResumeVersion(
        {
          label: label.trim(),
          notes: notes.trim(),
          fileName,
          fileSizeBytes,
          pdfUrl: url,
          pdfStoragePath: storagePath,
          isActive: setActive,
          order: resumes.length + 1,
          published: setActive,
          visibility: setActive ? 'published' : 'hidden',
        },
        resumes
      );

      setLabel('');
      setNotes('');
      setPdfUrl('');
      setSelectedFile(null);
      if (fileRef.current) fileRef.current.value = '';
      await onRefresh();
      onSuccess(
        setActive
          ? 'New resume version uploaded and set active on your public portfolio.'
          : 'Resume version saved privately in version history.'
      );
    } catch (err) {
      onError(err);
    } finally {
      setUploadProgress(null);
      setBusy(false);
    }
  };

  const previewResume = (ver: ResumeVersionItem) => {
    onPreviewPdf({
      id: ver.id,
      title: ver.label,
      issuer: ver.isActive ? 'Active Public Resume' : 'Archived Resume Version',
      fileName: ver.fileName,
      fileSizeBytes: ver.fileSizeBytes,
      pdfUrl: ver.pdfUrl,
      order: ver.order,
      published: ver.published,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Resume</h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">
            Upload new PDF versions, preview and download files, and choose which single version is
            published publicly. Previous versions remain safely stored privately.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-lg border border-[#B76E79]/24 bg-[#1B0710] px-3.5 py-2">
          <span className="text-xs font-medium text-[#D9CAD0]">Resume Section</span>
          <ToggleSwitch
            checked={isSectionVisible}
            disabled={busy}
            ariaLabel="Toggle Resume section visibility"
            onChange={() => void handleToggleSection()}
          />
        </div>
      </div>

      {/* Currently Active Resume */}
      <div className="rounded-xl border border-[#B76E79]/30 bg-[#19060E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#D9A0A7]">Currently Published Resume</p>
            <h3 className="mt-1 font-editorial text-xl font-semibold text-[#F1E5DC]">
              {activeResume
                ? activeResume.label
                : profileResumeUrl
                  ? 'Linked Resume PDF'
                  : 'No Resume PDF Published Yet'}
            </h3>
            <p className="mt-1 text-xs text-[#B9A9AF]">
              Section visibility:{' '}
              <span className="font-medium text-[#F1E5DC]">
                {isSectionVisible ? 'Visible on homepage' : 'Hidden from homepage'}
              </span>
              {activeResume ? ` · ${formatFileSize(activeResume.fileSizeBytes)}` : ''}
            </p>
          </div>
          {(activeResume?.pdfUrl || profileResumeUrl) && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  previewResume(
                    activeResume ?? {
                      id: 'profile-resume',
                      label: 'Current Resume',
                      fileName: 'Resume.pdf',
                      fileSizeBytes: 0,
                      pdfUrl: profileResumeUrl!,
                      pdfStoragePath: 'external-link',
                      isActive: true,
                      order: 1,
                      published: true,
                    }
                  )
                }
                className={BTN_SECONDARY}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Preview PDF
              </button>
              <a
                href={activeResume?.pdfUrl || profileResumeUrl}
                download={activeResume?.fileName || 'Resume.pdf'}
                className={BTN_PRIMARY}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Upload New Version */}
      <form
        onSubmit={handleUploadOrSave}
        className="space-y-4 rounded-xl border border-[#B76E79]/24 bg-[#1B0710] p-6"
      >
        <h3 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
          Upload New Resume Version
        </h3>
        <UploadProgressBar progress={uploadProgress} label="Uploading resume PDF…" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLS}>Version Label *</label>
            <input
              required
              maxLength={PORTFOLIO_LIMITS.resume.labelMax}
              placeholder="e.g., 2026 Full-Stack & AI Developer"
              className={INPUT_CLS}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Resume PDF File (.pdf, max 10 MB)</label>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              className="mt-1.5 block w-full rounded-lg border border-[#B76E79]/28 bg-[#100B10] px-3 py-2 text-xs text-[#D9CAD0] file:mr-3 file:rounded file:border-0 file:bg-[#390D20] file:px-3 file:py-1 file:text-xs file:font-medium file:text-[#F1E5DC]"
            />
          </div>
        </div>
        <div>
          <label className={LABEL_CLS}>Or Verified PDF URL (https://...)</label>
          <input
            type="url"
            className={INPUT_CLS}
            value={pdfUrl}
            onChange={(e) => setPdfUrl(e.target.value)}
            placeholder="https://..."
          />
        </div>
        <div>
          <label className={LABEL_CLS}>Internal Version Notes</label>
          <textarea
            rows={2}
            maxLength={PORTFOLIO_LIMITS.resume.notesMax}
            className={INPUT_CLS}
            placeholder="Optional notes about what changed in this version…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#E7B8A8]">
          <input
            type="checkbox"
            checked={setActive}
            onChange={(e) => setSetActive(e.target.checked)}
          />
          Set immediately as the active published resume (previous active version stays stored
          privately)
        </label>
        <div>
          <button type="submit" disabled={busy} className={BTN_PRIMARY}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {busy ? 'Uploading…' : 'Save Resume Version'}
          </button>
        </div>
      </form>

      {/* Version History */}
      {resumes.length === 0 ? (
        <SectionEmptyState
          title="No resume versions saved yet"
          description="Upload your original resume PDF above to keep clean version history and instant public switching."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
          <div className="border-b border-[#B76E79]/18 px-5 py-3.5 text-xs font-semibold text-[#F1E5DC]">
            Version History ({resumes.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#B76E79]/16 text-[#B9A9AF]">
                  <th className="px-4 py-3 font-medium">Version</th>
                  <th className="px-3 py-3 font-medium">File</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#B76E79]/14">
                {resumes.map((ver) => (
                  <tr key={ver.id} className="hover:bg-[#240915] transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#F1E5DC]">{ver.label}</p>
                      {ver.notes && (
                        <p className="mt-0.5 text-[11px] text-[#B9A9AF]">{ver.notes}</p>
                      )}
                    </td>
                    <td className="px-3 py-3.5 font-mono tabular-nums text-[#B9A9AF] whitespace-nowrap">
                      {formatFileSize(ver.fileSizeBytes)}
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      {ver.isActive ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8FD1AE]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Active Public
                        </span>
                      ) : (
                        <VisibilityLabel status={resolveVisibility(ver)} />
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {!ver.isActive && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              setBusy(true);
                              try {
                                await setActiveResumeVersion(ver, resumes);
                                await onRefresh();
                                onSuccess(`"${ver.label}" is now your active public resume.`);
                              } catch (err) {
                                onError(err);
                              } finally {
                                setBusy(false);
                              }
                            }}
                            className="cursor-pointer rounded-lg border border-[#B76E79]/35 px-2.5 py-1.5 text-xs font-medium text-[#E7B8A8] hover:border-[#E7B8A8] hover:bg-[#330E1E]"
                          >
                            Set Active
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => previewResume(ver)}
                          className={BTN_ICON}
                          title="Preview PDF"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={ver.pdfUrl}
                          download={ver.fileName}
                          className={BTN_ICON}
                          title="Download PDF"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(ver)}
                          className={BTN_ICON}
                          title="Delete version"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-[#E89BA8]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title={`Delete resume "${deleteTarget?.label}"?`}
        description="Deleting permanently removes this resume version from Firestore and Storage. Choose Hide Instead to keep it privately in history."
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onHideInstead={async () => {
          if (!deleteTarget) return;
          setBusy(true);
          try {
            await updateRecordVisibility('resumes', deleteTarget.id, 'hidden');
            setDeleteTarget(null);
            await onRefresh();
            onSuccess(`"${deleteTarget.label}" hidden safely.`);
          } catch (err) {
            onError(err);
          } finally {
            setBusy(false);
          }
        }}
        onConfirmDelete={async () => {
          if (!deleteTarget) return;
          setBusy(true);
          try {
            await deleteResumeVersion(deleteTarget.id, deleteTarget.pdfStoragePath);
            setDeleteTarget(null);
            await onRefresh();
            onSuccess(`"${deleteTarget.label}" deleted.`);
          } catch (err) {
            onError(err);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}
