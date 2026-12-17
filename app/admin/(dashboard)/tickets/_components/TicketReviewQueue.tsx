import Badge from "../../../../../components/ui/Badge"
import type { ManualReviewListingRecord } from "../../../../../lib/listings/types"

export default function TicketReviewQueue({
  submissions,
  selectedId,
  isLoading,
  hasError,
  disabled,
  onSelect,
}: {
  submissions: ManualReviewListingRecord[]
  selectedId: string | null
  isLoading: boolean
  hasError: boolean
  disabled: boolean
  onSelect: (submissionId: string) => void
}) {
  return (
    <section
      aria-label="Ticket review queue"
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
        <h2 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
          Review queue
        </h2>
        <Badge variant="neutral" mono>
          {hasError ? "Unavailable" : `${submissions.length} pending`}
        </Badge>
      </div>
      {disabled ? (
        <p className="px-4 py-6 text-sm text-ink-secondary">
          Manual review is disabled; no queue is available.
        </p>
      ) : isLoading ? (
        <p className="px-4 py-6 text-sm text-ink-secondary">
          Loading review queue…
        </p>
      ) : hasError && submissions.length === 0 ? (
        <p className="px-4 py-6 text-sm text-ink-secondary">
          The review queue is unavailable.
        </p>
      ) : submissions.length === 0 ? (
        <p className="px-4 py-6 text-sm text-ink-secondary">
          No listings are awaiting manual ticket review.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {submissions.map((submission) => {
            const isSelected = selectedId === submission.id
            return (
              <li key={submission.id}>
                <button
                  type="button"
                  onClick={() => onSelect(submission.id)}
                  aria-pressed={isSelected}
                  className={`w-full border-l-4 px-4 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-violet ${
                    isSelected
                      ? "border-l-violet bg-violet-soft/60"
                      : "border-l-transparent bg-card hover:bg-subtle"
                  }`}
                >
                  <p className="font-mono-data text-[11px] text-ink-muted">
                    {submission.id}
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-ink">
                    {submission.title}
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    <span className="font-mono-data font-semibold text-ink">
                      {submission.quantity}
                    </span>{" "}
                    {submission.quantity === 1 ? "ticket" : "tickets"} ·{" "}
                    {submission.ticketCategory}
                  </p>
                  <p className="mt-2 font-mono-data text-[11px] text-ink-muted">
                    Pending · submitted {formatDate(submission.createdAt)}
                  </p>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Date unavailable"
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}
