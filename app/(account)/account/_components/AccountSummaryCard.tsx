"use client"

import Link from "next/link"
import ResourceCard from "../../../../components/ui/ResourceCard"

export default function AccountSummaryCard({
  label,
  value,
  detail,
  href,
}: {
  label: string
  value: string
  detail: string
  href?: string
}) {
  const card = (
    <ResourceCard
      className={`h-full transition-colors ${
        href ? "hover:border-ink" : ""
      }`.trim()}
    >
      <p className="font-mono-data text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
        {label}
      </p>
      <p className="mt-2 font-mono-data text-2xl font-bold text-ink">{value}</p>
      <p className="mt-1 text-xs text-ink-secondary">{detail}</p>
    </ResourceCard>
  )

  return href ? (
    <Link
      href={href}
      className="block min-w-[200px] snap-start rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet sm:min-w-0"
    >
      {card}
    </Link>
  ) : (
    <div className="min-w-[200px] snap-start sm:min-w-0">{card}</div>
  )
}
