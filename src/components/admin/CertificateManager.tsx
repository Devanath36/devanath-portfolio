import {Download, Eye, FileText, Plus, Trash2, Upload} from 'lucide-react';
import {useMemo, useRef, useState, type FormEvent} from 'react';
import {
  formatFileSize,
  formatIssueDate,
  VERIFIED_CERTIFICATES_DISPLAY,
} from '../../data/verifiedPortfolio';
import {PORTFOLIO_LIMITS} from '../../lib/validation';
import {
  deleteCertificateRecord,
  saveCertificateRecord,
  swapRecordOrder,
  updateRecordVisibility,
  uploadCertificatePdfToStorage,
} from '../../services/firestoreService';
import {
  resolveVisibility,
  type CertificateItem,
  type VisibilityStatus,
} from '../../types/portfolio';
import {
  BTN_ICON,
  BTN_PRIMARY,
  BTN_SECONDARY,
  ConfirmDeleteDialog,
  DetailModal,
  INPUT_CLS,
  LABEL_CLS,
  ReorderButtons,
  SearchAndFilterBar,
  SectionEmptyState,
  UploadProgressBar,
  VisibilityLabel,
  VisibilitySelect,
} from './adminUi';

interface CertificateManagerProps {
  certificates: CertificateItem[];
  onRefresh: () => Promise<void>;
  onPreviewCertificate: (cert: CertificateItem) => void;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}

