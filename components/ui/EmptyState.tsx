import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}: {
  icon?: LucideIcon
  title?: string
  description: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-2xl border border-border bg-card px-6 py-14 text-center ${className}`.trim()}
    >
      {Icon ? (
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl border border-border bg-canvas text-ink">
          <Icon className="size-5" aria-hidden="true" />
        </div>
      ) : null}
      {title ? (
        <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      ) : null}
      <div className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary">
        {description}
      </div>
      {action ? (
        <div className="mt-6 flex justify-center">{action}</div>
      ) : null}
    </div>
  )
}
