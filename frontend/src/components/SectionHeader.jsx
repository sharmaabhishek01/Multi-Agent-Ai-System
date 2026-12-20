const ACCENTS = {
  green: "bg-green-100 text-green-700",
  blue: "bg-blue-100 text-blue-700",
  amber: "bg-amber-100 text-amber-700",
  purple: "bg-purple-100 text-purple-700",
};

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  badge,
  accent = "green",
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`shrink-0 rounded-xl p-3 ${ACCENTS[accent] ?? ACCENTS.green}`}
        >
          <Icon size={22} />
        </div>

        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
          )}
        </div>
      </div>

      {badge && (
        <span className="rounded-full border border-green-100 bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
          {badge}
        </span>
      )}
    </div>
  );
}

export default SectionHeader;
