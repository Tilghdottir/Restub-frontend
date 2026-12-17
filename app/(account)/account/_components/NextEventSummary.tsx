import Link from "next/link"
import { ArrowRight, Calendar } from "lucide-react"
import type { DashboardTicketSummary } from "../../../../lib/account-data/types"
import { formatAccountDate } from "./DashboardTicketRow"

export default function NextEventSummary({
  event,
  relativeDate,
}: {
  event: DashboardTicketSummary | undefined
  relativeDate: (value: string | null) => string
}) {
  return (
    <div className="min-w-[260px] snap-start sm:min-w-0">
      <div className="h-full rounded-2xl border border-stage-border bg-stage p-5 text-stage-ink">
        <p className="font-mono-data text-[11px] font-semibold tracking-wider text-lime uppercase">
          Next event
        </p>
        {event ? (
          <>
            <h2 className="mt-2 truncate font-display text-base font-bold text-stage-ink">
              {event.eventTitle}
            </h2>
            <p className="mt-1.5 flex items-center gap-1.5 font-mono-data text-xs text-stage-muted">
              <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{formatAccountDate(event.eventDate)}</span>
            </p>
            <p className="mt-1 truncate text-xs text-stage-muted">
              {event.venue ?? "Venue to be confirmed"} ·{" "}
              {relativeDate(event.eventDate)}
            </p>
            <Link
              href={
                event.actionHref ??
                (event.orderId
                  ? `/account/purchases/${encodeURIComponent(event.orderId)}`
                  : "/order")
              }
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-lime underline underline-offset-4 hover:text-lime-hover"
            >
              Open ticket
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </>
        ) : (
          <>
            <h2 className="mt-2 font-display text-base font-bold text-stage-ink">
              No upcoming event
            </h2>
            <p className="mt-1 text-xs text-stage-muted">
              Tickets for upcoming live events will appear here.
            </p>
            <Link
              href="/events"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-lime underline underline-offset-4 hover:text-lime-hover"
            >
              Find events
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
