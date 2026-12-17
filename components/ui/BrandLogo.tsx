import Link from "next/link"

type BrandLogoProps = {
  className?: string
  width?: number
  height?: number
  variant?: "light" | "dark"
  href?: string
}

export default function BrandLogo({
  className = "",
  height = 28,
  variant = "light",
  href = "/",
}: BrandLogoProps) {
  const isDark = variant === "dark"
  const markSize = Math.max(24, Math.round(height * 0.95))

  return (
    <Link
      href={href}
      className={`group inline-flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet ${className}`.trim()}
      aria-label="ReStub home"
    >
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-150 group-hover:-rotate-3"
      >
        <path
          d="M4 8.5C4 6.84315 5.34315 5.5 7 5.5H25C26.6569 5.5 28 6.84315 28 8.5V12.5C26.3431 12.5 25 13.8431 25 15.5C25 17.1569 26.3431 18.5 28 18.5V23.5C28 25.1569 26.6569 26.5 25 26.5H7C5.34315 26.5 4 25.1569 4 23.5V18.5C5.65685 18.5 7 17.1569 7 15.5C7 13.8431 5.65685 12.5 4 12.5V8.5Z"
          fill={isDark ? "#C8FF2E" : "#0B0C10"}
        />
        <line
          x1="20.5"
          y1="8.5"
          x2="20.5"
          y2="23.5"
          stroke={isDark ? "#0B0C10" : "#F8F8FA"}
          strokeOpacity={isDark ? "0.28" : "0.24"}
          strokeWidth="1.5"
          strokeDasharray="2 2.5"
        />
        <path
          d="M10.5 20.5C12.3 16.3 15.1 14.3 18.6 14.2M18.6 14.2L15.8 11.4M18.6 14.2L15.8 17"
          stroke={isDark ? "#0B0C10" : "#C8FF2E"}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`font-display text-lg font-bold tracking-tight ${
          isDark ? "text-stage-ink" : "text-ink"
        }`}
      >
        ReStub
      </span>
    </Link>
  )
}
