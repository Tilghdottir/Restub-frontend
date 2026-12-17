import { Calendar, MapPin } from "lucide-react"
import type { Event } from "../../lib/data"

export default function EventMetadata({
  event,
  variant,
}: {
  event: Pick<Event, "date" | "time" | "venue">
  variant: "card" | "details"
}) {
  const dateLine = [event.date, event.time]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ")

  if (variant === "card") {
    return (
      <div className="min-w-0 space-y-1">
        {dateLine ? (
          <p className="flex items-center gap-1.5 truncate font-mono-data text-[11px] text-ink-secondary">
            <Calendar
              className="size-3 shrink-0 text-ink-muted"
              aria-hidden="true"
            />
            <span className="truncate">{dateLine}</span>
          </p>
        ) : null}
        {event.venue ? (
          <p className="flex items-center gap-1.5 truncate text-xs text-ink-secondary">
            <MapPin
              className="size-3 shrink-0 text-ink-muted"
              aria-hidden="true"
            />
            <span className="truncate">{event.venue}</span>
          </p>
        ) : null}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-3 sm:gap-6">
      {[
        { label: "Date", value: event.date || "TBA" },
        { label: "Time", value: event.time || "TBA" },
        { label: "Venue", value: event.venue || "Online marketplace" },
      ].map(({ label, value }) => (
        <div key={label}>
          <p className="mb-1 text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
            {label}
          </p>
          <p className="font-mono-data text-sm font-medium text-ink">{value}</p>
        </div>
      ))}
    </div>
  )
}
