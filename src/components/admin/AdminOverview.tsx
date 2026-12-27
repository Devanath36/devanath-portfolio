import {ArrowRight, Database, FileText, FolderKanban, Layers, Plus} from 'lucide-react';
import {
  resolveVisibility,
  type PortfolioSnapshot,
  type VisibilityStatus,
} from '../../types/portfolio';
import {BTN_PRIMARY, BTN_SECONDARY} from './adminUi';

interface AdminOverviewProps {
  data: PortfolioSnapshot;
  busy: boolean;
  onNavigate: (section: string) => void;
  onImportInventory: () => void;
}

function tallyVisibility(items: {published?: boolean; visibility?: VisibilityStatus}[]) {
  const counts = {published: 0, draft: 0, hidden: 0, archived: 0};
  for (const item of items) {
    counts[resolveVisibility(item)] += 1;
  }
  return counts;
}

export function AdminOverview({
  data,
  busy,
  onNavigate,
  onImportInventory,
}: AdminOverviewProps) {
  const isEmptyFirestore =
    !data.profile && data.projects.length === 0 && data.skills.length === 0;

  const collections: {
    id: string;
    label: string;
    items: {published?: boolean; visibility?: VisibilityStatus}[];
  }[] = [
    {id: 'whatIDo', label: 'What I Do', items: data.whatIDo},
    {id: 'skills', label: 'Skills & Technologies', items: data.skills},
    {id: 'projects', label: 'Projects', items: data.projects},
    {id: 'experience', label: 'Experience', items: data.experience},
    {id: 'education', label: 'Education', items: data.education},
    {id: 'certificates', label: 'Certificates', items: data.certificates},
    {id: 'research', label: 'Research & Publications', items: data.researchPapers},
    {id: 'achievements', label: 'Achievements', items: data.achievements},
    {id: 'recommendations', label: 'Recommendations', items: data.recommendations},
    {id: 'resume', label: 'Resume Versions', items: data.resumes},
    {id: 'social', label: 'Social Links', items: data.socialLinks},
  ];

  const allRecords = collections.flatMap((c) => c.items);
  const totals = tallyVisibility(allRecords);
  const activeResume = data.resumes.find((r) => r.isActive);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-sm text-[#B9A9AF]">
            Central management summary across your connected Firestore portfolio collections.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className={BTN_PRIMARY}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Manage Projects
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onImportInventory}
            className={BTN_SECONDARY}
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            Import Verified Inventory
          </button>
        </div>
      </div>

      {isEmptyFirestore && (
        <div className="rounded-xl border border-[#B76E79]/38 bg-[#220914] p-6">
          <p className="font-editorial text-lg font-semibold text-[#F1E5DC]">
            Database is ready for initial sync
          </p>
          <p className="mt-1.5 max-w-2xl text-xs leading-[1.65] text-[#B9A9AF]">
            Your Firestore collections currently have no seeded records. Click{' '}
            <strong className="text-[#F1E5DC]">Import Verified Inventory</strong> to safely populate
            your verified profile, skills, projects (including drafts), education, experience, and
            workshop records without overwriting any existing documents.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={onImportInventory}
            className={`mt-4 ${BTN_PRIMARY}`}
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            Import Verified Inventory Now
          </button>
        </div>
      )}

      {/* Flat tabular KPI summary */}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#B76E79]/18 lg:grid-cols-4">
        <div className="bg-[#19060E] p-5">
          <p className="text-xs text-[#B9A9AF]">Total Records</p>
          <p className="mt-1.5 font-mono text-3xl font-semibold tabular-nums text-[#F1E5DC]">
            {allRecords.length}
          </p>
        </div>
        <div className="bg-[#19060E] p-5">
          <p className="text-xs text-[#B9A9AF]">Published Publicly</p>
          <p className="mt-1.5 font-mono text-3xl font-semibold tabular-nums text-[#8FD1AE]">
            {totals.published}
          </p>
        </div>
        <div className="bg-[#19060E] p-5">
          <p className="text-xs text-[#B9A9AF]">Drafts</p>
          <p className="mt-1.5 font-mono text-3xl font-semibold tabular-nums text-[#E7B8A8]">
            {totals.draft}
          </p>
        </div>
        <div className="bg-[#19060E] p-5">
          <p className="text-xs text-[#B9A9AF]">Hidden &amp; Archived</p>
          <p className="mt-1.5 font-mono text-3xl font-semibold tabular-nums text-[#D9A0A7]">
            {totals.hidden + totals.archived}
          </p>
        </div>
      </div>

      {/* Quick status highlights */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="group flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-5 text-left hover:border-[#E7B8A8]/50 transition-colors"
        >
          <div>
            <FolderKanban className="h-4 w-4 text-[#E7B8A8]" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-[#F1E5DC]">Projects</p>
            <p className="mt-1 font-mono text-xs tabular-nums text-[#B9A9AF]">
              {data.projects.length} total · {data.projects.filter((p) => p.featured).length} featured
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#9E8A92] group-hover:text-[#E7B8A8] transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('certificates')}
          className="group flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-5 text-left hover:border-[#E7B8A8]/50 transition-colors"
        >
          <div>
            <FileText className="h-4 w-4 text-[#E7B8A8]" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-[#F1E5DC]">Certificates &amp; Research</p>
            <p className="mt-1 font-mono text-xs tabular-nums text-[#B9A9AF]">
              {data.certificates.length} certs · {data.researchPapers.length} papers
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#9E8A92] group-hover:text-[#E7B8A8] transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('resume')}
          className="group flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-5 text-left hover:border-[#E7B8A8]/50 transition-colors"
        >
          <div>
            <Layers className="h-4 w-4 text-[#E7B8A8]" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-[#F1E5DC]">Active Resume</p>
            <p className="mt-1 truncate text-xs text-[#B9A9AF]">
              {activeResume
                ? activeResume.label
                : data.profile?.resumeUrl
                  ? 'Linked PDF URL'
                  : 'No PDF uploaded yet'}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#9E8A92] group-hover:text-[#E7B8A8] transition-colors" />
        </button>
      </div>

      {/* Section inventory table */}
      <div className="overflow-hidden rounded-xl border border-[#B76E79]/24 bg-[#19060E]">
        <div className="border-b border-[#B76E79]/20 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[#F1E5DC]">Collection Inventory</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#B76E79]/16 text-[#B9A9AF]">
                <th className="px-5 py-3 font-medium">Collection</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 text-right font-medium">Published</th>
                <th className="px-4 py-3 text-right font-medium">Draft</th>
                <th className="px-4 py-3 text-right font-medium">Hidden</th>
                <th className="px-4 py-3 text-right font-medium">Archived</th>
                <th className="px-5 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B76E79]/12">
              {collections.map((col) => {
                const c = tallyVisibility(col.items);
                return (
                  <tr key={col.id} className="hover:bg-[#240915] transition-colors">
                    <td className="px-5 py-3 font-medium text-[#F1E5DC]">{col.label}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#F1E5DC]">
                      {col.items.length}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#8FD1AE]">
                      {c.published}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#E7B8A8]">
                      {c.draft}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#B9A9AF]">
                      {c.hidden}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#9F8B93]">
                      {c.archived}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onNavigate(col.id)}
                        className="cursor-pointer text-xs font-medium text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors whitespace-nowrap"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
