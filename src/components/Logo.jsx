const sources = {
  lockup: {
    default: "/brand/logo-lockup.svg",
    reversed: "/brand/logo-lockup-reversed.svg",
  },
  mark: {
    default: "/brand/logo-mark.svg",
    reversed: "/brand/logo-mark-reversed.svg",
  },
};

export default function Logo({
  variant = "lockup",
  tone = "default",
  className = "",
  alt = "DocSchedule",
}) {
  const src = sources[variant]?.[tone] ?? sources.lockup.default;
  const isMark = variant === "mark";

  return (
    // SVG brand marks are served as static files and sized by the parent.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={isMark ? 40 : 166}
      height={40}
      className={className}
      decoding="async"
    />
  );
}
