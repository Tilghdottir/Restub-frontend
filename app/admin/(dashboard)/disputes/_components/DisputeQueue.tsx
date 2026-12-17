import Badge from "../../../../../components/ui/Badge"
import Button from "../../../../../components/ui/Button"
import type {
  DisputePage,
  DisputeStatus,
} from "../../../../../lib/disputes/types"

export default function DisputeQueue({
  page,
  selectedId,
  status,
  isLoading,
  isFetching,
  canGoPrevious,
  hasError,
  statuses,
  onStatusChange,
  onSelect,
  onPrevious,
  onNext,
}: {
  page?: DisputePage
  selectedId: string | null
  status: DisputeStatus | ""
  isLoading: boolean
  isFetching: boolean
  canGoPrevious: boolean
  hasError: boolean
  statuses: readonly DisputeStatus[]
  onStatusChange: (value: string) => void
  onSelect: (id: string) => void
  onPrevious: () => void
  onNext: () => void
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3.5">
        <h2 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
          Case queue
        </h2>
        <label className="flex items-center gap-2 text-xs text-ink-secondary">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className="min-h-9 rounded-lg border border-border-strong bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-violet"
          >
            <option value="">All statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {labelStatus(item)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isLoading ? (
        <p className="px-4 py-6 text-sm text-ink-secondary">
          Loading dispute queue…
        </p>
      ) : page?.items.length ? (
        <ul className="divide-y divide-border">
          {page.items.map((item) => {
            const isSelected = selectedId === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelect(item.id)}
                  className={`w-full border-l-4 px-4 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-violet ${
                    isSelected
                      ? "border-l-violet bg-violet-soft/60"
                      : "border-l-transparent bg-card hover:bg-subtle"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono-data text-[11px] text-ink-muted">
                        {item.id}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm font-semibold text-ink">
                        {item.reason}
                      </p>
                      <p className="mt-1 font-mono-data text-[11px] text-ink-secondary">
                        Order {item.orderId} · {labelStatus(item.status)}
                      </p>
                    </div>
                    <Badge
                      variant={item.overdue ? "danger" : "neutral"}
                      className="shrink-0 uppercase"
                    >
                      {item.overdue ? "SLA overdue" : "Within SLA"}
                    </Badge>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      ) : hasError ? null : (
        <p className="px-4 py-6 text-sm text-ink-secondary">
          No disputes match this queue filter.
        </p>
      )}

      <div className="flex items-center justify-between border-t border-border bg-subtle/40 px-4 py-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={onPrevious}
          disabled={!canGoPrevious || isFetching}
        >
          Previous
        </Button>
        <span className="font-mono-data text-xs text-ink-secondary">
          {page?.items.length ?? 0} cases
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={onNext}
          disabled={!page?.hasMore || !page.nextCursor || isFetching}
        >
          Next
        </Button>
      </div>
    </section>
  )
}

function labelStatus(value: string): string {
  return value.replace(/_/g, " ")
}
