"use client"

import { useState } from "react"
import { Check, ExternalLink, RefreshCw } from "lucide-react"
import Badge from "../../../../../components/ui/Badge"
import Button, { buttonStyles } from "../../../../../components/ui/Button"
import Dialog from "../../../../../components/ui/Dialog"
import type { PendingCatalogEvent } from "../../../../../lib/events/types"

export default function PendingEventReviewQueue({
  events,
  isLoading,
  isFetching,
  hasError,
  isApproving,
  approvingEventId,
  hasMore,
  nextCursor,
  canGoPrevious,
  formatDate,
  safeExternalUrl,
  onRefresh,
  onApprove,
  onPrevious,
  onNext,
}: {
  events: PendingCatalogEvent[]
  isLoading: boolean
  isFetching: boolean
  hasError: boolean
  isApproving: boolean
  approvingEventId?: string | null
  hasMore: boolean
  nextCursor: string | null
  canGoPrevious: boolean
  formatDate: (value: string | null) => string
  safeExternalUrl: (value: string) => string | null
  onRefresh: () => void
  onApprove: (id: string) => void
  onPrevious: () => void
  onNext: () => void
}) {
  const [confirmEvent, setConfirmEvent] =
    useState<PendingCatalogEvent | null>(null)

  const handleConfirmApprove = () => {
    if (!confirmEvent) return
    const id = confirmEvent.id
    setConfirmEvent(null)
    onApprove(id)
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
              Pending event review
            </h2>
            {events.length > 0 ? (
              <Badge variant="warning" mono>
                {events.length} shown
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            Approve only after verifying the submitted partner catalog details.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={onRefresh}
          disabled={isFetching}
        >
          <RefreshCw
            className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{isFetching ? "Refreshing…" : "Refresh pending events"}</span>
        </Button>
      </div>

      {isLoading ? (
        <p className="px-5 py-6 text-sm text-ink-secondary">
          Loading pending events…
        </p>
      ) : events.length ? (
        <ul className="divide-y divide-border">
          {events.map((event) => {
            const sourceUrl = safeExternalUrl(event.sourceUrl)
            const rowApproving =
              isApproving &&
              (!approvingEventId || approvingEventId === event.id)
            return (
              <li
                key={event.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-mono-data text-[11px] text-ink-muted">
                    {event.id} · {event.sourceSlug}
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-ink">
                    {event.title}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {event.venue ?? "Venue not provided"} · submitted{" "}
                    {formatDate(event.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {sourceUrl ? (
                    <a
                      href={sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonStyles({
                        variant: "secondary",
                        size: "sm",
                      })}
                    >
                      <span>Review source</span>
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setConfirmEvent(event)}
                    disabled={isApproving}
                  >
                    <Check className="size-3.5" aria-hidden="true" />
                    <span>{rowApproving ? "Approving…" : "Approve"}</span>
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : hasError ? null : (
        <p className="px-5 py-6 text-sm text-ink-secondary">
          No events are awaiting review.
        </p>
      )}

      <div className="flex items-center justify-between border-t border-border bg-subtle/40 px-5 py-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={onPrevious}
          disabled={!canGoPrevious || isFetching}
        >
          Previous
        </Button>
        <span className="font-mono-data text-xs text-ink-secondary">
          {events.length} events
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={onNext}
          disabled={!hasMore || !nextCursor || isFetching}
        >
          Next
        </Button>
      </div>

      <Dialog
        open={confirmEvent !== null}
        onClose={() => {
          if (!isApproving) setConfirmEvent(null)
        }}
        dismissible={!isApproving}
        title="Approve pending partner event?"
        description={
          confirmEvent
            ? `Publishes "${confirmEvent.title}" (${confirmEvent.sourceSlug}) into the live catalog.`
            : undefined
        }
      >
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button
            variant="secondary"
            disabled={isApproving}
            onClick={() => setConfirmEvent(null)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={isApproving}
            onClick={handleConfirmApprove}
          >
            {isApproving ? "Approving…" : "Confirm approval"}
          </Button>
        </div>
      </Dialog>
    </section>
  )
}
