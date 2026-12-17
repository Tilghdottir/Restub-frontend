"use client"

import Link from "next/link"
import { ArrowRight, QrCode } from "lucide-react"
import Badge from "@/components/ui/Badge"
import { buttonStyles } from "@/components/ui/Button"
import Header from "@/components/ui/Header"
import ApiErrorNotice from "@/components/ui/ApiErrorNotice"
import { useGetAssignedOrganizerEventsQuery } from "@/lib/organizers/rtk"

export default function EventStaffPage() {
  const { data: events = [], error, isLoading, refetch } = useGetAssignedOrganizerEventsQuery()
  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <section className="overflow-hidden rounded-3xl border border-stage-border bg-stage p-6 text-stage-ink shadow-xl sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="lime" mono>
              <QrCode className="size-3.5" aria-hidden="true" />
              <span>Gate Staff</span>
            </Badge>
            <span className="font-mono-data text-xs text-stage-muted">
              Event-scoped access
            </span>
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Event staff access
          </h1>
          <p className="mt-3 text-sm leading-6 text-stage-muted">
            Event check-in access is limited to the events you have accepted an
            invitation for and expires when each event ends. Open your
            invitation link or assigned event check-in URL to scan tickets. Your
            customer and organizer workspaces remain available separately.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/" className={buttonStyles({ variant: "stage" })}>
              <span>Browse marketplace</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-stage-border bg-stage-elevated px-4 py-2.5 text-sm font-semibold text-stage-ink transition-colors hover:border-stage-muted"
            >
              Switch account
            </Link>
          </div>
          <section className="mt-8 border-t border-stage-border pt-6" aria-labelledby="assigned-events-heading">
            <h2 id="assigned-events-heading" className="font-display text-lg font-bold">Assigned events</h2>
            {error ? (
              <ApiErrorNotice error={error} fallback="Assigned events could not be loaded." onRetry={() => void refetch()} />
            ) : isLoading ? (
              <p className="mt-3 text-sm text-stage-muted">Loading assigned events…</p>
            ) : events.length === 0 ? (
              <p className="mt-3 text-sm text-stage-muted">No active event assignments.</p>
            ) : (
              <div className="mt-4 grid gap-3">
                {events.map((event) => (
                  <Link
                    key={event.id}
                    href={`/event-staff/events/${encodeURIComponent(event.id)}/check-in`}
                    className="rounded-xl border border-stage-border bg-stage-elevated p-4 text-sm font-semibold transition-colors hover:border-stage-muted"
                  >
                    <span className="block">{event.title}</span>
                    <span className="mt-1 block font-mono-data text-xs font-normal text-stage-muted">
                      {new Date(event.startsAt).toLocaleString()}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </section>
      </main>
    </div>
  )
}