export function CertificateManager({
  certificates,
  onRefresh,
  onPreviewCertificate,
  onSuccess,
  onError,
}: CertificateManagerProps) {
  const [search, setSearch] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | VisibilityStatus>('all');
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [credentialId, setCredentialId] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [existingStoragePath, setExistingStoragePath] = useState('');
  const [existingFileName, setExistingFileName] = useState('');
  const [existingFileSize, setExistingFileSize] = useState(1024);
  const [visibility, setVisibility] = useState<VisibilityStatus>('published');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [viewing, setViewing] = useState<CertificateItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CertificateItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setIssuer('');
    setIssueDate('');
    setCredentialId('');
    setPdfUrl('');
    setExistingStoragePath('');
    setExistingFileName('');
    setExistingFileSize(1024);
    setVisibility('published');
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openEdit = (cert: CertificateItem) => {
    setEditingId(cert.id);
    setTitle(cert.title);
    setIssuer(cert.issuer);
    setIssueDate(cert.issueDate || '');
    setCredentialId(cert.credentialId || '');
    setPdfUrl(cert.pdfUrl || '');
    setExistingStoragePath(cert.pdfStoragePath || 'external-link');
    setExistingFileName(cert.fileName || '');
    setExistingFileSize(cert.fileSizeBytes || 1024);
    setVisibility(resolveVisibility(cert));
    setSelectedFile(null);
    setFormOpen(true);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certificates.filter((c) => {
      if (visibilityFilter !== 'all' && resolveVisibility(c) !== visibilityFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        (c.credentialId || '').toLowerCase().includes(q)
      );
    });
  }, [certificates, search, visibilityFilter]);

  const uploadedTitles = useMemo(
    () => new Set(certificates.map((c) => `${c.issuer.toLowerCase()}::${c.title.toLowerCase()}`)),
    [certificates]
  );
  const pendingVerified = useMemo(
    () =>
      VERIFIED_CERTIFICATES_DISPLAY.filter(
        (v) => !uploadedTitles.has(`${v.issuer.toLowerCase()}::${v.title.toLowerCase()}`)
      ),
    [uploadedTitles]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !issuer.trim()) {
      onError(new Error('Certificate title and issuing organization are required.'));
      return;
    }
    if (!selectedFile && !PORTFOLIO_LIMITS.httpsUrlPattern.test(pdfUrl.trim())) {
      onError(new Error('Select a PDF file to upload or provide a verified https:// PDF URL.'));
      return;
    }
    if (issueDate.trim() && !PORTFOLIO_LIMITS.issueDatePattern.test(issueDate.trim())) {
      onError(new Error('Issue date must use YYYY, YYYY-MM, or YYYY-MM-DD format.'));
      return;
    }

    setBusy(true);
    try {
      let nextUrl = pdfUrl.trim();
      let nextStoragePath = existingStoragePath || 'external-link';
      let nextFileName =
        existingFileName || `${title.trim().replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`;
      let nextFileSize = existingFileSize || 1024;

      if (selectedFile) {
        setUploadProgress(0);
        const uploaded = await uploadCertificatePdfToStorage(
          selectedFile,
          visibility === 'published',
          setUploadProgress
        );
        nextUrl = uploaded.url;
        nextStoragePath = uploaded.storagePath;
        nextFileName = uploaded.fileName;
        nextFileSize = uploaded.fileSizeBytes;
      }

      await saveCertificateRecord({
        id: editingId ?? undefined,
        title,
        issuer,
        issueDate: issueDate.trim() || undefined,
        credentialId: credentialId.trim(),
        fileName: nextFileName,
        fileSizeBytes: nextFileSize,
        pdfUrl: nextUrl,
        pdfStoragePath: nextStoragePath,
        order: editingId
          ? certificates.find((c) => c.id === editingId)?.order ?? 1
          : certificates.length + 1,
        published: visibility === 'published',
        visibility,
      });

      resetForm();
      setFormOpen(false);
      await onRefresh();
      onSuccess(editingId ? 'Certificate updated safely.' : 'Certificate saved to Firestore.');
    } catch (err) {
      onError(err);
    } finally {
      setUploadProgress(null);
      setBusy(false);
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const target = filtered[index + delta];
    const current = filtered[index];
    if (!target || !current) return;
    setBusy(true);
    try {
      await swapRecordOrder('certificates', current, target);
      await onRefresh();
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Certificates</h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">
            Upload validated PDFs (max 10 MB), preview inline, replace files safely, and control
            public visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setFormOpen(true);
          }}
          className={BTN_PRIMARY}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Upload Certificate
        </button>
      </div>

      {pendingVerified.length > 0 && (
        <div className="rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-5">
          <p className="text-xs font-semibold text-[#E7B8A8]">
            Verified Certificate Titles Pending PDF Upload
          </p>
          <div className="mt-3 divide-y divide-[#B76E79]/14">
            {pendingVerified.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div>
                  <span className="font-medium text-[#F1E5DC]">{item.title}</span>
                  <span className="mx-2 text-[#B76E79]/60">·</span>
                  <span className="text-[#B9A9AF]">{item.issuer}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setTitle(item.title);
                    setIssuer(item.issuer);
                    setFormOpen(true);
                  }}
                  className={BTN_SECONDARY}
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Attach PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#B76E79]/36 bg-[#1B0710] p-6"
        >
          <div className="flex items-center justify-between border-b border-[#B76E79]/18 pb-3">
            <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">
              {editingId ? 'Edit / Replace Certificate' : 'Add Certificate'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                resetForm();
              }}
              className="cursor-pointer text-xs text-[#B9A9AF] hover:text-[#F1E5DC]"
            >
              Close
            </button>
          </div>

          <UploadProgressBar progress={uploadProgress} label="Uploading certificate PDF…" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Certificate Title *</label>
              <input
                required
                maxLength={PORTFOLIO_LIMITS.certificate.titleMax}
                className={INPUT_CLS}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Issuing Organization *</label>
              <input
                required
                maxLength={PORTFOLIO_LIMITS.certificate.issuerMax}
                className={INPUT_CLS}
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Issue Date (YYYY, YYYY-MM, or YYYY-MM-DD)</label>
              <input
                placeholder="2025-07-15"
                className={INPUT_CLS}
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Credential ID</label>
              <input
                maxLength={PORTFOLIO_LIMITS.certificate.credentialIdMax}
                className={INPUT_CLS}
                value={credentialId}
                onChange={(e) => setCredentialId(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label className={LABEL_CLS}>
                Certificate PDF File (.pdf, max 10 MB) — {editingId ? 'leave empty to keep current file' : 'validated header'}
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                className="mt-1.5 block w-full rounded-lg border border-[#B76E79]/28 bg-[#100B10] px-3 py-2 text-xs text-[#D9CAD0] file:mr-3 file:rounded file:border-0 file:bg-[#390D20] file:px-3 file:py-1 file:text-xs file:font-medium file:text-[#F1E5DC]"
              />
              {selectedFile && (
                <p className="mt-1 text-[11px] font-mono text-[#E7B8A8]">
                  Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </p>
              )}
            </div>
            <div>
              <label className={LABEL_CLS}>Visibility</label>
              <select
                className={INPUT_CLS}
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as VisibilityStatus)}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="hidden">Hidden</option>
                <option value="archived">Archived</option>
              </select>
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

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" disabled={busy} className={BTN_PRIMARY}>
              {busy ? 'Uploading & Saving…' : editingId ? 'Save Changes' : 'Save Certificate'}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                resetForm();
              }}
              className={BTN_SECONDARY}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <SearchAndFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search certificates by title, issuer, or credential ID…"
        visibilityFilter={visibilityFilter}
        onVisibilityFilterChange={setVisibilityFilter}
      />

      {filtered.length === 0 ? (
        <SectionEmptyState
          title="No uploaded certificate records match"
          description="Attach a PDF certificate above or adjust your search filter."
          actionLabel="Upload Certificate"
          onAction={() => {
            resetForm();
            setFormOpen(true);
          }}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#B76E79]/18 text-[#B9A9AF]">
                  <th className="px-4 py-3 font-medium">Certificate</th>
                  <th className="px-3 py-3 font-medium">Issued</th>
                  <th className="px-3 py-3 font-medium">File</th>
                  <th className="px-3 py-3 font-medium">Visibility</th>
                  <th className="px-3 py-3 text-right font-medium">Order</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#B76E79]/14">
                {filtered.map((cert, idx) => (
                  <tr key={cert.id} className="hover:bg-[#240915] transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#F1E5DC]">{cert.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#B9A9AF]">
                        {cert.issuer}
                        {cert.credentialId ? ` · ID: ${cert.credentialId}` : ''}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 font-mono tabular-nums text-[#E7B8A8] whitespace-nowrap">
                      {formatIssueDate(cert.issueDate)}
                    </td>
                    <td className="px-3 py-3.5 text-[#B9A9AF] whitespace-nowrap">
                      <span className="font-mono tabular-nums">
                        {formatFileSize(cert.fileSizeBytes)}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <VisibilitySelect
                        value={resolveVisibility(cert)}
                        disabled={busy}
                        onChange={async (next) => {
                          setBusy(true);
                          try {
                            await updateRecordVisibility('certificates', cert.id, next);
                            await onRefresh();
                            onSuccess(`"${cert.title}" marked as ${next}.`);
                          } catch (err) {
                            onError(err);
                          } finally {
                            setBusy(false);
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-3.5 text-right whitespace-nowrap">
                      <ReorderButtons
                        index={idx}
                        total={filtered.length}
                        disabled={busy}
                        onMoveUp={() => void handleMove(idx, -1)}
                        onMoveDown={() => void handleMove(idx, 1)}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {cert.pdfUrl && (
                          <>
                            <button
                              type="button"
                              onClick={() => onPreviewCertificate(cert)}
                              className={BTN_ICON}
                              title="Preview PDF"
                              aria-label={`Preview ${cert.title}`}
                            >
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <a
                              href={cert.pdfUrl}
                              download={cert.fileName}
                              className={BTN_ICON}
                              title="Download PDF"
                              aria-label={`Download ${cert.title}`}
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setViewing(cert)}
                          className={BTN_ICON}
                          title="View details"
                          aria-label={`Details for ${cert.title}`}
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(cert)}
                          className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1.5 text-xs font-medium text-[#F1E5DC] hover:border-[#E7B8A8] hover:bg-[#330E1E]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cert)}
                          className={BTN_ICON}
                          title="Delete certificate"
                          aria-label={`Delete ${cert.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-[#E89BA8]" aria-hidden="true" />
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

      <DetailModal
        open={Boolean(viewing)}
        title={viewing?.title || ''}
        subtitle={viewing?.issuer}
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="space-y-3 text-xs">
            <VisibilityLabel status={resolveVisibility(viewing)} />
            <p>
              <strong className="text-[#E7B8A8]">Issued:</strong>{' '}
              {formatIssueDate(viewing.issueDate)}
            </p>
            {viewing.credentialId && (
              <p>
                <strong className="text-[#E7B8A8]">Credential ID:</strong>{' '}
                <span className="font-mono">{viewing.credentialId}</span>
              </p>
            )}
            <p>
              <strong className="text-[#E7B8A8]">File:</strong> {viewing.fileName} (
              {formatFileSize(viewing.fileSizeBytes)})
            </p>
          </div>
        )}
      </DetailModal>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title}"?`}
        description="This permanently removes the certificate record (and its uploaded PDF if stored in Firebase Storage). Choose Hide Instead to keep it archived safely."
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onHideInstead={async () => {
          if (!deleteTarget) return;
          setBusy(true);
          try {
            await updateRecordVisibility('certificates', deleteTarget.id, 'hidden');
            setDeleteTarget(null);
            await onRefresh();
            onSuccess(`"${deleteTarget.title}" hidden safely.`);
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
            await deleteCertificateRecord(deleteTarget.id, deleteTarget.pdfStoragePath);
            setDeleteTarget(null);
            await onRefresh();
            onSuccess(`"${deleteTarget.title}" deleted.`);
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
