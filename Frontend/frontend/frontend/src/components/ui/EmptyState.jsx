export default function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      {Icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Icon size={26} aria-hidden="true" />
        </div>
      )}
      <h2 className="mt-6 font-display text-2xl font-bold text-ink">{title}</h2>
      {children && <p className="mt-2 text-ink-2">{children}</p>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}
