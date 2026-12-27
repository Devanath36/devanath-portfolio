import {Download, ExternalLink, Eye, FileText, Plus, Trash2, Upload} from 'lucide-react';
import {useMemo, useRef, useState, type FormEvent} from 'react';
import {formatFileSize} from '../../data/verifiedPortfolio';
import {PORTFOLIO_LIMITS} from '../../lib/validation';
import {
  deleteResearchPaper,
  saveResearchPaper,
  swapRecordOrder,
  updateRecordVisibility,
  uploadResearchCoverToStorage,
  uploadResearchPdfToStorage,
} from '../../services/firestoreService';
import {
  resolveVisibility,
  type CertificateItem,
  type ResearchChapter,
  type ResearchPaperItem,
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
  splitLines,
  UploadProgressBar,
  VisibilityLabel,
  VisibilitySelect,
} from './adminUi';

interface ResearchManagerProps {
  papers: ResearchPaperItem[];
  onRefresh: () => Promise<void>;
  onPreviewPdf: (certLike: CertificateItem) => void;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}

export function ResearchManager({
  papers,
  onRefresh,
  onPreviewPdf,
  onSuccess,
  onError,
}: ResearchManagerProps) {
  const [search, setSearch] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | VisibilityStatus>('all');
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadLabel, setUploadLabel] = useState('Uploading file…');

  const [editing, setEditing] = useState<Partial<ResearchPaperItem> | null>(null);
  const [authorsText, setAuthorsText] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [tocText, setTocText] = useState('');
  const [refsText, setRefsText] = useState('');
  const [chapters, setChapters] = useState<ResearchChapter[]>([]);

  const [viewing, setViewing] = useState<ResearchPaperItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResearchPaperItem | null>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return papers.filter((p) => {
      if (visibilityFilter !== 'all' && resolveVisibility(p) !== visibilityFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.authors || []).some((a) => a.toLowerCase().includes(q)) ||
        (p.keywords || []).some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [papers, search, visibilityFilter]);

  const openEditor = (paper?: ResearchPaperItem) => {
    if (paper) {
      setEditing({...paper});
      setAuthorsText((paper.authors ?? []).join('\n'));
      setKeywordsText((paper.keywords ?? []).join('\n'));
      setTocText((paper.tableOfContents ?? []).join('\n'));
      setRefsText((paper.references ?? []).join('\n'));
      setChapters(paper.chapters ? paper.chapters.map((c) => ({...c})) : []);
    } else {
      setEditing({
        title: '',
        abstract: '',
        publicationInfo: '',
        category: 'Research Paper',
        publicationDate: '',
        methodology: '',
        pdfUrl: '',
        pdfStoragePath: '',
        fileName: '',
        fileSizeBytes: 0,
        coverImageUrl: '',
        coverStoragePath: '',
        doiOrUrl: '',
        order: papers.length + 1,
        published: false,
        visibility: 'draft',
      });
      setAuthorsText('');
      setKeywordsText('');
      setTocText('');
      setRefsText('');
      setChapters([]);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing?.title?.trim()) {
      onError(new Error('Research paper title is required.'));
      return;
    }
    setBusy(true);
    try {
      const vis = editing.visibility ?? (editing.published ? 'published' : 'draft');
      await saveResearchPaper({
        id: editing.id,
        title: editing.title,
        abstract: editing.abstract || '',
        authors: splitLines(authorsText),
        publicationInfo: editing.publicationInfo,
        category: editing.category || 'Research Paper',
        keywords: splitLines(keywordsText),
        publicationDate: editing.publicationDate,
        methodology: editing.methodology,
        tableOfContents: splitLines(tocText),
        chapters,
        references: splitLines(refsText),
        pdfUrl: editing.pdfUrl,
        pdfStoragePath: editing.pdfStoragePath,
        fileName: editing.fileName,
        fileSizeBytes: editing.fileSizeBytes,
        coverImageUrl: editing.coverImageUrl,
        coverStoragePath: editing.coverStoragePath,
        doiOrUrl: editing.doiOrUrl,
        order: Number(editing.order) || 1,
        published: vis === 'published',
        visibility: vis,
      });
      setEditing(null);
      await onRefresh();
      onSuccess('Research paper saved to Firestore.');
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadPdf = async (file: File) => {
    setBusy(true);
    setUploadLabel('Uploading research PDF…');
    setUploadProgress(0);
    try {
      const vis = editing?.visibility ?? (editing?.published ? 'published' : 'draft');
      const uploaded = await uploadResearchPdfToStorage(
        file,
        vis === 'published',
        setUploadProgress
      );
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              pdfUrl: uploaded.url,
              pdfStoragePath: uploaded.storagePath,
              fileName: uploaded.fileName,
              fileSizeBytes: uploaded.fileSizeBytes,
            }
          : null
      );
      onSuccess('Research PDF uploaded. Click "Save Paper" to persist.');
    } catch (err) {
      onError(err);
    } finally {
      setUploadProgress(null);
      setBusy(false);
      if (pdfInputRef.current) pdfInputRef.current.value = '';
    }
  };

  const handleUploadCover = async (file: File) => {
    setBusy(true);
    setUploadLabel('Uploading cover image…');
    setUploadProgress(0);
    try {
      const vis = editing?.visibility ?? (editing?.published ? 'published' : 'draft');
      const uploaded = await uploadResearchCoverToStorage(
        file,
        vis === 'published',
        setUploadProgress
      );
      setEditing((prev) =>
        prev
          ? {...prev, coverImageUrl: uploaded.url, coverStoragePath: uploaded.storagePath}
          : null
      );
      onSuccess('Cover image uploaded. Click "Save Paper" to persist.');
    } catch (err) {
      onError(err);
    } finally {
      setUploadProgress(null);
      setBusy(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const previewPaperPdf = (paper: ResearchPaperItem) => {
    if (!paper.pdfUrl) return;
    onPreviewPdf({
      id: paper.id,
      title: paper.title,
      issuer: paper.publicationInfo || paper.category,
      issueDate: paper.publicationDate,
      fileName: paper.fileName || `${paper.title}.pdf`,
      fileSizeBytes: paper.fileSizeBytes || 0,
      pdfUrl: paper.pdfUrl,
      order: paper.order,
      published: paper.published,
    });
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const target = filtered[index + delta];
    const current = filtered[index];
    if (!target || !current) return;
    setBusy(true);
    try {
      await swapRecordOrder('researchPapers', current, target);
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
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">
            Research Papers &amp; Publications
          </h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">
            Manage full manuscripts, abstracts, methodology, chapters, references, DOI links, PDFs,
            and cover imagery. The public Research section appears automatically when published
            records exist.
          </p>
        </div>
        <button type="button" onClick={() => openEditor()} className={BTN_PRIMARY}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add Research Paper
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-xl border border-[#B76E79]/36 bg-[#1B0710] p-6"
        >
          <div className="flex items-center justify-between border-b border-[#B76E79]/18 pb-3">
            <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">
              {editing.id ? 'Edit Research Paper' : 'New Research Paper'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="cursor-pointer text-xs text-[#B9A9AF] hover:text-[#F1E5DC]"
            >
              Close Editor
            </button>
          </div>

          <UploadProgressBar progress={uploadProgress} label={uploadLabel} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Paper Title *</label>
              <input
                required
                maxLength={PORTFOLIO_LIMITS.research.titleMax}
                className={INPUT_CLS}
                value={editing.title || ''}
                onChange={(e) => setEditing({...editing, title: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Category *</label>
              <input
                required
                maxLength={PORTFOLIO_LIMITS.research.categoryMax}
                className={INPUT_CLS}
                value={editing.category || ''}
                onChange={(e) => setEditing({...editing, category: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Publication Date</label>
              <input
                placeholder="2026-03 or March 2026"
                maxLength={PORTFOLIO_LIMITS.research.publicationDateMax}
                className={INPUT_CLS}
                value={editing.publicationDate || ''}
                onChange={(e) => setEditing({...editing, publicationDate: e.target.value})}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Publication Venue / Journal Info</label>
              <input
                maxLength={PORTFOLIO_LIMITS.research.publicationInfoMax}
                className={INPUT_CLS}
                value={editing.publicationInfo || ''}
                onChange={(e) => setEditing({...editing, publicationInfo: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Visibility</label>
              <select
                className={INPUT_CLS}
                value={editing.visibility ?? (editing.published ? 'published' : 'draft')}
                onChange={(e) => {
                  const v = e.target.value as VisibilityStatus;
                  setEditing({...editing, visibility: v, published: v === 'published'});
                }}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="hidden">Hidden</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Display Order</label>
              <input
                type="number"
                className={INPUT_CLS}
                value={editing.order ?? 1}
                onChange={(e) => setEditing({...editing, order: Number(e.target.value) || 1})}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Abstract</label>
            <textarea
              rows={4}
              maxLength={PORTFOLIO_LIMITS.research.abstractMax}
              className={INPUT_CLS}
              value={editing.abstract || ''}
              onChange={(e) => setEditing({...editing, abstract: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Authors (one per line)</label>
              <textarea
                rows={3}
                className={INPUT_CLS}
                value={authorsText}
                onChange={(e) => setAuthorsText(e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Keywords (one per line)</label>
              <textarea
                rows={3}
                className={INPUT_CLS}
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Research Methodology</label>
            <textarea
              rows={3}
              maxLength={PORTFOLIO_LIMITS.research.methodologyMax}
              className={INPUT_CLS}
              value={editing.methodology || ''}
              onChange={(e) => setEditing({...editing, methodology: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Table of Contents (one heading per line)</label>
              <textarea
                rows={4}
                className={INPUT_CLS}
                value={tocText}
                onChange={(e) => setTocText(e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>References (one citation per line)</label>
              <textarea
                rows={4}
                className={INPUT_CLS}
                value={refsText}
                onChange={(e) => setRefsText(e.target.value)}
              />
            </div>
          </div>

          {/* Chapters / Sections */}
          <div className="space-y-3 border-t border-[#B76E79]/18 pt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-[#F1E5DC]">
                Research Chapters &amp; Sections ({chapters.length})
              </h4>
              <button
                type="button"
                disabled={chapters.length >= PORTFOLIO_LIMITS.research.chaptersMaxItems}
                onClick={() => setChapters([...chapters, {title: '', content: ''}])}
                className={BTN_SECONDARY}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Chapter
              </button>
            </div>
            {chapters.map((chapter, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-lg border border-[#B76E79]/22 bg-[#14050B] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    className="w-full rounded-lg border border-[#B76E79]/28 bg-[#100B10] px-3 py-1.5 text-xs text-[#F1E5DC] placeholder:text-[#8E7A82] focus:border-[#E7B8A8] focus:outline-none"
                    placeholder={`Chapter ${idx + 1} title`}
                    maxLength={PORTFOLIO_LIMITS.research.chapterTitleMax}
                    value={chapter.title}
                    onChange={(e) =>
                      setChapters(
                        chapters.map((c, i) => (i === idx ? {...c, title: e.target.value} : c))
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setChapters(chapters.filter((_, i) => i !== idx))}
                    aria-label={`Remove chapter ${idx + 1}`}
                    className={BTN_ICON}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[#E89BA8]" />
                  </button>
                </div>
                <textarea
                  rows={3}
                  className={INPUT_CLS}
                  placeholder="Original chapter text…"
                  maxLength={PORTFOLIO_LIMITS.research.chapterContentMax}
                  value={chapter.content}
                  onChange={(e) =>
                    setChapters(
                      chapters.map((c, i) => (i === idx ? {...c, content: e.target.value} : c))
                    )
                  }
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 border-t border-[#B76E79]/18 pt-4">
            <div>
              <label className={LABEL_CLS}>Research PDF URL (https://...)</label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="url"
                  className="w-full rounded-lg border border-[#B76E79]/28 bg-[#100B10] px-3 py-2 text-sm text-[#F1E5DC] placeholder:text-[#8E7A82] focus:border-[#E7B8A8] focus:outline-none"
                  value={editing.pdfUrl || ''}
                  onChange={(e) => setEditing({...editing, pdfUrl: e.target.value})}
                  placeholder="https://..."
                />
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleUploadPdf(file);
                  }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => pdfInputRef.current?.click()}
                  className={BTN_SECONDARY}
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload PDF
                </button>
              </div>
            </div>
            <div>
              <label className={LABEL_CLS}>Cover Image URL (https://...)</label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="url"
                  className="w-full rounded-lg border border-[#B76E79]/28 bg-[#100B10] px-3 py-2 text-sm text-[#F1E5DC] placeholder:text-[#8E7A82] focus:border-[#E7B8A8] focus:outline-none"
                  value={editing.coverImageUrl || ''}
                  onChange={(e) => setEditing({...editing, coverImageUrl: e.target.value})}
                  placeholder="https://..."
                />
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleUploadCover(file);
                  }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => coverInputRef.current?.click()}
                  className={BTN_SECONDARY}
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>DOI or External Publication URL (https://...)</label>
            <input
              type="url"
              className={INPUT_CLS}
              value={editing.doiOrUrl || ''}
              onChange={(e) => setEditing({...editing, doiOrUrl: e.target.value})}
              placeholder="https://doi.org/..."
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" disabled={busy} className={BTN_PRIMARY}>
              {busy ? 'Saving…' : 'Save Paper'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className={BTN_SECONDARY}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <SearchAndFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search papers by title, author, category, or keyword…"
        visibilityFilter={visibilityFilter}
        onVisibilityFilterChange={setVisibilityFilter}
      />

      {filtered.length === 0 ? (
        <SectionEmptyState
          title="No research papers recorded yet"
          description="Add your original research papers, abstracts, chapters, and PDFs here. Nothing is fabricated or shown publicly until you publish a record."
          actionLabel="Add Research Paper"
          onAction={() => openEditor()}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#B76E79]/18 text-[#B9A9AF]">
                  <th className="px-4 py-3 font-medium">Paper</th>
                  <th className="px-3 py-3 font-medium">Date</th>
                  <th className="px-3 py-3 font-medium">PDF</th>
                  <th className="px-3 py-3 font-medium">Visibility</th>
                  <th className="px-3 py-3 text-right font-medium">Order</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#B76E79]/14">
                {filtered.map((paper, idx) => (
                  <tr key={paper.id} className="hover:bg-[#240915] transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#F1E5DC]">{paper.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#B9A9AF]">
                        {paper.category}
                        {paper.authors?.length ? ` · ${paper.authors.join(', ')}` : ''}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 font-mono tabular-nums text-[#E7B8A8] whitespace-nowrap">
                      {paper.publicationDate || '—'}
                    </td>
                    <td className="px-3 py-3.5 text-[#B9A9AF] whitespace-nowrap">
                      {paper.pdfUrl ? formatFileSize(paper.fileSizeBytes || 0) : 'No PDF'}
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <VisibilitySelect
                        value={resolveVisibility(paper)}
                        disabled={busy}
                        onChange={async (next) => {
                          setBusy(true);
                          try {
                            await updateRecordVisibility('researchPapers', paper.id, next);
                            await onRefresh();
                            onSuccess(`"${paper.title}" marked as ${next}.`);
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
                        {paper.pdfUrl && (
                          <>
                            <button
                              type="button"
                              onClick={() => previewPaperPdf(paper)}
                              className={BTN_ICON}
                              title="Preview PDF"
                            >
                              <FileText className="h-3.5 w-3.5" />
                            </button>
                            <a
                              href={paper.pdfUrl}
                              download={paper.fileName || `${paper.title}.pdf`}
                              className={BTN_ICON}
                              title="Download PDF"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </a>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setViewing(paper)}
                          className={BTN_ICON}
                          title="View details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditor(paper)}
                          className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1.5 text-xs font-medium text-[#F1E5DC] hover:border-[#E7B8A8] hover:bg-[#330E1E]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(paper)}
                          className={BTN_ICON}
                          title="Delete paper"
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

      <DetailModal
        open={Boolean(viewing)}
        title={viewing?.title || ''}
        subtitle={viewing ? `${viewing.category}${viewing.publicationDate ? ` · ${viewing.publicationDate}` : ''}` : undefined}
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="space-y-4 text-xs">
            <VisibilityLabel status={resolveVisibility(viewing)} />
            {viewing.authors?.length > 0 && (
              <p><strong className="text-[#E7B8A8]">Authors:</strong> {viewing.authors.join(', ')}</p>
            )}
            {viewing.publicationInfo && (
              <p><strong className="text-[#E7B8A8]">Publication:</strong> {viewing.publicationInfo}</p>
            )}
            {viewing.abstract && (
              <div>
                <p className="font-medium text-[#E7B8A8]">Abstract</p>
                <p className="mt-1 leading-[1.65]">{viewing.abstract}</p>
              </div>
            )}
            {viewing.methodology && (
              <div>
                <p className="font-medium text-[#E7B8A8]">Methodology</p>
                <p className="mt-1 leading-[1.65]">{viewing.methodology}</p>
              </div>
            )}
            {(viewing.chapters?.length ?? 0) > 0 && (
              <div className="space-y-2">
                <p className="font-medium text-[#E7B8A8]">Chapters</p>
                {viewing.chapters?.map((ch, i) => (
                  <div key={i} className="rounded-lg border border-[#B76E79]/18 bg-[#14050B] p-3">
                    <p className="font-semibold text-[#F1E5DC]">{ch.title}</p>
                    <p className="mt-1 leading-[1.6] text-[#B9A9AF]">{ch.content}</p>
                  </div>
                ))}
              </div>
            )}
            {viewing.doiOrUrl && (
              <a
                href={viewing.doiOrUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 text-[#E7B8A8] hover:text-[#F1E5DC]"
              >
                DOI / Publication Link <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </DetailModal>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title}"?`}
        description="This permanently deletes the research paper record and attached Storage files. Choose Hide Instead to preserve it privately."
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onHideInstead={async () => {
          if (!deleteTarget) return;
          setBusy(true);
          try {
            await updateRecordVisibility('researchPapers', deleteTarget.id, 'hidden');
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
            await deleteResearchPaper(
              deleteTarget.id,
              deleteTarget.pdfStoragePath,
              deleteTarget.coverStoragePath
            );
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
