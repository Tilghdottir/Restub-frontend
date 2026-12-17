import type { ReactNode } from "react"

export default function ResourceCard({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-2xl border border-border bg-card p-5 ${className}`.trim()}
    >
      {children}
    </div>
  )
}
