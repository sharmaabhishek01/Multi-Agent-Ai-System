import { TRIP_STYLES } from "@/config/agents";

const inputClass =
  "h-11 w-full rounded-lg border border-line bg-bg px-3 text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-brand/30";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}

export default function TripDetails({ id, details, onChange, disabled }) {
  const set = (key) => (e) => onChange({ ...details, [key]: e.target.value });

  const toggleStyle = (style) => {
    const has = details.styles.includes(style);
    onChange({
      ...details,
      styles: has ? details.styles.filter((s) => s !== style) : [...details.styles, style],
    });
  };

  return (
    <fieldset id={id} disabled={disabled} className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
      <legend className="sr-only">Trip details</legend>

      <Field label="Leaving from">
        <input className={inputClass} value={details.from} onChange={set("from")} placeholder="City or airport" />
      </Field>
      <Field label="Going to">
        <input className={inputClass} value={details.to} onChange={set("to")} placeholder="City, region or country" />
      </Field>
      <Field label="Departure date">
        <input type="date" className={inputClass} value={details.start} onChange={set("start")} />
      </Field>
      <Field label="Return date">
        <input type="date" className={inputClass} value={details.end} min={details.start || undefined} onChange={set("end")} />
      </Field>
      <Field label="Travelers">
        <input type="number" min="1" max="20" inputMode="numeric" className={inputClass} value={details.travelers} onChange={set("travelers")} placeholder="2" />
      </Field>
      <Field label="Budget">
        <input className={inputClass} value={details.budget} onChange={set("budget")} placeholder="For example $2,000 total" />
      </Field>

      <div className="sm:col-span-2">
        <span className="mb-2 block text-sm font-semibold text-ink">Trip style</span>
        <div className="flex flex-wrap gap-2">
          {TRIP_STYLES.map((style) => {
            const on = details.styles.includes(style);
            return (
              <button
                key={style}
                type="button"
                aria-pressed={on}
                onClick={() => toggleStyle(style)}
                className={`h-9 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                  on
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-line bg-surface text-ink-2 hover:border-ink-3"
                }`}
              >
                {style}
              </button>
            );
          })}
        </div>
      </div>
    </fieldset>
  );
}
