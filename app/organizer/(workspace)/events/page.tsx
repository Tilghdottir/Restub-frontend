"use client"

import Link from "next/link"
import { CalendarDays, Plus, RefreshCw } from "lucide-react"
import OrganizerPageShell from "../../../../components/organizer/OrganizerPageShell"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Badge from "../../../../components/ui/Badge"
import Button, { buttonStyles } from "../../../../components/ui/Button"
import EmptyState from "../../../../components/ui/EmptyState"
import EventPosterArt from "../../../../components/ui/EventPosterArt"
import { Skeleton } from "../../../../components/ui/Skeleton"
import { useAuth } from "../../../../lib/auth/useAuth"
import { useGetMyOrganizerEventsQuery } from "../../../../lib/organizers/rtk"
import type { EventStatus } from "../../../../lib/organizers/types"

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date)
}

const EVENT_STATUS_VARIANT: Record<
  EventStatus,
  "success" | "warning" | "danger" | "neutral"
> = {
  published: "success",
  draft: "warning",
  cancelled: "danger",
}

export default function OrganizerEventsPage() {
  const { user } = useAuth()
  const activeMembership = user?.organizerMemberships.find(
    (membership) =>
      membership.organizerProfileId === user.activeOrganizerProfileId,
  )
  const isFinance = activeMembership?.role === "finance"
  const {
    data: events = [],
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetMyOrganizerEventsQuery()

  return (
    <OrganizerPageShell
      eyebrow="Organizer"
      title="Your events"
      headerAction={
        !isFinance ? (
          <Link
            href="/organizer/events/new"
            className={buttonStyles({ variant: "primary" })}
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Create event</span>
          </Link>
        ) : undefined
      }
    >
      {error ? (
        <div className="space-y-4">
          <ApiErrorNotice error={error} fallback="Events could not be loaded." />
          <Button variant="primary" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          <p role="status" className="sr-only">
            Loading your events…
          </p>
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center"
            >
              <Skeleton className="h-24 w-full sm:w-40" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={isFinance ? "No event sales yet" : "Start with a draft event"}
          description={
            isFinance
              ? "Approved events and their sales summaries will appear here."
              : "Add your event details and general-admission ticket inventory, then publish when everything is ready."
          }
          action={
            !isFinance ? (
              <Link
                href="/organizer/events/new"
                className={buttonStyles({ variant: "primary" })}
              >
                Create your first event
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono-data text-xs text-ink-muted">
              {events.length} {events.length === 1 ? "event" : "events"}
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{isFetching ? "Refreshing…" : "Refresh events"}</span>
            </Button>
          </div>

          <div className="grid gap-4">
            {events.map((event) => {
              const available =
                event.ticketTypes?.reduce(
                  (sum, ticketType) => sum + ticketType.availableQuantity,
                  0,
                ) ?? 0
              const sold =
                event.ticketTypes?.reduce(
                  (sum, ticketType) => sum + (ticketType.soldQuantity ?? 0),
                  0,
                ) ?? 0
              const statusVariant =
                EVENT_STATUS_VARIANT[event.status] ?? "neutral"

              return (
                <article
                  key={event.id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-border-strong sm:flex-row"
                >
                  <div className="shrink-0 sm:w-52">
                    <EventPosterArt
                      seed={event.id}
                      title={event.title}
                      venue={event.venue}
                      dateLabel={formatDate(event.startsAt)}
                      className="h-36 w-full sm:h-full"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display text-lg font-bold text-ink">
                          <Link
                            href={`/organizer/events/${encodeURIComponent(event.id)}`}
                            className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                          >
                            {event.title}
                          </Link>
                        </h2>
                        <p className="mt-1 text-sm text-ink-secondary">
                          {event.venue} · {formatDate(event.startsAt)}
                        </p>
                      </div>
                      <Badge variant={statusVariant} className="capitalize">
                        {event.status}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-dashed border-border pt-3 font-mono-data text-xs text-ink-secondary">
                      <span>{event.ticketTypes?.length ?? 0} ticket types</span>
                      <span>{available} available</span>
                      <span>{sold} sold</span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}
    </OrganizerPageShell>
  )
}
