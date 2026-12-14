const VARIANTS = {
  primary:
    "bg-brand text-on-brand hover:bg-brand-strong hover:text-on-brand border border-transparent",
  secondary:
    "bg-surface text-ink border border-line hover:border-ink-3 hover:bg-surface-2",
  ghost: "bg-transparent text-ink-2 border border-transparent hover:bg-surface-2 hover:text-ink",
  danger:
    "bg-bad-soft text-bad border border-transparent hover:border-bad",
};

const SIZES = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-[0.95rem]",
  lg: "h-13 px-7 text-base",
};

/**
 * Works as a <button> or, with `as={Link}`, a router link.
 */
export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  className = "",
  type,
  children,
  ...props
}) {
  const typeProp = Component === "button" ? { type: type || "button" } : {};
  return (
    <Component
      {...typeProp}
      {...props}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
    >
      {children}
    </Component>
  );
}
