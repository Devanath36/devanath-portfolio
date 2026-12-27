import {ExternalLink, Eye, FileText, Plus, Trash2, Upload} from 'lucide-react';
import {useMemo, useRef, useState, type FormEvent} from 'react';
import {PORTFOLIO_LIMITS} from '../../lib/validation';
import {
  deleteAchievement,
  deleteEducation,
  deleteExperience,
  deleteRecommendation,
  deleteSkill,
  deleteSocialLink,
  deleteWhatIDo,
  saveAchievement,
  saveEducation,
  saveExperience,
  saveRecommendation,
  saveSkill,
  saveSocialLink,
  saveWhatIDo,
  swapRecordOrder,
  updateRecordVisibility,
  uploadAchievementAssetToStorage,
  uploadExperienceDocumentToStorage,
  uploadExperienceLogoToStorage,
} from '../../services/firestoreService';
import {
  resolveVisibility,
  type AchievementCategory,
  type AchievementItem,
  type CertificateItem,
  type EducationItem,
  type EmploymentType,
  type ExperienceItem,
  type ExperienceMode,
  type ExperienceStatus,
  type RecommendationItem,
  type SkillCategoryName,
  type SkillItem,
  type SkillLevel,
  type SocialLink,
  type VisibilityStatus,
  type WhatIDoItem,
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

interface CommonProps {
  onRefresh: () => Promise<void>;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}

// --- 1. What I Do Manager ---
export function WhatIDoManager({
  items,
  onRefresh,
  onSuccess,
  onError,
}: CommonProps & {items: WhatIDoItem[]}) {
  const [search, setSearch] = useState('');
  const [visFilter, setVisFilter] = useState<'all' | VisibilityStatus>('all');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Partial<WhatIDoItem> | null>(null);
  const [caps, setCaps] = useState('');
  const [viewing, setViewing] = useState<WhatIDoItem | null>(null);
  const [del, setDel] = useState<WhatIDoItem | null>(null);

  const filtered = useMemo(
    () =>
      items.filter((i) => {
        if (visFilter !== 'all' && resolveVisibility(i) !== visFilter) return false;
        const q = search.trim().toLowerCase();
        return !q || i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
      }),
    [items, search, visFilter]
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft?.title?.trim() || !draft.description?.trim()) return;
    setBusy(true);
    try {
      const v = draft.visibility ?? (draft.published ? 'published' : 'draft');
      await saveWhatIDo({
        id: draft.id,
        title: draft.title,
        description: draft.description,
        capabilities: splitLines(caps),
        order: Number(draft.order) || items.length + 1,
        published: v === 'published',
        visibility: v,
      });
      setDraft(null);
      setCaps('');
      await onRefresh();
      onSuccess('Focus area saved.');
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
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">What I Do</h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">
            Manage engineering focus areas and capability highlights displayed on the homepage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft({title: '', description: '', order: items.length + 1, published: true, visibility: 'published'});
            setCaps('');
          }}
          className={BTN_PRIMARY}
        >
          <Plus className="h-3.5 w-3.5" /> Add Focus Area
        </button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-[#B76E79]/34 bg-[#1B0710] p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Title *</label>
              <input required className={INPUT_CLS} value={draft.title || ''} onChange={(e) => setDraft({...draft, title: e.target.value})} />
            </div>
            <div>
              <label className={LABEL_CLS}>Visibility</label>
              <select className={INPUT_CLS} value={draft.visibility ?? 'published'} onChange={(e) => {
                const v = e.target.value as VisibilityStatus;
                setDraft({...draft, visibility: v, published: v === 'published'});
              }}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="hidden">Hidden</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Order</label>
              <input type="number" className={INPUT_CLS} value={draft.order ?? 1} onChange={(e) => setDraft({...draft, order: Number(e.target.value) || 1})} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Description *</label>
            <textarea required rows={3} className={INPUT_CLS} value={draft.description || ''} onChange={(e) => setDraft({...draft, description: e.target.value})} />
          </div>
          <div>
            <label className={LABEL_CLS}>Capabilities (one per line)</label>
            <textarea rows={3} className={INPUT_CLS} value={caps} onChange={(e) => setCaps(e.target.value)} />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={BTN_PRIMARY}>Save Focus Area</button>
            <button type="button" onClick={() => setDraft(null)} className={BTN_SECONDARY}>Cancel</button>
          </div>
        </form>
      )}

      <SearchAndFilterBar search={search} onSearchChange={setSearch} placeholder="Search focus areas…" visibilityFilter={visFilter} onVisibilityFilterChange={setVisFilter} />

      {filtered.length === 0 ? (
        <SectionEmptyState title="No focus areas found" description="Add your core engineering disciplines and AI focus areas." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-[#B76E79]/14">
                {filtered.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-[#240915]">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#F1E5DC]">{item.title}</p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[#B9A9AF]">{item.description}</p>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <VisibilitySelect value={resolveVisibility(item)} disabled={busy} onChange={async (v) => {
                        setBusy(true);
                        try { await updateRecordVisibility('whatIDo', item.id, v); await onRefresh(); onSuccess(`"${item.title}" marked as ${v}.`); } catch (err) { onError(err); } finally { setBusy(false); }
                      }} />
                    </td>
                    <td className="px-3 py-3.5 text-right whitespace-nowrap">
                      <ReorderButtons index={idx} total={filtered.length} disabled={busy}
                        onMoveUp={() => void swapRecordOrder('whatIDo', item, filtered[idx - 1]).then(onRefresh).catch(onError)}
                        onMoveDown={() => void swapRecordOrder('whatIDo', item, filtered[idx + 1]).then(onRefresh).catch(onError)}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => setViewing(item)} className={BTN_ICON} title="View details"><Eye className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => { setDraft({...item, visibility: resolveVisibility(item)}); setCaps((item.capabilities ?? []).join('\n')); }} className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1.5 text-xs text-[#F1E5DC] hover:bg-[#330E1E]">Edit</button>
                        <button type="button" onClick={() => setDel(item)} className={BTN_ICON} title="Delete"><Trash2 className="h-3.5 w-3.5 text-[#E89BA8]" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DetailModal open={Boolean(viewing)} title={viewing?.title || ''} onClose={() => setViewing(null)}>
        {viewing && (
          <div className="space-y-3 text-xs">
            <VisibilityLabel status={resolveVisibility(viewing)} />
            <p className="leading-[1.65]">{viewing.description}</p>
            {(viewing.capabilities?.length ?? 0) > 0 && (
              <ul className="list-disc space-y-1 pl-5">{viewing.capabilities?.map((c) => <li key={c}>{c}</li>)}</ul>
            )}
          </div>
        )}
      </DetailModal>

      <ConfirmDeleteDialog
        open={Boolean(del)}
        title={`Delete "${del?.title}"?`}
        description="Choose Hide Instead to remove from the homepage safely without deleting."
        busy={busy}
        onCancel={() => setDel(null)}
        onHideInstead={async () => {
          if (!del) return; setBusy(true);
          try { await updateRecordVisibility('whatIDo', del.id, 'hidden'); setDel(null); await onRefresh(); onSuccess('Focus area hidden.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
        onConfirmDelete={async () => {
          if (!del) return; setBusy(true);
          try { await deleteWhatIDo(del.id); setDel(null); await onRefresh(); onSuccess('Focus area deleted.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
      />
    </div>
  );
}

// --- 2. Skills Manager ---
export function SkillsManager({
  skills,
  onRefresh,
  onSuccess,
  onError,
}: CommonProps & {skills: SkillItem[]}) {
  const [search, setSearch] = useState('');
  const [visFilter, setVisFilter] = useState<'all' | VisibilityStatus>('all');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Partial<SkillItem> | null>(null);
  const [del, setDel] = useState<SkillItem | null>(null);

  const filtered = useMemo(
    () =>
      skills.filter((s) => {
        if (visFilter !== 'all' && resolveVisibility(s) !== visFilter) return false;
        if (catFilter !== 'all' && s.category !== catFilter) return false;
        const q = search.trim().toLowerCase();
        return !q || s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
      }),
    [skills, search, visFilter, catFilter]
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft?.name?.trim()) return;
    setBusy(true);
    try {
      const v = draft.visibility ?? (draft.published ? 'published' : 'draft');
      await saveSkill({
        id: draft.id,
        name: draft.name,
        category: (draft.category || 'Languages') as SkillCategoryName,
        level: (draft.level || 'Familiar') as SkillLevel,
        order: Number(draft.order) || skills.length + 1,
        published: v === 'published',
        visibility: v,
      });
      setDraft(null);
      await onRefresh();
      onSuccess('Skill saved.');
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
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Skills &amp; Technologies</h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">Organize technologies by category, reorder entries, and control public visibility.</p>
        </div>
        <button type="button" onClick={() => setDraft({name: '', category: 'Languages', level: 'Familiar', order: skills.length + 1, published: true, visibility: 'published'})} className={BTN_PRIMARY}>
          <Plus className="h-3.5 w-3.5" /> Add Skill
        </button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-[#B76E79]/34 bg-[#1B0710] p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <label className={LABEL_CLS}>Technology Name *</label>
              <input required className={INPUT_CLS} value={draft.name || ''} onChange={(e) => setDraft({...draft, name: e.target.value})} />
            </div>
            <div>
              <label className={LABEL_CLS}>Category</label>
              <select className={INPUT_CLS} value={draft.category || 'Languages'} onChange={(e) => setDraft({...draft, category: e.target.value as SkillCategoryName})}>
                {PORTFOLIO_LIMITS.skill.categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Visibility</label>
              <select className={INPUT_CLS} value={draft.visibility ?? 'published'} onChange={(e) => {
                const v = e.target.value as VisibilityStatus;
                setDraft({...draft, visibility: v, published: v === 'published'});
              }}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="hidden">Hidden</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Order</label>
              <input type="number" className={INPUT_CLS} value={draft.order ?? 1} onChange={(e) => setDraft({...draft, order: Number(e.target.value) || 1})} />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={BTN_PRIMARY}>Save Skill</button>
            <button type="button" onClick={() => setDraft(null)} className={BTN_SECONDARY}>Cancel</button>
          </div>
        </form>
      )}

      <SearchAndFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search technologies…"
        visibilityFilter={visFilter}
        onVisibilityFilterChange={setVisFilter}
        extra={
          <select aria-label="Filter by category" value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="h-8 rounded-lg border border-[#B76E79]/30 bg-[#100B10] px-2.5 text-xs text-[#F1E5DC]">
            <option value="all">All Categories</option>
            {PORTFOLIO_LIMITS.skill.categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        }
      />

      {filtered.length === 0 ? (
        <SectionEmptyState title="No matching skills" description="Add a technology or adjust your filters." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#B76E79]/18 text-[#B9A9AF]">
                  <th className="px-4 py-3 font-medium">Technology</th>
                  <th className="px-3 py-3 font-medium">Category</th>
                  <th className="px-3 py-3 font-medium">Visibility</th>
                  <th className="px-3 py-3 text-right font-medium">Order</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#B76E79]/14">
                {filtered.map((skill, idx) => (
                  <tr key={skill.id} className="hover:bg-[#240915]">
                    <td className="px-4 py-3 font-medium text-[#F1E5DC]">{skill.name}</td>
                    <td className="px-3 py-3 text-[#D9A0A7]">{skill.category}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <VisibilitySelect value={resolveVisibility(skill)} disabled={busy} onChange={async (v) => {
                        setBusy(true);
                        try { await updateRecordVisibility('skills', skill.id, v); await onRefresh(); onSuccess(`"${skill.name}" marked as ${v}.`); } catch (err) { onError(err); } finally { setBusy(false); }
                      }} />
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      <ReorderButtons index={idx} total={filtered.length} disabled={busy}
                        onMoveUp={() => void swapRecordOrder('skills', skill, filtered[idx - 1]).then(onRefresh).catch(onError)}
                        onMoveDown={() => void swapRecordOrder('skills', skill, filtered[idx + 1]).then(onRefresh).catch(onError)}
                      />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => setDraft({...skill, visibility: resolveVisibility(skill)})} className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1.5 text-xs text-[#F1E5DC] hover:bg-[#330E1E]">Edit</button>
                        <button type="button" onClick={() => setDel(skill)} className={BTN_ICON} title="Delete"><Trash2 className="h-3.5 w-3.5 text-[#E89BA8]" /></button>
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
        open={Boolean(del)}
        title={`Delete "${del?.name}"?`}
        description="Choose Hide Instead to keep this technology stored privately."
        busy={busy}
        onCancel={() => setDel(null)}
        onHideInstead={async () => {
          if (!del) return; setBusy(true);
          try { await updateRecordVisibility('skills', del.id, 'hidden'); setDel(null); await onRefresh(); onSuccess('Skill hidden.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
        onConfirmDelete={async () => {
          if (!del) return; setBusy(true);
          try { await deleteSkill(del.id); setDel(null); await onRefresh(); onSuccess('Skill deleted.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
      />
    </div>
  );
}

// --- 3. Experience Manager ---
export function ExperienceManager({
  experience,
  onRefresh,
  onPreviewPdf,
  onSuccess,
  onError,
}: CommonProps & {
  experience: ExperienceItem[];
  onPreviewPdf?: (certLike: CertificateItem) => void;
}) {
  const [search, setSearch] = useState('');
  const [visFilter, setVisFilter] = useState<'all' | VisibilityStatus>('all');
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadLabel, setUploadLabel] = useState('Uploading file…');
  const [draft, setDraft] = useState<Partial<ExperienceItem> | null>(null);
  const [respText, setRespText] = useState('');
  const [techText, setTechText] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [achText, setAchText] = useState('');
  const [viewing, setViewing] = useState<ExperienceItem | null>(null);
  const [del, setDel] = useState<ExperienceItem | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () =>
      experience.filter((e) => {
        if (visFilter !== 'all' && resolveVisibility(e) !== visFilter) return false;
        const q = search.trim().toLowerCase();
        return (
          !q ||
          e.organization.toLowerCase().includes(q) ||
          e.role.toLowerCase().includes(q) ||
          (e.location || '').toLowerCase().includes(q)
        );
      }),
    [experience, search, visFilter]
  );

  const openEditor = (exp?: ExperienceItem) => {
    if (exp) {
      setDraft({...exp, visibility: resolveVisibility(exp)});
      setRespText((exp.responsibilities ?? []).join('\n'));
      setTechText((exp.technologies ?? []).join('\n'));
      setSkillsText((exp.skillsDeveloped ?? []).join('\n'));
      setAchText((exp.achievements ?? []).join('\n'));
    } else {
      setDraft({
        organization: '',
        role: '',
        employmentType: 'Internship',
        period: '',
        startDate: '',
        endDate: '',
        location: '',
        mode: '',
        status: 'Completed',
        logoUrl: '',
        logoStoragePath: '',
        documentUrl: '',
        documentStoragePath: '',
        documentFileName: '',
        documentType: '',
        order: experience.length + 1,
        published: true,
        visibility: 'published',
      });
      setRespText('');
      setTechText('');
      setSkillsText('');
      setAchText('');
    }
  };

  const handleUploadLogo = async (file: File) => {
    if (!draft) return;
    setBusy(true);
    setUploadLabel('Uploading organization logo…');
    setUploadProgress(0);
    try {
      const uploaded = await uploadExperienceLogoToStorage(
        file,
        draft.visibility === 'published',
        setUploadProgress
      );
      setDraft((prev) =>
        prev ? {...prev, logoUrl: uploaded.url, logoStoragePath: uploaded.storagePath} : prev
      );
      onSuccess('Organization logo uploaded. Click Save Experience to persist.');
    } catch (err) {
      onError(err);
    } finally {
      setUploadProgress(null);
      setBusy(false);
    }
  };

  const handleUploadDocument = async (file: File) => {
    if (!draft) return;
    setBusy(true);
    setUploadLabel('Uploading supporting document…');
    setUploadProgress(0);
    try {
      const uploaded = await uploadExperienceDocumentToStorage(
        file,
        draft.visibility === 'published',
        setUploadProgress
      );
      setDraft((prev) =>
        prev
          ? {
              ...prev,
              documentUrl: uploaded.url,
              documentStoragePath: uploaded.storagePath,
              documentFileName: uploaded.fileName,
              documentType: uploaded.documentType,
            }
          : prev
      );
      onSuccess('Supporting certificate/document uploaded. Click Save Experience to persist.');
    } catch (err) {
      onError(err);
    } finally {
      setUploadProgress(null);
      setBusy(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft?.organization?.trim() || !draft.role?.trim() || !draft.period?.trim()) return;
    setBusy(true);
    try {
      const v = draft.visibility ?? (draft.published ? 'published' : 'draft');
      await saveExperience({
        id: draft.id,
        organization: draft.organization,
        role: draft.role,
        employmentType: (draft.employmentType || 'Internship') as EmploymentType,
        period: draft.period,
        startDate: draft.startDate,
        endDate: draft.endDate,
        location: draft.location,
        mode: (draft.mode || '') as ExperienceMode,
        status: (draft.status || '') as ExperienceStatus,
        logoUrl: draft.logoUrl,
        logoStoragePath: draft.logoStoragePath,
        summary: draft.summary,
        responsibilities: splitLines(respText),
        technologies: splitLines(techText),
        skillsDeveloped: splitLines(skillsText),
        achievements: splitLines(achText),
        documentUrl: draft.documentUrl,
        documentStoragePath: draft.documentStoragePath,
        documentFileName: draft.documentFileName,
        documentType: draft.documentType || (draft.documentUrl ? 'pdf' : ''),
        order: Number(draft.order) || experience.length + 1,
        published: v === 'published',
        visibility: v,
      });
      setDraft(null);
      await onRefresh();
      onSuccess('Experience saved and synchronized.');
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
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Experience</h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">
            Manage internships, roles, and learning programs (Training) with logos, skills, technologies, and supporting certificates.
          </p>
        </div>
        <button type="button" onClick={() => openEditor()} className={BTN_PRIMARY}>
          <Plus className="h-3.5 w-3.5" /> Add Experience
        </button>
      </div>

      {draft && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-xl border border-[#B76E79]/34 bg-[#1B0710] p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={LABEL_CLS}>Organization *</label>
              <input
                required
                className={INPUT_CLS}
                value={draft.organization || ''}
                onChange={(e) => setDraft({...draft, organization: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Role / Program Title *</label>
              <input
                required
                className={INPUT_CLS}
                value={draft.role || ''}
                onChange={(e) => setDraft({...draft, role: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Category (Use Training for Learning Records)</label>
              <select
                className={INPUT_CLS}
                value={draft.employmentType || 'Internship'}
                onChange={(e) =>
                  setDraft({...draft, employmentType: e.target.value as EmploymentType})
                }
              >
                {PORTFOLIO_LIMITS.experience.employmentTypes.map((t) => (
                  <option key={t} value={t}>
                    {t === 'Training' ? 'Training (Learning & Professional Dev)' : t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Display Period *</label>
              <input
                required
                placeholder="15 June 2025 – 15 October 2025"
                className={INPUT_CLS}
                value={draft.period || ''}
                onChange={(e) => setDraft({...draft, period: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Start Date (optional)</label>
              <input
                type="date"
                className={INPUT_CLS}
                value={draft.startDate || ''}
                onChange={(e) => setDraft({...draft, startDate: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>End Date (optional)</label>
              <input
                type="date"
                className={INPUT_CLS}
                value={draft.endDate || ''}
                onChange={(e) => setDraft({...draft, endDate: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Location</label>
              <input
                placeholder="Chennai / Bengaluru / Hyderabad"
                className={INPUT_CLS}
                value={draft.location || ''}
                onChange={(e) => setDraft({...draft, location: e.target.value})}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Mode</label>
              <select
                className={INPUT_CLS}
                value={draft.mode || ''}
                onChange={(e) => setDraft({...draft, mode: e.target.value as ExperienceMode})}
              >
                <option value="">Not specified</option>
                {PORTFOLIO_LIMITS.experience.modes.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Status</label>
              <select
                className={INPUT_CLS}
                value={draft.status || ''}
                onChange={(e) => setDraft({...draft, status: e.target.value as ExperienceStatus})}
              >
                <option value="">Not specified</option>
                {PORTFOLIO_LIMITS.experience.statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Visibility</label>
              <select
                className={INPUT_CLS}
                value={draft.visibility ?? 'published'}
                onChange={(e) => {
                  const v = e.target.value as VisibilityStatus;
                  setDraft({...draft, visibility: v, published: v === 'published'});
                }}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="hidden">Hidden</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Description / Summary</label>
            <textarea
              rows={3}
              className={INPUT_CLS}
              value={draft.summary || ''}
              onChange={(e) => setDraft({...draft, summary: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Responsibilities / Focus Areas (one per line)</label>
              <textarea
                rows={3}
                className={INPUT_CLS}
                value={respText}
                onChange={(e) => setRespText(e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Verified Achievements (one per line)</label>
              <textarea
                rows={3}
                className={INPUT_CLS}
                value={achText}
                onChange={(e) => setAchText(e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Technologies Used (one per line)</label>
              <textarea
                rows={3}
                placeholder="React&#10;Node.js&#10;SQLite"
                className={INPUT_CLS}
                value={techText}
                onChange={(e) => setTechText(e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Skills Developed (one per line)</label>
              <textarea
                rows={3}
                placeholder="REST API Design&#10;Responsive UI"
                className={INPUT_CLS}
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
              />
            </div>
          </div>

          {/* Organization logo & supporting certificate/document upload */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#B76E79]/20 bg-[#14050B] p-4 md:grid-cols-2">
            <div className="space-y-2.5">
              <label className={LABEL_CLS}>Organization Logo URL (HTTPS) or Upload</label>
              <input
                type="url"
                placeholder="https://…"
                className={INPUT_CLS}
                value={draft.logoUrl || ''}
                onChange={(e) => setDraft({...draft, logoUrl: e.target.value})}
              />
              <input
                ref={logoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void handleUploadLogo(file);
                }}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => logoInputRef.current?.click()}
                className={BTN_SECONDARY}
              >
                <Upload className="h-3.5 w-3.5" /> Upload Logo (PNG/JPG/WebP)
              </button>
            </div>

            <div className="space-y-2.5">
              <label className={LABEL_CLS}>Supporting Certificate / Document (PDF or Image)</label>
              <input
                type="url"
                placeholder="https://…"
                className={INPUT_CLS}
                value={draft.documentUrl || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    documentUrl: e.target.value,
                    documentType: e.target.value ? draft.documentType || 'pdf' : '',
                  })
                }
              />
              <input
                ref={docInputRef}
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void handleUploadDocument(file);
                }}
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => docInputRef.current?.click()}
                  className={BTN_SECONDARY}
                >
                  <Upload className="h-3.5 w-3.5" /> Upload Certificate / PDF
                </button>
                {draft.documentUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        documentUrl: '',
                        documentStoragePath: '',
                        documentFileName: '',
                        documentType: '',
                      })
                    }
                    className="cursor-pointer text-[11px] text-[#E89BA8] hover:text-[#F1E5DC]"
                  >
                    Clear link
                  </button>
                )}
              </div>
            </div>
          </div>

          {uploadProgress !== null && (
            <UploadProgressBar progress={uploadProgress} label={uploadLabel} />
          )}

          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={BTN_PRIMARY}>
              Save Experience
            </button>
            <button type="button" onClick={() => setDraft(null)} className={BTN_SECONDARY}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <SearchAndFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search organizations, roles, or locations…"
        visibilityFilter={visFilter}
        onVisibilityFilterChange={setVisFilter}
      />

      {filtered.length === 0 ? (
        <SectionEmptyState
          title="No experience records match"
          description="Add an internship, work role, or learning record above."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-[#B76E79]/14">
                {filtered.map((exp, idx) => (
                  <tr key={exp.id} className="hover:bg-[#240915]">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#F1E5DC]">
                        {exp.organization}
                        <span className="ml-2 font-normal text-[#D9A0A7]">
                          {exp.employmentType === 'Training'
                            ? 'Learning Program'
                            : exp.employmentType || 'Experience'}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#B9A9AF]">
                        {exp.role} · {exp.period}
                        {exp.location ? ` · ${exp.location}` : ''}
                        {exp.mode ? ` · ${exp.mode}` : ''}
                        {exp.status ? ` · ${exp.status}` : ''}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <VisibilitySelect
                        value={resolveVisibility(exp)}
                        disabled={busy}
                        onChange={async (v) => {
                          setBusy(true);
                          try {
                            await updateRecordVisibility('experience', exp.id, v);
                            await onRefresh();
                            onSuccess(`"${exp.organization}" marked as ${v}.`);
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
                        onMoveUp={() =>
                          void swapRecordOrder('experience', exp, filtered[idx - 1])
                            .then(onRefresh)
                            .catch(onError)
                        }
                        onMoveDown={() =>
                          void swapRecordOrder('experience', exp, filtered[idx + 1])
                            .then(onRefresh)
                            .catch(onError)
                        }
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewing(exp)}
                          className={BTN_ICON}
                          title="View details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditor(exp)}
                          className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1.5 text-xs text-[#F1E5DC] hover:bg-[#330E1E]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDel(exp)}
                          className={BTN_ICON}
                          title="Delete"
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
        title={viewing?.organization || ''}
        subtitle={viewing ? `${viewing.role} · ${viewing.period}` : undefined}
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <VisibilityLabel status={resolveVisibility(viewing)} />
              {viewing.employmentType && (
                <span className="text-[#D9A0A7]">
                  {viewing.employmentType === 'Training'
                    ? 'Learning & Professional Development (Not Employment)'
                    : viewing.employmentType}
                </span>
              )}
              {viewing.location && <span className="text-[#B9A9AF]">{viewing.location}</span>}
              {viewing.mode && <span className="text-[#B9A9AF]">{viewing.mode}</span>}
              {viewing.status && <span className="text-[#E7B8A8]">{viewing.status}</span>}
            </div>
            {viewing.summary && <p className="leading-[1.65]">{viewing.summary}</p>}
            {(viewing.responsibilities?.length ?? 0) > 0 && (
              <div>
                <p className="font-medium text-[#E7B8A8]">Responsibilities</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {viewing.responsibilities?.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
            {(viewing.technologies?.length ?? 0) > 0 && (
              <p>
                <span className="font-medium text-[#E7B8A8]">Technologies:</span>{' '}
                {viewing.technologies?.join(', ')}
              </p>
            )}
            {(viewing.skillsDeveloped?.length ?? 0) > 0 && (
              <p>
                <span className="font-medium text-[#E7B8A8]">Skills Developed:</span>{' '}
                {viewing.skillsDeveloped?.join(', ')}
              </p>
            )}
            {(viewing.achievements?.length ?? 0) > 0 && (
              <div>
                <p className="font-medium text-[#E7B8A8]">Achievements</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {viewing.achievements?.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
            {viewing.documentUrl && (
              <div className="flex flex-wrap gap-3 pt-2">
                {viewing.documentType !== 'image' && onPreviewPdf && (
                  <button
                    type="button"
                    onClick={() =>
                      onPreviewPdf({
                        id: `exp-doc-${viewing.id}`,
                        title: `${viewing.organization} — Supporting Document`,
                        issuer: viewing.organization,
                        fileName: viewing.documentFileName || `${viewing.organization}.pdf`,
                        fileSizeBytes: 0,
                        pdfUrl: viewing.documentUrl,
                        order: viewing.order,
                        published: viewing.published,
                      })
                    }
                    className={BTN_SECONDARY}
                  >
                    <FileText className="h-3.5 w-3.5" /> Preview PDF
                  </button>
                )}
                <a
                  href={viewing.documentUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 text-[#E7B8A8] hover:text-[#F1E5DC]"
                >
                  Open Document <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        )}
      </DetailModal>

      <ConfirmDeleteDialog
        open={Boolean(del)}
        title={`Delete "${del?.organization}"?`}
        description="Choose Hide Instead to preserve this record privately."
        busy={busy}
        onCancel={() => setDel(null)}
        onHideInstead={async () => {
          if (!del) return;
          setBusy(true);
          try {
            await updateRecordVisibility('experience', del.id, 'hidden');
            setDel(null);
            await onRefresh();
            onSuccess('Experience hidden.');
          } catch (err) {
            onError(err);
          } finally {
            setBusy(false);
          }
        }}
        onConfirmDelete={async () => {
          if (!del) return;
          setBusy(true);
          try {
            await deleteExperience(del.id, del.logoStoragePath, del.documentStoragePath);
            setDel(null);
            await onRefresh();
            onSuccess('Experience deleted.');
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

// --- 4. Education Manager ---
export function EducationManager({
  education,
  onRefresh,
  onSuccess,
  onError,
}: CommonProps & {education: EducationItem[]}) {
  const [search, setSearch] = useState('');
  const [visFilter, setVisFilter] = useState<'all' | VisibilityStatus>('all');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Partial<EducationItem> | null>(null);
  const [coursework, setCoursework] = useState('');
  const [viewing, setViewing] = useState<EducationItem | null>(null);
  const [del, setDel] = useState<EducationItem | null>(null);

  const filtered = useMemo(
    () =>
      education.filter((e) => {
        if (visFilter !== 'all' && resolveVisibility(e) !== visFilter) return false;
        const q = search.trim().toLowerCase();
        return !q || e.degree.toLowerCase().includes(q) || e.institution.toLowerCase().includes(q);
      }),
    [education, search, visFilter]
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft?.degree?.trim() || !draft.institution?.trim() || !draft.period?.trim()) return;
    setBusy(true);
    try {
      const v = draft.visibility ?? (draft.published ? 'published' : 'draft');
      await saveEducation({
        id: draft.id,
        degree: draft.degree,
        institution: draft.institution,
        department: draft.department,
        period: draft.period,
        location: draft.location,
        summary: draft.summary,
        coursework: splitLines(coursework),
        order: Number(draft.order) || education.length + 1,
        published: v === 'published',
        visibility: v,
      });
      setDraft(null);
      await onRefresh();
      onSuccess('Education record saved.');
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
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Education</h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">Manage degrees, institutions, academic periods, affiliation notes, and coursework.</p>
        </div>
        <button type="button" onClick={() => { setDraft({degree: '', institution: '', period: '', order: education.length + 1, published: true, visibility: 'published'}); setCoursework(''); }} className={BTN_PRIMARY}>
          <Plus className="h-3.5 w-3.5" /> Add Education
        </button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-[#B76E79]/34 bg-[#1B0710] p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label className={LABEL_CLS}>Qualification / Degree *</label><input required className={INPUT_CLS} value={draft.degree || ''} onChange={(e) => setDraft({...draft, degree: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Institution *</label><input required className={INPUT_CLS} value={draft.institution || ''} onChange={(e) => setDraft({...draft, institution: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Department / Specialization</label><input className={INPUT_CLS} value={draft.department || ''} onChange={(e) => setDraft({...draft, department: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Academic Period *</label><input required placeholder="2023 – 2026" className={INPUT_CLS} value={draft.period || ''} onChange={(e) => setDraft({...draft, period: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Location</label><input className={INPUT_CLS} value={draft.location || ''} onChange={(e) => setDraft({...draft, location: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Visibility</label>
              <select className={INPUT_CLS} value={draft.visibility ?? 'published'} onChange={(e) => {
                const v = e.target.value as VisibilityStatus;
                setDraft({...draft, visibility: v, published: v === 'published'});
              }}>
                <option value="published">Published</option><option value="draft">Draft</option><option value="hidden">Hidden</option><option value="archived">Archived</option>
              </select>
            </div>
          </div>
          <div><label className={LABEL_CLS}>Summary / Affiliation / Status</label><textarea rows={2} placeholder="Status: Completed. Percentage: 65%." className={INPUT_CLS} value={draft.summary || ''} onChange={(e) => setDraft({...draft, summary: e.target.value})} /></div>
          <div><label className={LABEL_CLS}>Coursework (one per line)</label><textarea rows={2} className={INPUT_CLS} value={coursework} onChange={(e) => setCoursework(e.target.value)} /></div>
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={BTN_PRIMARY}>Save Education</button>
            <button type="button" onClick={() => setDraft(null)} className={BTN_SECONDARY}>Cancel</button>
          </div>
        </form>
      )}

      <SearchAndFilterBar search={search} onSearchChange={setSearch} placeholder="Search degrees or institutions…" visibilityFilter={visFilter} onVisibilityFilterChange={setVisFilter} />

      {filtered.length === 0 ? (
        <SectionEmptyState title="No education records match" description="Add a degree or qualification above." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-[#B76E79]/14">
                {filtered.map((edu, idx) => (
                  <tr key={edu.id} className="hover:bg-[#240915]">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#F1E5DC]">{edu.degree}</p>
                      <p className="mt-0.5 text-[11px] text-[#B9A9AF]">
                        {edu.institution}
                        {edu.location ? ` · ${edu.location}` : ''} · {edu.period}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <VisibilitySelect value={resolveVisibility(edu)} disabled={busy} onChange={async (v) => {
                        setBusy(true);
                        try { await updateRecordVisibility('education', edu.id, v); await onRefresh(); onSuccess(`"${edu.degree}" marked as ${v}.`); } catch (err) { onError(err); } finally { setBusy(false); }
                      }} />
                    </td>
                    <td className="px-3 py-3.5 text-right whitespace-nowrap">
                      <ReorderButtons index={idx} total={filtered.length} disabled={busy}
                        onMoveUp={() => void swapRecordOrder('education', edu, filtered[idx - 1]).then(onRefresh).catch(onError)}
                        onMoveDown={() => void swapRecordOrder('education', edu, filtered[idx + 1]).then(onRefresh).catch(onError)}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => setViewing(edu)} className={BTN_ICON} title="View details"><Eye className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => { setDraft({...edu, visibility: resolveVisibility(edu)}); setCoursework((edu.coursework ?? []).join('\n')); }} className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1.5 text-xs text-[#F1E5DC] hover:bg-[#330E1E]">Edit</button>
                        <button type="button" onClick={() => setDel(edu)} className={BTN_ICON} title="Delete"><Trash2 className="h-3.5 w-3.5 text-[#E89BA8]" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DetailModal open={Boolean(viewing)} title={viewing?.degree || ''} subtitle={viewing?.institution} onClose={() => setViewing(null)}>
        {viewing && (
          <div className="space-y-2.5 text-xs">
            <VisibilityLabel status={resolveVisibility(viewing)} />
            <p><strong className="text-[#E7B8A8]">Period:</strong> {viewing.period}</p>
            {viewing.location && <p><strong className="text-[#E7B8A8]">Location:</strong> {viewing.location}</p>}
            {viewing.department && <p><strong className="text-[#E7B8A8]">Department:</strong> {viewing.department}</p>}
            {viewing.summary && <p className="leading-[1.65]">{viewing.summary}</p>}
          </div>
        )}
      </DetailModal>

      <ConfirmDeleteDialog
        open={Boolean(del)}
        title={`Delete "${del?.degree}"?`}
        description="Choose Hide Instead to preserve this qualification privately."
        busy={busy}
        onCancel={() => setDel(null)}
        onHideInstead={async () => {
          if (!del) return; setBusy(true);
          try { await updateRecordVisibility('education', del.id, 'hidden'); setDel(null); await onRefresh(); onSuccess('Education record hidden.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
        onConfirmDelete={async () => {
          if (!del) return; setBusy(true);
          try { await deleteEducation(del.id); setDel(null); await onRefresh(); onSuccess('Education record deleted.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
      />
    </div>
  );
}

// --- 5. Achievements Manager (with Supporting Image/PDF Upload) ---
export function AchievementsManager({
  achievements,
  onRefresh,
  onSuccess,
  onError,
}: CommonProps & {achievements: AchievementItem[]}) {
  const [search, setSearch] = useState('');
  const [visFilter, setVisFilter] = useState<'all' | VisibilityStatus>('all');
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [draft, setDraft] = useState<Partial<AchievementItem> | null>(null);
  const [viewing, setViewing] = useState<AchievementItem | null>(null);
  const [del, setDel] = useState<AchievementItem | null>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () =>
      achievements.filter((a) => {
        if (visFilter !== 'all' && resolveVisibility(a) !== visFilter) return false;
        const q = search.trim().toLowerCase();
        return !q || a.title.toLowerCase().includes(q) || (a.organization || '').toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
      }),
    [achievements, search, visFilter]
  );

  const handleUploadMedia = async (file: File) => {
    setBusy(true);
    setUploadProgress(0);
    try {
      const v = draft?.visibility ?? 'published';
      const uploaded = await uploadAchievementAssetToStorage(file, v === 'published', setUploadProgress);
      setDraft((prev) => prev ? {...prev, mediaUrl: uploaded.url, mediaStoragePath: uploaded.storagePath, mediaType: uploaded.mediaType} : null);
      onSuccess('Supporting document uploaded. Save achievement to persist.');
    } catch (err) {
      onError(err);
    } finally {
      setUploadProgress(null);
      setBusy(false);
      if (mediaInputRef.current) mediaInputRef.current.value = '';
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft?.title?.trim()) return;
    setBusy(true);
    try {
      const v = draft.visibility ?? (draft.published ? 'published' : 'draft');
      await saveAchievement({
        id: draft.id,
        title: draft.title,
        category: (draft.category || 'Workshop') as AchievementCategory,
        organization: draft.organization,
        date: draft.date,
        description: draft.description,
        proofUrl: draft.proofUrl,
        mediaUrl: draft.mediaUrl,
        mediaStoragePath: draft.mediaStoragePath,
        mediaType: draft.mediaType,
        order: Number(draft.order) || achievements.length + 1,
        published: v === 'published',
        visibility: v,
      });
      setDraft(null);
      await onRefresh();
      onSuccess('Achievement saved.');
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
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Achievements</h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">Manage workshops, hackathons, awards, and attach supporting images or documents.</p>
        </div>
        <button type="button" onClick={() => setDraft({title: '', category: 'Workshop', organization: '', date: '', description: '', proofUrl: '', mediaUrl: '', mediaType: '', order: achievements.length + 1, published: true, visibility: 'published'})} className={BTN_PRIMARY}>
          <Plus className="h-3.5 w-3.5" /> Add Achievement
        </button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-[#B76E79]/34 bg-[#1B0710] p-6">
          <UploadProgressBar progress={uploadProgress} label="Uploading supporting asset…" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2"><label className={LABEL_CLS}>Achievement Title *</label><input required className={INPUT_CLS} value={draft.title || ''} onChange={(e) => setDraft({...draft, title: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Category</label>
              <select className={INPUT_CLS} value={draft.category || 'Workshop'} onChange={(e) => setDraft({...draft, category: e.target.value as AchievementCategory})}>
                {PORTFOLIO_LIMITS.achievement.categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div><label className={LABEL_CLS}>Date</label><input className={INPUT_CLS} value={draft.date || ''} onChange={(e) => setDraft({...draft, date: e.target.value})} /></div>
            <div className="sm:col-span-2"><label className={LABEL_CLS}>Organization</label><input className={INPUT_CLS} value={draft.organization || ''} onChange={(e) => setDraft({...draft, organization: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Visibility</label>
              <select className={INPUT_CLS} value={draft.visibility ?? 'published'} onChange={(e) => {
                const v = e.target.value as VisibilityStatus;
                setDraft({...draft, visibility: v, published: v === 'published'});
              }}>
                <option value="published">Published</option><option value="draft">Draft</option><option value="hidden">Hidden</option><option value="archived">Archived</option>
              </select>
            </div>
            <div><label className={LABEL_CLS}>Proof Link (https://...)</label><input type="url" className={INPUT_CLS} value={draft.proofUrl || ''} onChange={(e) => setDraft({...draft, proofUrl: e.target.value})} /></div>
          </div>
          <div><label className={LABEL_CLS}>Description</label><textarea rows={3} className={INPUT_CLS} value={draft.description || ''} onChange={(e) => setDraft({...draft, description: e.target.value})} /></div>
          <div>
            <label className={LABEL_CLS}>Supporting Image or PDF (optional)</label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <input type="url" className="min-w-[220px] flex-1 rounded-lg border border-[#B76E79]/28 bg-[#100B10] px-3 py-2 text-sm text-[#F1E5DC]" placeholder="https://..." value={draft.mediaUrl || ''} onChange={(e) => setDraft({...draft, mediaUrl: e.target.value})} />
              <input ref={mediaInputRef} type="file" accept="image/png,image/jpeg,image/webp,application/pdf" className="hidden" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUploadMedia(f);
              }} />
              <button type="button" disabled={busy} onClick={() => mediaInputRef.current?.click()} className={BTN_SECONDARY}>
                <Upload className="h-3.5 w-3.5" /> Upload Asset
              </button>
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={BTN_PRIMARY}>Save Achievement</button>
            <button type="button" onClick={() => setDraft(null)} className={BTN_SECONDARY}>Cancel</button>
          </div>
        </form>
      )}

      <SearchAndFilterBar search={search} onSearchChange={setSearch} placeholder="Search achievements…" visibilityFilter={visFilter} onVisibilityFilterChange={setVisFilter} />

      {filtered.length === 0 ? (
        <SectionEmptyState title="No achievements match" description="Add workshops, awards, or hackathon records above." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-[#B76E79]/14">
                {filtered.map((ach, idx) => (
                  <tr key={ach.id} className="hover:bg-[#240915]">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#F1E5DC]">{ach.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#B9A9AF]">{ach.category}{ach.organization ? ` · ${ach.organization}` : ''}{ach.date ? ` · ${ach.date}` : ''}</p>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <VisibilitySelect value={resolveVisibility(ach)} disabled={busy} onChange={async (v) => {
                        setBusy(true);
                        try { await updateRecordVisibility('achievements', ach.id, v); await onRefresh(); onSuccess(`"${ach.title}" marked as ${v}.`); } catch (err) { onError(err); } finally { setBusy(false); }
                      }} />
                    </td>
                    <td className="px-3 py-3.5 text-right whitespace-nowrap">
                      <ReorderButtons index={idx} total={filtered.length} disabled={busy}
                        onMoveUp={() => void swapRecordOrder('achievements', ach, filtered[idx - 1]).then(onRefresh).catch(onError)}
                        onMoveDown={() => void swapRecordOrder('achievements', ach, filtered[idx + 1]).then(onRefresh).catch(onError)}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => setViewing(ach)} className={BTN_ICON} title="View details"><Eye className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => setDraft({...ach, visibility: resolveVisibility(ach)})} className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1.5 text-xs text-[#F1E5DC] hover:bg-[#330E1E]">Edit</button>
                        <button type="button" onClick={() => setDel(ach)} className={BTN_ICON} title="Delete"><Trash2 className="h-3.5 w-3.5 text-[#E89BA8]" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DetailModal open={Boolean(viewing)} title={viewing?.title || ''} subtitle={viewing?.category} onClose={() => setViewing(null)}>
        {viewing && (
          <div className="space-y-3 text-xs">
            <VisibilityLabel status={resolveVisibility(viewing)} />
            {viewing.description && <p className="leading-[1.65]">{viewing.description}</p>}
            {viewing.proofUrl && <a href={viewing.proofUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-[#E7B8A8]">Proof Link <ExternalLink className="h-3 w-3" /></a>}
            {viewing.mediaUrl && <a href={viewing.mediaUrl} target="_blank" rel="noreferrer noopener" className="ml-4 inline-flex items-center gap-1 text-[#E7B8A8]">Supporting File <ExternalLink className="h-3 w-3" /></a>}
          </div>
        )}
      </DetailModal>

      <ConfirmDeleteDialog
        open={Boolean(del)}
        title={`Delete "${del?.title}"?`}
        description="Choose Hide Instead to preserve this record privately."
        busy={busy}
        onCancel={() => setDel(null)}
        onHideInstead={async () => {
          if (!del) return; setBusy(true);
          try { await updateRecordVisibility('achievements', del.id, 'hidden'); setDel(null); await onRefresh(); onSuccess('Achievement hidden.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
        onConfirmDelete={async () => {
          if (!del) return; setBusy(true);
          try { await deleteAchievement(del.id, del.mediaStoragePath); setDel(null); await onRefresh(); onSuccess('Achievement deleted.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
      />
    </div>
  );
}

// --- 6. Recommendations Manager ---
export function RecommendationsManager({
  recommendations,
  onRefresh,
  onSuccess,
  onError,
}: CommonProps & {recommendations: RecommendationItem[]}) {
  const [search, setSearch] = useState('');
  const [visFilter, setVisFilter] = useState<'all' | VisibilityStatus>('all');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Partial<RecommendationItem> | null>(null);
  const [del, setDel] = useState<RecommendationItem | null>(null);

  const filtered = useMemo(
    () =>
      recommendations.filter((r) => {
        if (visFilter !== 'all' && resolveVisibility(r) !== visFilter) return false;
        const q = search.trim().toLowerCase();
        return !q || r.authorName.toLowerCase().includes(q) || r.quote.toLowerCase().includes(q);
      }),
    [recommendations, search, visFilter]
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft?.authorName?.trim() || !draft.quote?.trim()) return;
    setBusy(true);
    try {
      const v = draft.visibility ?? (draft.published ? 'published' : 'draft');
      await saveRecommendation({
        id: draft.id,
        authorName: draft.authorName,
        authorRole: draft.authorRole,
        organization: draft.organization,
        relationship: draft.relationship,
        quote: draft.quote,
        date: draft.date,
        order: Number(draft.order) || recommendations.length + 1,
        published: v === 'published',
        visibility: v,
      });
      setDraft(null);
      await onRefresh();
      onSuccess('Recommendation saved.');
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
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Recommendations</h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">Hidden on the public site automatically until real, attributable records are published.</p>
        </div>
        <button type="button" onClick={() => setDraft({authorName: '', quote: '', order: recommendations.length + 1, published: false, visibility: 'draft'})} className={BTN_PRIMARY}>
          <Plus className="h-3.5 w-3.5" /> Add Recommendation
        </button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-[#B76E79]/34 bg-[#1B0710] p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label className={LABEL_CLS}>Author Name *</label><input required className={INPUT_CLS} value={draft.authorName || ''} onChange={(e) => setDraft({...draft, authorName: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Role / Title</label><input className={INPUT_CLS} value={draft.authorRole || ''} onChange={(e) => setDraft({...draft, authorRole: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Organization</label><input className={INPUT_CLS} value={draft.organization || ''} onChange={(e) => setDraft({...draft, organization: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Relationship</label><input className={INPUT_CLS} value={draft.relationship || ''} onChange={(e) => setDraft({...draft, relationship: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Date</label><input className={INPUT_CLS} value={draft.date || ''} onChange={(e) => setDraft({...draft, date: e.target.value})} /></div>
            <div><label className={LABEL_CLS}>Visibility</label>
              <select className={INPUT_CLS} value={draft.visibility ?? 'draft'} onChange={(e) => {
                const v = e.target.value as VisibilityStatus;
                setDraft({...draft, visibility: v, published: v === 'published'});
              }}>
                <option value="published">Published</option><option value="draft">Draft</option><option value="hidden">Hidden</option><option value="archived">Archived</option>
              </select>
            </div>
          </div>
          <div><label className={LABEL_CLS}>Quote *</label><textarea required rows={3} className={INPUT_CLS} value={draft.quote || ''} onChange={(e) => setDraft({...draft, quote: e.target.value})} /></div>
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={BTN_PRIMARY}>Save Recommendation</button>
            <button type="button" onClick={() => setDraft(null)} className={BTN_SECONDARY}>Cancel</button>
          </div>
        </form>
      )}

      <SearchAndFilterBar search={search} onSearchChange={setSearch} placeholder="Search recommendations…" visibilityFilter={visFilter} onVisibilityFilterChange={setVisFilter} />

      {filtered.length === 0 ? (
        <SectionEmptyState title="No recommendations added yet" description="Only add genuine, attributable testimonials. The public section stays hidden while empty." />
      ) : (
        <div className="divide-y divide-[#B76E79]/14 rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
          {filtered.map((rec, idx) => (
            <div key={rec.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0 max-w-2xl">
                <p className="text-sm font-medium text-[#F1E5DC]">{rec.authorName} <span className="text-xs font-normal text-[#B9A9AF]">{rec.authorRole ? `· ${rec.authorRole}` : ''}</span></p>
                <p className="mt-1 line-clamp-2 text-xs text-[#D9CAD0]">{rec.quote}</p>
              </div>
              <div className="flex items-center gap-2">
                <VisibilitySelect value={resolveVisibility(rec)} disabled={busy} onChange={async (v) => {
                  setBusy(true);
                  try { await updateRecordVisibility('recommendations', rec.id, v); await onRefresh(); onSuccess('Recommendation visibility updated.'); } catch (err) { onError(err); } finally { setBusy(false); }
                }} />
                <ReorderButtons index={idx} total={filtered.length} disabled={busy}
                  onMoveUp={() => void swapRecordOrder('recommendations', rec, filtered[idx - 1]).then(onRefresh).catch(onError)}
                  onMoveDown={() => void swapRecordOrder('recommendations', rec, filtered[idx + 1]).then(onRefresh).catch(onError)}
                />
                <button type="button" onClick={() => setDraft({...rec, visibility: resolveVisibility(rec)})} className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1.5 text-xs text-[#F1E5DC] hover:bg-[#330E1E]">Edit</button>
                <button type="button" onClick={() => setDel(rec)} className={BTN_ICON} title="Delete"><Trash2 className="h-3.5 w-3.5 text-[#E89BA8]" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(del)}
        title={`Delete recommendation from "${del?.authorName}"?`}
        description="Choose Hide Instead to remove from the public website without deleting."
        busy={busy}
        onCancel={() => setDel(null)}
        onHideInstead={async () => {
          if (!del) return; setBusy(true);
          try { await updateRecordVisibility('recommendations', del.id, 'hidden'); setDel(null); await onRefresh(); onSuccess('Recommendation hidden.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
        onConfirmDelete={async () => {
          if (!del) return; setBusy(true);
          try { await deleteRecommendation(del.id); setDel(null); await onRefresh(); onSuccess('Recommendation deleted.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
      />
    </div>
  );
}

// --- 7. Social Links Manager ---
export function SocialLinksManager({
  links,
  onRefresh,
  onSuccess,
  onError,
}: CommonProps & {links: SocialLink[]}) {
  const [search, setSearch] = useState('');
  const [visFilter, setVisFilter] = useState<'all' | VisibilityStatus>('all');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Partial<SocialLink> | null>(null);
  const [del, setDel] = useState<SocialLink | null>(null);

  const filtered = useMemo(
    () =>
      links.filter((l) => {
        if (visFilter !== 'all' && resolveVisibility(l) !== visFilter) return false;
        const q = search.trim().toLowerCase();
        return !q || l.label.toLowerCase().includes(q) || l.url.toLowerCase().includes(q);
      }),
    [links, search, visFilter]
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft?.label?.trim() || !PORTFOLIO_LIMITS.httpsUrlPattern.test((draft.url || '').trim())) {
      onError(new Error('Label and a valid https:// URL are required.'));
      return;
    }
    setBusy(true);
    try {
      const v = draft.visibility ?? (draft.published ? 'published' : 'draft');
      await saveSocialLink({
        id: draft.id,
        label: draft.label,
        url: draft.url || '',
        handle: draft.handle || '',
        order: Number(draft.order) || links.length + 1,
        published: v === 'published',
        visibility: v,
      });
      setDraft(null);
      await onRefresh();
      onSuccess('Social link saved.');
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
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Social Links</h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">Manage GitHub, LinkedIn, and other external profile links shown in Contact &amp; Footer.</p>
        </div>
        <button type="button" onClick={() => setDraft({label: '', url: '', handle: '', order: links.length + 1, published: true, visibility: 'published'})} className={BTN_PRIMARY}>
          <Plus className="h-3.5 w-3.5" /> Add Social Link
        </button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-[#B76E79]/34 bg-[#1B0710] p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div><label className={LABEL_CLS}>Platform Label *</label><input required className={INPUT_CLS} value={draft.label || ''} onChange={(e) => setDraft({...draft, label: e.target.value})} placeholder="GitHub" /></div>
            <div className="lg:col-span-2"><label className={LABEL_CLS}>Profile URL (https://...) *</label><input required type="url" className={INPUT_CLS} value={draft.url || ''} onChange={(e) => setDraft({...draft, url: e.target.value})} placeholder="https://github.com/..." /></div>
            <div><label className={LABEL_CLS}>Display Handle</label><input className={INPUT_CLS} value={draft.handle || ''} onChange={(e) => setDraft({...draft, handle: e.target.value})} placeholder="github.com/Devanath36" /></div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <VisibilitySelect value={draft.visibility ?? 'published'} onChange={(v) => setDraft({...draft, visibility: v, published: v === 'published'})} />
            <button type="submit" disabled={busy} className={BTN_PRIMARY}>Save Link</button>
            <button type="button" onClick={() => setDraft(null)} className={BTN_SECONDARY}>Cancel</button>
          </div>
        </form>
      )}

      <SearchAndFilterBar search={search} onSearchChange={setSearch} placeholder="Search social links…" visibilityFilter={visFilter} onVisibilityFilterChange={setVisFilter} />

      <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <tbody className="divide-y divide-[#B76E79]/14">
              {filtered.map((link, idx) => (
                <tr key={link.id} className="hover:bg-[#240915]">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[#F1E5DC]">{link.label}</p>
                    <p className="mt-0.5 text-[11px] text-[#B9A9AF]">{link.url}</p>
                  </td>
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <VisibilitySelect value={resolveVisibility(link)} disabled={busy} onChange={async (v) => {
                      setBusy(true);
                      try { await updateRecordVisibility('socialLinks', link.id, v); await onRefresh(); onSuccess(`"${link.label}" marked as ${v}.`); } catch (err) { onError(err); } finally { setBusy(false); }
                    }} />
                  </td>
                  <td className="px-3 py-3.5 text-right whitespace-nowrap">
                    <ReorderButtons index={idx} total={filtered.length} disabled={busy}
                      onMoveUp={() => void swapRecordOrder('socialLinks', link, filtered[idx - 1]).then(onRefresh).catch(onError)}
                      onMoveDown={() => void swapRecordOrder('socialLinks', link, filtered[idx + 1]).then(onRefresh).catch(onError)}
                    />
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex gap-1.5">
                      <button type="button" onClick={() => setDraft({...link, visibility: resolveVisibility(link)})} className="cursor-pointer rounded-lg border border-[#B76E79]/30 px-2.5 py-1.5 text-xs text-[#F1E5DC] hover:bg-[#330E1E]">Edit</button>
                      <button type="button" onClick={() => setDel(link)} className={BTN_ICON} title="Delete"><Trash2 className="h-3.5 w-3.5 text-[#E89BA8]" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDeleteDialog
        open={Boolean(del)}
        title={`Delete "${del?.label}"?`}
        description="Choose Hide Instead to keep this link stored privately."
        busy={busy}
        onCancel={() => setDel(null)}
        onHideInstead={async () => {
          if (!del) return; setBusy(true);
          try { await updateRecordVisibility('socialLinks', del.id, 'hidden'); setDel(null); await onRefresh(); onSuccess('Social link hidden.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
        onConfirmDelete={async () => {
          if (!del) return; setBusy(true);
          try { await deleteSocialLink(del.id); setDel(null); await onRefresh(); onSuccess('Social link deleted.'); } catch (err) { onError(err); } finally { setBusy(false); }
        }}
      />
    </div>
  );
}
