import type { ReactNode } from "react"

export type BadgeVariant =
  | "neutral"
  | "stage"
  | "lime"
  | "violet"
  | "success"
  | "warning"
  | "danger"

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "border border-border bg-subtle text-ink-secondary",
  stage: "border border-stage-border bg-stage-elevated text-stage-ink",
  lime: "bg-lime text-ink font-semibold",
  violet: "border border-violet/20 bg-violet-soft text-violet",
  success: "border border-success-border bg-success-soft text-success",
  warning: "border border-warning-border bg-warning-soft text-warning",
  danger: "border border-danger-border bg-danger-soft text-danger",
}

export default function Badge({
  variant = "neutral",
  mono = false,
  className = "",
  children,
}: {
  variant?: BadgeVariant
  mono?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-5",
        variantClasses[variant],
        mono ? "font-mono-data" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  )
}
