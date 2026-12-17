type PosterTheme = {
  primaryGlow: string
  secondaryGlow: string
  accentText: string
  tagBg: string
}

const POSTER_THEMES: PosterTheme[] = [
  {
    primaryGlow: "rgba(109, 40, 217, 0.55)",
    secondaryGlow: "rgba(200, 255, 46, 0.24)",
    accentText: "#C8FF2E",
    tagBg: "rgba(200, 255, 46, 0.14)",
  },
  {
    primaryGlow: "rgba(79, 70, 229, 0.52)",
    secondaryGlow: "rgba(34, 211, 238, 0.24)",
    accentText: "#67E8F9",
    tagBg: "rgba(103, 232, 249, 0.14)",
  },
  {
    primaryGlow: "rgba(190, 24, 93, 0.48)",
    secondaryGlow: "rgba(139, 92, 246, 0.3)",
    accentText: "#F9A8D4",
    tagBg: "rgba(249, 168, 212, 0.14)",
  },
  {
    primaryGlow: "rgba(5, 150, 105, 0.45)",
    secondaryGlow: "rgba(200, 255, 46, 0.24)",
    accentText: "#C8FF2E",
    tagBg: "rgba(200, 255, 46, 0.14)",
  },
  {
    primaryGlow: "rgba(217, 119, 6, 0.42)",
    secondaryGlow: "rgba(109, 40, 217, 0.34)",
    accentText: "#FDE68A",
    tagBg: "rgba(253, 230, 138, 0.14)",
  },
  {
    primaryGlow: "rgba(37, 99, 235, 0.5)",
    secondaryGlow: "rgba(200, 255, 46, 0.22)",
    accentText: "#C8FF2E",
    tagBg: "rgba(200, 255, 46, 0.14)",
  },
]

function hashSeed(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export default function EventPosterArt({
  seed,
  title,
  subtitle,
  badge,
  dateLabel,
  venue,
  variant = "card",
  className = "",
}: {
  seed: string
  title: string
  subtitle?: string
  badge?: string
  dateLabel?: string
  venue?: string
  variant?: "card" | "hero" | "banner"
  className?: string
}) {
  const hash = hashSeed(`${seed}:${title}`)
  const theme = POSTER_THEMES[hash % POSTER_THEMES.length]
  const angle = 25 + (hash % 40)

  const paddingClass =
    variant === "banner"
      ? "p-6 sm:p-8 min-h-48 sm:min-h-56"
      : variant === "hero"
        ? "p-5 min-h-40"
        : "p-4"

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-stage text-stage-ink ${paddingClass} ${className}`.trim()}
      style={{
        backgroundImage: [
          `radial-gradient(circle at 18% 22%, ${theme.primaryGlow}, transparent 58%)`,
          `radial-gradient(circle at 86% 84%, ${theme.secondaryGlow}, transparent 52%)`,
          `linear-gradient(${angle}deg, #0B0C10 0%, #141720 100%)`,
        ].join(", "),
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(rgba(248,248,250,0.45) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />

      <div className="relative z-10 flex items-start justify-between gap-2">
        {badge ? (
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 font-mono-data text-[10px] font-semibold tracking-wider uppercase"
            style={{
              backgroundColor: theme.tagBg,
              color: theme.accentText,
            }}
          >
            {badge}
          </span>
        ) : (
          <span />
        )}
        {dateLabel ? (
          <span className="rounded-md border border-white/15 bg-black/35 px-2 py-0.5 font-mono-data text-[10px] text-stage-ink backdrop-blur-xs">
            {dateLabel}
          </span>
        ) : null}
      </div>

      <div className="relative z-10 mt-auto pt-4">
        {subtitle ? (
          <p className="truncate text-[11px] font-medium tracking-wider text-stage-muted uppercase">
            {subtitle}
          </p>
        ) : null}
        <p
          className={`font-display font-bold leading-tight tracking-tight text-stage-ink ${
            variant === "banner"
              ? "mt-1 text-2xl sm:text-3xl"
              : "mt-0.5 line-clamp-2 text-lg"
          }`}
        >
          {title}
        </p>
        {venue ? (
          <p className="mt-1 truncate text-xs text-stage-muted">{venue}</p>
        ) : null}
      </div>
    </div>
  )
}
