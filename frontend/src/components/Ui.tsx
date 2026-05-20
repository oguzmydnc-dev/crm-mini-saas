import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  actionHref,
  actionLabel,
}: {
  title: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="text-2xl font-semibold tracking-normal">{title}</h1>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="focus-ring inline-flex items-center justify-center rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-sm hover:bg-[var(--accent-strong)]"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function LoadingState() {
  return <div className="card-surface rounded-lg p-5 text-sm text-[var(--muted)]">Yükleniyor...</div>;
}

export function EmptyState({ title }: { title: string }) {
  return <div className="rounded-lg border border-dashed border-[var(--line-strong)] bg-[var(--panel)] p-6 text-sm text-[var(--muted)]">{title}</div>;
}

export function ErrorBanner({ message }: { message?: string | null }) {
  if (!message) {
    return null;
  }
  return <div className="rounded-lg border border-[#f5c2c7] bg-[var(--danger-soft)] p-3 text-sm font-medium text-[var(--danger)]">{message}</div>;
}

export function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="text-sm font-semibold text-[var(--accent-strong)]" onClick={onClick}>
      Tekrar dene
    </button>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      <span>{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "focus-ring min-h-11 rounded-md border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--foreground)] outline-none shadow-sm placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

export const textareaClass =
  "focus-ring min-h-24 rounded-md border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--foreground)] outline-none shadow-sm placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

export const secondaryButtonClass =
  "focus-ring inline-flex items-center justify-center gap-2 rounded-md border border-[var(--line)] bg-[var(--panel-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] shadow-sm hover:bg-[var(--hover)]";

export const primaryButtonClass =
  "focus-ring inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-sm hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-60";
