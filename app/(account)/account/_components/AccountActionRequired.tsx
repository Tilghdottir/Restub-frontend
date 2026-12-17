import Link from "next/link"
import { AlertTriangle, ArrowRight } from "lucide-react"
import type { DashboardTicketSummary } from "../../../../lib/account-data/types"

export default function AccountActionRequired({
  items,
  payoutBlocked = false,
}: {
  items: DashboardTicketSummary[]
  payoutBlocked?: boolean
}) {
  if (!items.length && !payoutBlocked) return null

  return (
    <section
      aria-label="Action required"
      className="mb-6 overflow-hidden rounded-2xl border border-warning-border bg-warning-soft text-warning"
    >
      <div className="flex items-center gap-2 border-b border-warning-border/70 px-4 py-3 font-mono-data text-xs font-semibold tracking-wider uppercase">
        <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
        <span>Action required</span>
      </div>
      <ul className="divide-y divide-warning-border/70">
        {items.map((ticket) => (
          <li
            key={`${ticket.id}-attention`}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-ink"
          >
            <span>{ticket.attention}</span>
            {ticket.actionHref ? (
              <Link
                href={ticket.actionHref}
                className="inline-flex items-center gap-1 text-xs font-semibold text-ink underline decoration-warning underline-offset-4 hover:text-warning"
              >
                View details
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            ) : null}
          </li>
        ))}
        {payoutBlocked ? (
          <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-ink">
            <span>Your payout account needs attention before settlements can resume.</span>
            <Link
              href="/payout-account"
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink underline decoration-warning underline-offset-4 hover:text-warning"
            >
              Review payout setup
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </li>
        ) : null}
      </ul>
    </section>
  )
}
