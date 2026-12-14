/** Shared frame for each part of the results page. `id` is the nav anchor. */
export default function SectionShell({ id, icon: Icon, title, subtitle, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-32">
      <div className="flex items-start gap-3.5">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 id={`${id}-title`} className="font-display text-2xl font-bold text-ink">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-ink-2">{subtitle}</p>}
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function NoData({ children }) {
  return (
    <p className="rounded-xl border border-dashed border-line bg-surface px-5 py-6 text-ink-2">
      {children}
    </p>
  );
}
