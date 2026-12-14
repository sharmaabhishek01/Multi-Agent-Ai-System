import { Check } from "lucide-react";

/**
 * The signature element: a vertical transit line with a stop per agent.
 *
 * Used three ways:
 *  - variant="process": explains the team on the home page, and shows live
 *    (estimated) progress while a plan is being built.
 *  - variant="nav": compact section navigation on the results page.
 *
 * getState(item, index) -> "pending" | "active" | "done"
 */
export default function RouteLine({
  items,
  getState,
  variant = "process",
  onSelect,
  animateIn = false,
  label,
}) {
  const nav = variant === "nav";

  return (
    <ol aria-label={label}>
      {items.map((item, i) => {
        const state = getState(item, i);
        const last = i === items.length - 1;
        const Icon = item.icon;
        const Wrapper = onSelect ? "button" : "div";

        const circle = {
          done: "bg-brand text-on-brand",
          active: "bg-sun text-on-sun",
          pending: "bg-surface text-ink-3 border border-line",
        }[state];

        const size = nav ? "h-7 w-7" : "h-9 w-9";
        const lineLeft = nav ? "left-[13px] top-7" : "left-[17px] top-9";

        return (
          <li
            key={item.id}
            className={`relative ${nav ? "pb-4 last:pb-0" : "pb-8 last:pb-0"} ${
              animateIn ? "route-stop-enter" : ""
            }`}
            style={animateIn ? { animationDelay: `${i * 120}ms` } : undefined}
          >
            {!last && (
              <span
                aria-hidden="true"
                className={`absolute ${lineLeft} bottom-0 w-0.5 ${
                  state === "done" ? "bg-brand" : "bg-line"
                }`}
              />
            )}

            <Wrapper
              {...(onSelect
                ? {
                    type: "button",
                    onClick: () => onSelect(item.id),
                    "aria-current": state === "active" ? "location" : undefined,
                  }
                : {})}
              className={`relative flex w-full items-start gap-3.5 text-left ${
                onSelect ? "rounded-lg" : ""
              }`}
            >
              <span
                className={`flex ${size} shrink-0 items-center justify-center rounded-full ${circle} ${
                  state === "active" && !nav ? "route-pulse" : ""
                }`}
              >
                {state === "done" ? (
                  <Check size={nav ? 14 : 18} strokeWidth={3} aria-hidden="true" />
                ) : (
                  <Icon size={nav ? 14 : 18} aria-hidden="true" />
                )}
              </span>

              <span className={`min-w-0 ${nav ? "pt-0.5" : "pt-1"}`}>
                <span
                  className={`block font-semibold ${nav ? "text-sm" : "text-base"} ${
                    state === "pending" ? "text-ink-2" : "text-ink"
                  } ${onSelect ? "hover:text-brand" : ""}`}
                >
                  {item.label}
                </span>
                {!nav && item.description && (
                  <span className="mt-0.5 block text-sm leading-snug text-ink-2">
                    {item.description}
                  </span>
                )}
              </span>
            </Wrapper>
          </li>
        );
      })}
    </ol>
  );
}
