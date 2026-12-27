import {
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FileEdit,
  Search,
  X,
} from 'lucide-react';
import type {ReactNode} from 'react';
import type {VisibilityStatus} from '../../types/portfolio';

export const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#B76E79]/28 bg-[#100B10] px-3 py-2 text-sm text-[#F1E5DC] placeholder:text-[#8E7A82] focus:border-[#E7B8A8] focus:outline-none transition-colors';

export const LABEL_CLS = 'block text-xs font-medium text-[#E7B8A8]';

export const BTN_PRIMARY =
  'inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-4 py-2 text-xs font-semibold text-[#1A060F] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 transition-all whitespace-nowrap shrink-0';

export const BTN_SECONDARY =
  'inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#B76E79]/34 px-3.5 py-2 text-xs font-medium text-[#F1E5DC] hover:bg-[#330E1E] hover:border-[#E7B8A8]/55 disabled:cursor-not-allowed disabled:opacity-45 transition-colors whitespace-nowrap shrink-0';

export const BTN_ICON =
  'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#B76E79]/26 text-[#D9A0A7] hover:bg-[#330E1E] hover:text-[#F1E5DC] hover:border-[#E7B8A8]/50 disabled:cursor-not-allowed disabled:opacity-35 transition-colors shrink-0';

export const BTN_DANGER =
  'inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#9B4154]/65 bg-[#3B101E] px-4 py-2 text-xs font-semibold text-[#F8D4DA] hover:bg-[#4F1527] disabled:cursor-not-allowed disabled:opacity-50 transition-colors whitespace-nowrap shrink-0';

export function splitLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function readableAdminError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (
    message.includes('storage/unknown') ||
    message.includes('storage/bucket-not-found') ||
    message.includes('retry-limit-exceeded')
  ) {
    return 'Firebase Storage bucket is not enabled yet. Enable Storage in Firebase Console before uploading files, or paste a verified HTTPS URL.';
  }
  if (message.includes('permission-denied')) {
    return 'Permission denied by Firestore security rules. Confirm you are signed in with the verified administrator account.';
  }
  try {
    const parsed = JSON.parse(message) as {error?: string};
    if (parsed.error) return parsed.error;
  } catch {
    // Plain message
  }
  return message;
}

const VISIBILITY_META: Record<
  VisibilityStatus,
  {label: string; textCls: string; icon: typeof Eye}
> = {
  published: {label: 'Published', textCls: 'text-[#8FD1AE]', icon: Eye},
  draft: {label: 'Draft', textCls: 'text-[#E7B8A8]', icon: FileEdit},
  hidden: {label: 'Hidden', textCls: 'text-[#B9A9AF]', icon: EyeOff},
  archived: {label: 'Archived', textCls: 'text-[#9F8B93]', icon: Archive},
};

