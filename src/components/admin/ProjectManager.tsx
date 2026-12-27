import {
  ExternalLink,
  Eye,
  Plus,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {useMemo, useRef, useState, type FormEvent} from 'react';
import {PORTFOLIO_LIMITS} from '../../lib/validation';
import {
  addProjectScreenshot,
  deleteProject,
  deleteProjectScreenshot,
  deleteProjectTechGroup,
  saveProject,
  saveProjectTechGroup,
  swapRecordOrder,
  toggleProjectFeatured,
  updateRecordVisibility,
  uploadProjectImageToStorage,
} from '../../services/firestoreService';
import {
  resolveVisibility,
  type ProjectItem,
  type ProjectStatus,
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

interface ProjectManagerProps {
  projects: ProjectItem[];
  onRefresh: () => Promise<void>;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}

export function ProjectManager({
  projects,
  onRefresh,
  onSuccess,
  onError,
}: ProjectManagerProps) {
  const [search, setSearch] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | VisibilityStatus>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const [editing, setEditing] = useState<Partial<ProjectItem> | null>(null);
  const [textLists, setTextLists] = useState({
    objectives: '',
    features: '',
    outcomes: '',
    primaryStack: '',
  });
  const [newShotCaption, setNewShotCaption] = useState('');
  const [newShotUrl, setNewShotUrl] = useState('');
  const [newGroupLabel, setNewGroupLabel] = useState('');
  const [newGroupItems, setNewGroupItems] = useState('');

  const [viewing, setViewing] = useState<ProjectItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  const coverInputRef = useRef<HTMLInputElement>(null);
  const shotInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const vis = resolveVisibility(p);
      if (visibilityFilter !== 'all' && vis !== visibilityFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.summary || '').toLowerCase().includes(q) ||
        (p.primaryStack || []).some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [projects, search, visibilityFilter, statusFilter]);

  const openEditor = (project?: ProjectItem) => {
    if (project) {
      setEditing({...project});
      setTextLists({
        objectives: (project.objectives ?? []).join('\n'),
        features: (project.features ?? []).join('\n'),
        outcomes: (project.outcomes ?? []).join('\n'),
        primaryStack: (project.primaryStack ?? []).join('\n'),
      });
    } else {
      setEditing({
        title: '',
        category: 'Web Apps',
        year: String(new Date().getFullYear()),
        role: '',
        duration: '',
        summary: '',
        challenge: '',
        architecture: '',
        solution: '',
        liveUrl: '',
        sourceUrl: '',
        coverImageUrl: '',
        coverImageAlt: '',
        coverStoragePath: '',
        featured: false,
        status: 'In Development',
        order: projects.length + 1,
        published: false,
        visibility: 'draft',
        screenshots: [],
        techGroups: [],
      });
      setTextLists({objectives: '', features: '', outcomes: '', primaryStack: ''});
    }
    setNewShotCaption('');
    setNewShotUrl('');
    setNewGroupLabel('');
    setNewGroupItems('');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing?.title?.trim() || !editing.summary?.trim()) {
      onError(new Error('Project title and summary are required.'));
      return;
    }
    setBusy(true);
    try {
      const vis = editing.visibility ?? (editing.published ? 'published' : 'draft');
      const savedId = await saveProject({
        id: editing.id,
        title: editing.title,
        category: editing.category || 'Web Apps',
        year: editing.year,
        role: editing.role,
        duration: editing.duration,
        summary: editing.summary,
        challenge: editing.challenge,
        objectives: splitLines(textLists.objectives),
        features: splitLines(textLists.features),
        architecture: editing.architecture,
        solution: editing.solution,
        outcomes: splitLines(textLists.outcomes),
        primaryStack: splitLines(textLists.primaryStack),
        liveUrl: editing.liveUrl,
        sourceUrl: editing.sourceUrl,
        coverImageUrl: editing.coverImageUrl,
        coverImageAlt: editing.coverImageAlt,
        coverStoragePath: editing.coverStoragePath,
        featured: Boolean(editing.featured),
        status: editing.status || 'Pending Verification',
        order: Number(editing.order) || 1,
        published: vis === 'published',
        visibility: vis,
      });
      await onRefresh();
      setEditing((prev) => (prev ? {...prev, id: savedId} : null));
      onSuccess(`Project "${editing.title.trim()}" saved to Firestore.`);
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadCover = async (file: File) => {
    if (!editing?.id) {
      onError(new Error('Save the project first before uploading a cover image.'));
      return;
    }
    setBusy(true);
    setUploadProgress(0);
    try {
      const vis = editing.visibility ?? (editing.published ? 'published' : 'draft');
      const uploaded = await uploadProjectImageToStorage(
        editing.id,
        file,
        vis === 'published',
        setUploadProgress
      );
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              coverImageUrl: uploaded.url,
              coverStoragePath: uploaded.storagePath,
              coverImageAlt: prev.coverImageAlt || prev.title || file.name,
            }
          : null
      );
      onSuccess('Cover image uploaded. Click "Save Project" to persist.');
    } catch (err) {
      onError(err);
    } finally {
      setUploadProgress(null);
      setBusy(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleAddScreenshotFile = async (file: File) => {
    if (!editing?.id) {
      onError(new Error('Save the project first before uploading screenshots.'));
      return;
    }
    setBusy(true);
    setUploadProgress(0);
    try {
      const vis = editing.visibility ?? (editing.published ? 'published' : 'draft');
      const uploaded = await uploadProjectImageToStorage(
        editing.id,
        file,
        vis === 'published',
        setUploadProgress
      );
      const created = await addProjectScreenshot(editing.id, {
        url: uploaded.url,
        storagePath: uploaded.storagePath,
        caption: newShotCaption.trim() || file.name,
        alt: newShotCaption.trim() || editing.title || file.name,
        order: (editing.screenshots?.length ?? 0) + 1,
        published: vis === 'published',
      });
      setEditing((prev) =>
        prev ? {...prev, screenshots: [...(prev.screenshots ?? []), created]} : null
      );
      setNewShotCaption('');
      await onRefresh();
      onSuccess('Screenshot uploaded and attached.');
    } catch (err) {
      onError(err);
    } finally {
      setUploadProgress(null);
      setBusy(false);
      if (shotInputRef.current) shotInputRef.current.value = '';
    }
  };

  const handleAddScreenshotUrl = async () => {
    if (!editing?.id) {
      onError(new Error('Save the project first before adding screenshots.'));
      return;
    }
    if (!PORTFOLIO_LIMITS.httpsUrlPattern.test(newShotUrl.trim())) {
      onError(new Error('Screenshot URL must start with https://'));
      return;
    }
    setBusy(true);
    try {
      const vis = editing.visibility ?? (editing.published ? 'published' : 'draft');
      const created = await addProjectScreenshot(editing.id, {
        url: newShotUrl.trim(),
        storagePath: '',
        caption: newShotCaption.trim() || 'Project screenshot',
        alt: newShotCaption.trim() || editing.title || 'Project screenshot',
        order: (editing.screenshots?.length ?? 0) + 1,
        published: vis === 'published',
      });
      setEditing((prev) =>
        prev ? {...prev, screenshots: [...(prev.screenshots ?? []), created]} : null
      );
      setNewShotUrl('');
      setNewShotCaption('');
      await onRefresh();
      onSuccess('Screenshot link added.');
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleAddTechGroup = async () => {
    if (!editing?.id) {
      onError(new Error('Save the project first before adding technology groups.'));
      return;
    }
    const items = splitLines(newGroupItems.replace(/,/g, '\n'));
    if (!newGroupLabel.trim() || items.length === 0) {
      onError(new Error('Enter a group label and at least one technology.'));
      return;
    }
    setBusy(true);
    try {
      const id = await saveProjectTechGroup(editing.id, {
        groupLabel: newGroupLabel.trim(),
        items,
        order: (editing.techGroups?.length ?? 0) + 1,
        published: true,
      });
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              techGroups: [
                ...(prev.techGroups ?? []),
                {id, groupLabel: newGroupLabel.trim(), items, order: (prev.techGroups?.length ?? 0) + 1, published: true},
              ],
            }
          : null
      );
      setNewGroupLabel('');
      setNewGroupItems('');
      await onRefresh();
      onSuccess('Technology group added.');
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const target = filtered[index + delta];
    const current = filtered[index];
    if (!target || !current) return;
    setBusy(true);
    try {
      await swapRecordOrder('projects', current, target);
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
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Projects</h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">
            Displays all <span className="font-mono tabular-nums">{projects.length}</span> database
            projects (featured, published, draft, hidden, and archived).
          </p>
        </div>
        <button type="button" onClick={() => openEditor()} className={BTN_PRIMARY}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add Project
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-xl border border-[#B76E79]/36 bg-[#1B0710] p-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[#B76E79]/18 pb-4">
            <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">
              {editing.id ? `Edit Project: ${editing.title}` : 'Create New Project'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="cursor-pointer text-xs text-[#B9A9AF] hover:text-[#F1E5DC]"
            >
              Close Editor
            </button>
          </div>

          <UploadProgressBar progress={uploadProgress} label="Uploading project media…" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Project Title *</label>
              <input
                required
                maxLength={PORTFOLIO_LIMITS.project.titleMax}
                className={INPUT_CLS}
                value={editing.title || ''}
                onChange={(e) => setEditing({...editing, title: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Category *</label>
              <input
                required
                maxLength={PORTFOLIO_LIMITS.project.categoryMax}
                className={INPUT_CLS}
                value={editing.category || ''}
                onChange={(e) => setEditing({...editing, category: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Year</label>
              <input
                maxLength={PORTFOLIO_LIMITS.project.yearMax}
                className={INPUT_CLS}
                value={editing.year || ''}
                onChange={(e) => setEditing({...editing, year: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Status</label>
              <select
                className={INPUT_CLS}
                value={editing.status || 'In Development'}
                onChange={(e) =>
                  setEditing({...editing, status: e.target.value as ProjectStatus})
                }
              >
                {PORTFOLIO_LIMITS.project.statuses.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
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
                <option value="published">Published (Public)</option>
                <option value="draft">Draft (Private)</option>
                <option value="hidden">Hidden (Private)</option>
                <option value="archived">Archived (Private)</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Role</label>
              <input
                maxLength={PORTFOLIO_LIMITS.project.roleMax}
                className={INPUT_CLS}
                value={editing.role || ''}
                onChange={(e) => setEditing({...editing, role: e.target.value})}
              />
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
            <label className={LABEL_CLS}>Summary *</label>
            <textarea
              required
              rows={3}
              maxLength={PORTFOLIO_LIMITS.project.summaryMax}
              className={INPUT_CLS}
              value={editing.summary || ''}
              onChange={(e) => setEditing({...editing, summary: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Problem / Challenge</label>
              <textarea
                rows={3}
                maxLength={PORTFOLIO_LIMITS.project.challengeMax}
                className={INPUT_CLS}
                value={editing.challenge || ''}
                onChange={(e) => setEditing({...editing, challenge: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Solution / Implementation</label>
              <textarea
                rows={3}
                maxLength={PORTFOLIO_LIMITS.project.solutionMax}
                className={INPUT_CLS}
                value={editing.solution || ''}
                onChange={(e) => setEditing({...editing, solution: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Key Features (one per line)</label>
              <textarea
                rows={4}
                className={INPUT_CLS}
                value={textLists.features}
                onChange={(e) => setTextLists({...textLists, features: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Primary Tech Stack (one per line)</label>
              <textarea
                rows={4}
                className={INPUT_CLS}
                value={textLists.primaryStack}
                onChange={(e) => setTextLists({...textLists, primaryStack: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Objectives (one per line)</label>
              <textarea
                rows={3}
                className={INPUT_CLS}
                value={textLists.objectives}
                onChange={(e) => setTextLists({...textLists, objectives: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Outcomes (one per line)</label>
              <textarea
                rows={3}
                className={INPUT_CLS}
                value={textLists.outcomes}
                onChange={(e) => setTextLists({...textLists, outcomes: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Architecture Notes</label>
            <textarea
              rows={2}
              maxLength={PORTFOLIO_LIMITS.project.architectureMax}
              className={INPUT_CLS}
              value={editing.architecture || ''}
              onChange={(e) => setEditing({...editing, architecture: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>GitHub Repository URL (https://...)</label>
              <input
                type="url"
                className={INPUT_CLS}
                value={editing.sourceUrl || ''}
                onChange={(e) => setEditing({...editing, sourceUrl: e.target.value})}
                placeholder="https://github.com/..."
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Live Demo URL (https://...)</label>
              <input
                type="url"
                className={INPUT_CLS}
                value={editing.liveUrl || ''}
                onChange={(e) => setEditing({...editing, liveUrl: e.target.value})}
                placeholder="https://..."
              />
            </div>
          </div>

          {/* Cover Image */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Cover Image URL (https://... or leave blank for bundled)</label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  className="w-full rounded-lg border border-[#B76E79]/28 bg-[#100B10] px-3 py-2 text-sm text-[#F1E5DC] placeholder:text-[#8E7A82] focus:border-[#E7B8A8] focus:outline-none"
                  value={editing.coverImageUrl || ''}
                  onChange={(e) => setEditing({...editing, coverImageUrl: e.target.value})}
                  placeholder="https://... or upload an image"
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
                  disabled={busy || !editing.id}
                  onClick={() => coverInputRef.current?.click()}
                  className={BTN_SECONDARY}
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload
                </button>
              </div>
              {!editing.id && (
                <p className="mt-1 text-[11px] text-[#B9A9AF]">
                  Save project first to enable direct image uploads.
                </p>
              )}
            </div>
            <div>
              <label className={LABEL_CLS}>Cover Image Alt Text</label>
              <input
                className={INPUT_CLS}
                value={editing.coverImageAlt || ''}
                onChange={(e) => setEditing({...editing, coverImageAlt: e.target.value})}
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#E7B8A8]">
            <input
              type="checkbox"
              checked={Boolean(editing.featured)}
              onChange={(e) => setEditing({...editing, featured: e.target.checked})}
            />
            Feature this project prominently on the homepage
          </label>

          {/* Screenshots & Tech Groups (when project already has an ID) */}
          {editing.id && (
            <div className="grid grid-cols-1 gap-6 border-t border-[#B76E79]/18 pt-5 lg:grid-cols-2">
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-[#F1E5DC]">
                  Screenshots ({editing.screenshots?.length ?? 0})
                </h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    className={INPUT_CLS}
                    placeholder="Caption / alt text"
                    value={newShotCaption}
                    onChange={(e) => setNewShotCaption(e.target.value)}
                  />
                  <input
                    className={INPUT_CLS}
                    placeholder="Or paste https:// image URL"
                    value={newShotUrl}
                    onChange={(e) => setNewShotUrl(e.target.value)}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={shotInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleAddScreenshotFile(file);
                    }}
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => shotInputRef.current?.click()}
                    className={BTN_SECONDARY}
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Upload Screenshot
                  </button>
                  <button
                    type="button"
                    disabled={busy || !newShotUrl.trim()}
                    onClick={() => void handleAddScreenshotUrl()}
                    className={BTN_SECONDARY}
                  >
                    Add URL
                  </button>
                </div>
                {(editing.screenshots ?? []).length > 0 && (
                  <ul className="divide-y divide-[#B76E79]/14 rounded-lg border border-[#B76E79]/20 bg-[#14050B]">
                    {(editing.screenshots ?? []).map((shot) => (
                      <li
                        key={shot.id || shot.url}
                        className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={shot.url}
                            alt={shot.alt || shot.caption}
                            referrerPolicy="no-referrer"
                            className="h-9 w-12 rounded object-cover shrink-0 bg-[#240915]"
                          />
                          <span className="truncate text-[#D9CAD0]">{shot.caption}</span>
                        </div>
                        {shot.id && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              setBusy(true);
                              try {
                                await deleteProjectScreenshot(
                                  editing.id!,
                                  shot.id!,
                                  shot.storagePath
                                );
                                setEditing((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        screenshots: (prev.screenshots ?? []).filter(
                                          (s) => s.id !== shot.id
                                        ),
                                      }
                                    : null
                                );
                                await onRefresh();
                                onSuccess('Screenshot removed.');
                              } catch (err) {
                                onError(err);
                              } finally {
                                setBusy(false);
                              }
                            }}
                            aria-label="Remove screenshot"
                            className={BTN_ICON}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-[#F1E5DC]">
                  Grouped Tech Stacks ({editing.techGroups?.length ?? 0})
                </h4>
                <input
                  className={INPUT_CLS}
                  placeholder="Group label (e.g., Frontend, AI & Backend)"
                  value={newGroupLabel}
                  onChange={(e) => setNewGroupLabel(e.target.value)}
                />
                <textarea
                  rows={2}
                  className={INPUT_CLS}
                  placeholder="Comma or newline separated technologies"
                  value={newGroupItems}
                  onChange={(e) => setNewGroupItems(e.target.value)}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleAddTechGroup()}
                  className={BTN_SECONDARY}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Tech Group
                </button>
                {(editing.techGroups ?? []).length > 0 && (
                  <ul className="divide-y divide-[#B76E79]/14 rounded-lg border border-[#B76E79]/20 bg-[#14050B]">
                    {(editing.techGroups ?? []).map((group) => (
                      <li
                        key={group.id || group.groupLabel}
                        className="flex items-start justify-between gap-3 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-[#E7B8A8]">{group.groupLabel}</p>
                          <p className="text-[#B9A9AF]">{group.items.join(', ')}</p>
                        </div>
                        {group.id && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              setBusy(true);
                              try {
                                await deleteProjectTechGroup(editing.id!, group.id!);
                                setEditing((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        techGroups: (prev.techGroups ?? []).filter(
                                          (g) => g.id !== group.id
                                        ),
                                      }
                                    : null
                                );
                                await onRefresh();
                                onSuccess('Technology group removed.');
                              } catch (err) {
                                onError(err);
                              } finally {
                                setBusy(false);
                              }
                            }}
                            aria-label="Remove technology group"
                            className={BTN_ICON}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-[#B76E79]/18 pt-4">
            <button type="submit" disabled={busy} className={BTN_PRIMARY}>
              {busy ? 'Saving…' : 'Save Project'}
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
        placeholder="Search projects by title, category, or stack…"
        visibilityFilter={visibilityFilter}
        onVisibilityFilterChange={setVisibilityFilter}
        extra={
          <select
            aria-label="Filter by project status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
            className="h-8 rounded-lg border border-[#B76E79]/30 bg-[#100B10] px-2.5 text-xs text-[#F1E5DC] focus:border-[#E7B8A8] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            {PORTFOLIO_LIMITS.project.statuses.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        }
      />

      {filtered.length === 0 ? (
        <SectionEmptyState
          title="No matching projects"
          description="Add a new project or adjust your search/visibility filters to view stored records."
          actionLabel="Add Project"
          onAction={() => openEditor()}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#B76E79]/18 text-[#B9A9AF]">
                  <th className="px-4 py-3 font-medium">Project</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Visibility</th>
                  <th className="px-3 py-3 font-medium">Featured</th>
                  <th className="px-3 py-3 text-right font-medium">Order</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#B76E79]/14">
                {filtered.map((proj, idx) => {
                  const vis = resolveVisibility(proj);
                  return (
                    <tr key={proj.id} className="hover:bg-[#240915] transition-colors">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#F1E5DC]">{proj.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#B9A9AF]">
                          {proj.category}
                          {proj.year ? ` · ${proj.year}` : ''} ·{' '}
                          <span className="font-mono">{proj.id}</span>
                        </p>
                      </td>
                      <td className="px-3 py-3.5 text-[#D9CAD0] whitespace-nowrap">
                        {proj.status || 'Pending Verification'}
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <VisibilitySelect
                          value={vis}
                          disabled={busy}
                          ariaLabel={`Visibility for ${proj.title}`}
                          onChange={async (next) => {
                            setBusy(true);
                            try {
                              await updateRecordVisibility('projects', proj.id, next);
                              await onRefresh();
                              onSuccess(`"${proj.title}" marked as ${next}.`);
                            } catch (err) {
                              onError(err);
                            } finally {
                              setBusy(false);
                            }
                          }}
                        />
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true);
                            try {
                              await toggleProjectFeatured(proj.id, !proj.featured);
                              await onRefresh();
                              onSuccess(
                                `"${proj.title}" ${proj.featured ? 'removed from' : 'added to'} featured.`
                              );
                            } catch (err) {
                              onError(err);
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1 text-xs transition-colors ${
                            proj.featured
                              ? 'font-medium text-[#E7B8A8]'
                              : 'text-[#8E7A82] hover:text-[#F1E5DC]'
                          }`}
                        >
                          <Star
                            className="h-3.5 w-3.5"
                            fill={proj.featured ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                          {proj.featured ? 'Featured' : 'Standard'}
                        </button>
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
                          <button
                            type="button"
                            onClick={() => setViewing(proj)}
                            className={BTN_ICON}
                            title="View details"
                            aria-label={`View ${proj.title}`}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditor(proj)}
                            className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1.5 text-xs font-medium text-[#F1E5DC] hover:border-[#E7B8A8] hover:bg-[#330E1E] transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(proj)}
                            className={BTN_ICON}
                            title="Delete project"
                            aria-label={`Delete ${proj.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-[#E89BA8]" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DetailModal
        open={Boolean(viewing)}
        title={viewing?.title || ''}
        subtitle={viewing ? `${viewing.category} · ${viewing.status || 'Pending Verification'}` : undefined}
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <VisibilityLabel status={resolveVisibility(viewing)} />
              <span className="font-mono text-[#B9A9AF]">ID: {viewing.id}</span>
              {viewing.featured && <span className="text-[#E7B8A8]">Featured</span>}
            </div>
            <p className="leading-[1.65]">{viewing.summary}</p>
            {(viewing.primaryStack?.length ?? 0) > 0 && (
              <div>
                <p className="text-xs font-medium text-[#E7B8A8]">Primary Stack</p>
                <p className="mt-1 text-xs text-[#D9CAD0]">{viewing.primaryStack?.join(' · ')}</p>
              </div>
            )}
            {(viewing.features?.length ?? 0) > 0 && (
              <div>
                <p className="text-xs font-medium text-[#E7B8A8]">Features</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-xs">
                  {viewing.features?.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-wrap gap-4 pt-2 text-xs">
              {viewing.sourceUrl && (
                <a
                  href={viewing.sourceUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 text-[#E7B8A8] hover:text-[#F1E5DC]"
                >
                  GitHub <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {viewing.liveUrl && (
                <a
                  href={viewing.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 text-[#E7B8A8] hover:text-[#F1E5DC]"
                >
                  Live Demo <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </>
        )}
      </DetailModal>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title}"?`}
        description="Deleting permanently removes this project record from Firestore. If you only want to remove it from the public portfolio while keeping its data safely stored, choose Hide Instead."
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onHideInstead={async () => {
          if (!deleteTarget) return;
          setBusy(true);
          try {
            await updateRecordVisibility('projects', deleteTarget.id, 'hidden');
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
            await deleteProject(deleteTarget.id);
            setDeleteTarget(null);
            if (editing?.id === deleteTarget.id) setEditing(null);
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