export function VisibilityLabel({status}: {status: VisibilityStatus}) {
  const meta = VISIBILITY_META[status];
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${meta.textCls}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function VisibilitySelect({
  value,
  onChange,
  disabled,
  ariaLabel = 'Record visibility',
}: {
  value: VisibilityStatus;
  onChange: (next: VisibilityStatus) => void;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <select
      aria-label={ariaLabel}
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(e.target.value as VisibilityStatus)}
      className="h-8 rounded-lg border border-[#B76E79]/30 bg-[#100B10] px-2.5 text-xs text-[#F1E5DC] focus:border-[#E7B8A8] focus:outline-none disabled:opacity-50"
    >
      <option value="published">Published</option>
      <option value="draft">Draft</option>
      <option value="hidden">Hidden</option>
      <option value="archived">Archived</option>
    </select>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  disabled,
  ariaLabel,
  onLabel = 'Visible',
  offLabel = 'Hidden',
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  ariaLabel: string;
  onLabel?: string;
  offLabel?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className="relative z-10 inline-flex cursor-pointer items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7B8A8] disabled:cursor-not-allowed disabled:opacity-50 shrink-0"
    >
      <span
        className={`text-[11px] font-medium tracking-[0.04em] transition-colors ${
          checked ? 'text-[#8FD1AE]' : 'text-[#B9A9AF]'
        }`}
      >
        {checked ? onLabel : offLabel}
      </span>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors duration-200 ${
          checked
            ? 'border-[#E7B8A8]/70 bg-gradient-to-r from-[#8E3552] to-[#B76E79]'
            : 'border-[#B76E79]/30 bg-[#1B0710]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full shadow-md transition-transform duration-200 ${
            checked
              ? 'translate-x-[22px] bg-[#F1E5DC]'
              : 'translate-x-[3px] bg-[#B9A9AF]'
          }`}
        />
      </span>
    </button>
  );
}

export function SearchAndFilterBar({
  search,
  onSearchChange,
  placeholder,
  visibilityFilter,
  onVisibilityFilterChange,
  extra,
}: {
  search: string;
  onSearchChange: (val: string) => void;
  placeholder: string;
  visibilityFilter: 'all' | VisibilityStatus;
  onVisibilityFilterChange: (val: 'all' | VisibilityStatus) => void;
  extra?: ReactNode;
}) {
  const filters: {id: 'all' | VisibilityStatus; label: string}[] = [
    {id: 'all', label: 'All'},
    {id: 'published', label: 'Published'},
    {id: 'draft', label: 'Draft'},
    {id: 'hidden', label: 'Hidden'},
    {id: 'archived', label: 'Archived'},
  ];

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative flex-1 max-w-sm">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9E8A92]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full rounded-lg border border-[#B76E79]/28 bg-[#100B10] py-2 pl-9 pr-3 text-xs text-[#F1E5DC] placeholder:text-[#8E7A82] focus:border-[#E7B8A8] focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Filter by visibility"
          className="flex items-center gap-0.5 rounded-lg border border-[#B76E79]/22 bg-[#16060D] p-0.5"
        >
          {filters.map((f) => {
            const active = visibilityFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onVisibilityFilterChange(f.id)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#390D20] text-[#F1E5DC]'
                    : 'text-[#B9A9AF] hover:text-[#F1E5DC]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        {extra}
      </div>
    </div>
  );
}

export function ReorderButtons({
  index,
  total,
  disabled,
  onMoveUp,
  onMoveDown,
}: {
  index: number;
  total: number;
  disabled?: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        disabled={disabled || index <= 0}
        onClick={onMoveUp}
        aria-label="Move item up"
        title="Move up"
        className={BTN_ICON}
      >
        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        disabled={disabled || index >= total - 1}
        onClick={onMoveDown}
        aria-label="Move item down"
        title="Move down"
        className={BTN_ICON}
      >
        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function UploadProgressBar({
  progress,
  label,
}: {
  progress: number | null;
  label?: string;
}) {
  if (progress === null) return null;
  return (
    <div className="space-y-1.5 rounded-lg border border-[#B76E79]/25 bg-[#16060D] px-3 py-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#E7B8A8]">{label || 'Uploading file…'}</span>
        <span className="font-mono tabular-nums text-[#F1E5DC]">{progress}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#330E1E]">
        <div
          className="h-full bg-gradient-to-r from-[#D9A0A7] to-[#E7B8A8] transition-all duration-150"
          style={{width: `${Math.min(100, Math.max(0, progress))}%`}}
        />
      </div>
    </div>
  );
}

export function ConfirmDeleteDialog({
  open,
  title,
  description,
  busy,
  onCancel,
  onConfirmDelete,
  onHideInstead,
}: {
  open: boolean;
  title: string;
  description: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirmDelete: () => void;
  onHideInstead?: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#B76E79]/34 bg-[#1D0711] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#E89BA8]" aria-hidden="true" />
          <div className="min-w-0">
            <h3
              id="confirm-delete-title"
              className="font-editorial text-xl font-semibold text-[#F1E5DC]"
            >
              {title}
            </h3>
            <p className="mt-2 text-xs leading-[1.65] text-[#B9A9AF]">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button type="button" disabled={busy} onClick={onCancel} className={BTN_SECONDARY}>
            Cancel
          </button>
          {onHideInstead && (
            <button type="button" disabled={busy} onClick={onHideInstead} className={BTN_SECONDARY}>
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              Hide Instead
            </button>
          )}
          <button type="button" disabled={busy} onClick={onConfirmDelete} className={BTN_DANGER}>
            {busy ? 'Deleting…' : 'Delete Permanently'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DetailModal({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#B76E79]/34 bg-[#1D0711] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#B76E79]/22 px-6 py-4 shrink-0">
          <div className="min-w-0">
            <h3
              id="detail-modal-title"
              className="font-editorial text-xl font-semibold text-[#F1E5DC]"
            >
              {title}
            </h3>
            {subtitle && <p className="mt-0.5 text-xs text-[#D9A0A7]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className={BTN_ICON}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-sm text-[#D9CAD0]">
          {children}
        </div>
      </div>
    </div>
  );
}

export function SectionEmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#B76E79]/30 bg-[#16060D] px-6 py-10 text-center">
      <p className="font-editorial text-lg font-semibold text-[#F1E5DC]">{title}</p>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-[1.65] text-[#B9A9AF]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className={`mt-5 ${BTN_PRIMARY}`}>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
