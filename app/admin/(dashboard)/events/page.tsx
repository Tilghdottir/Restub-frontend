"use client"

import { skipToken } from "@reduxjs/toolkit/query"
import { useMemo, useState } from "react"
import { CheckCircle2, RefreshCw } from "lucide-react"
import AdminSummaryCard from "../../../../components/admin/AdminSummaryCard"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Button from "../../../../components/ui/Button"
import { ProtectedRoute } from "../../../../components/ui/ProtectedRoute"
import { useAuth } from "../../../../lib/auth/useAuth"
import type { CatalogEvent } from "../../../../lib/events/models"
import {
  useApprovePendingEventMutation,
  useGetAdminCatalogEventsQuery,
  useGetPendingEventsQuery,
} from "../../../../lib/events/rtk"
import CatalogEventDetails from "./_components/CatalogEventDetails"
import CatalogEventList from "./_components/CatalogEventList"
import PendingEventReviewQueue from "./_components/PendingEventReviewQueue"

function formatDate(value: string | null): string {
  if (!value) return "Date not provided"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

function getEventDate(event: CatalogEvent): string | null {
  return (
    event.startsAt ??
    (event.startDate
      ? `${event.startDate}T${event.startTime ?? "00:00"}`
      : null)
  )
}

function isPotentialDuplicate(
  candidate: CatalogEvent,
  selected: CatalogEvent,
): boolean {
  if (candidate.id === selected.id || !candidate.venue || !selected.venue) {
    return false
  }
  if (
    candidate.venue.trim().toLowerCase() !== selected.venue.trim().toLowerCase()
  ) {
    return false
  }
  const candidateDate = getEventDate(candidate)
  const selectedDate = getEventDate(selected)
  if (!candidateDate || !selectedDate) return false
  const hoursApart =
    Math.abs(Date.parse(candidateDate) - Date.parse(selectedDate)) /
    (60 * 60 * 1000)
  if (!Number.isFinite(hoursApart) || hoursApart > 24) return false

  const words = (title: string) =>
    new Set(
      title
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length > 2),
    )
  const candidateWords = words(candidate.name)
  const selectedWords = words(selected.name)
  const overlap = [...candidateWords].filter((word) =>
    selectedWords.has(word),
  ).length
  return (
    overlap /
      Math.max(1, new Set([...candidateWords, ...selectedWords]).size) >=
    0.5
  )
}

function safeExternalUrl(value: string): string | null {
  try {
    const url = new URL(value)
    return url.protocol === "https:" ? url.toString() : null
  } catch {
    return null
  }
}

export default function AdminEventsPage() {
  return (
    <ProtectedRoute requiredPermission="events:manage">
      <EventCatalogContent />
    </ProtectedRoute>
  )
}

function EventCatalogContent() {
  const { hasPermission } = useAuth()
  const canManageEvents = hasPermission("events:manage")
  const [pendingCursorHistory, setPendingCursorHistory] =
    useState<(string | undefined)[]>([undefined])
  const pendingCursor = pendingCursorHistory.at(-1)
  const {
    data: events = [],
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetAdminCatalogEventsQuery()
  const {
    data: pendingPage,
    error: pendingError,
    isLoading: pendingLoading,
    isFetching: pendingFetching,
    refetch: refreshPending,
  } = useGetPendingEventsQuery(
    canManageEvents
      ? { limit: 25, ...(pendingCursor ? { cursor: pendingCursor } : {}) }
      : skipToken,
  )
  const [approvePendingEvent, approveState] = useApprovePendingEventMutation()
  const [approvingEventId, setApprovingEventId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState("")

  const approve = async (id: string) => {
    approveState.reset()
    setNotice("")
    setApprovingEventId(id)
    try {
      const result = await approvePendingEvent(id)
      if ("error" in result) return
      setNotice("The pending event was approved.")
    } finally {
      setApprovingEventId(null)
    }
  }

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    if (!normalizedSearch) return events
    return events.filter((event) =>
      [event.name, event.venue ?? "", event.partnerSlug, event.slug].some(
        (value) => value.toLowerCase().includes(normalizedSearch),
      ),
    )
  }, [events, search])

  const selected =
    filteredEvents.find((event) => event.id === selectedId) ??
    filteredEvents[0] ??
    null
  const duplicates = selected
    ? events.filter((event) => isPotentialDuplicate(event, selected))
    : []
  const partnerCount = new Set(events.map((event) => event.partnerSlug)).size

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
            Admin · Event operations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Event catalog
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Browse the live partner catalog and review pending partner event
            submissions.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="w-fit"
        >
          <RefreshCw
            className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{isFetching ? "Refreshing…" : "Refresh catalog"}</span>
        </Button>
      </header>

      <ApiErrorNotice
        error={error}
        fallback="Unable to load the live event catalog."
      />
      <ApiErrorNotice
        error={pendingError}
        fallback="Unable to load pending events."
      />
      <ApiErrorNotice
        error={approveState.error}
        fallback="Unable to approve the pending event."
      />

      {notice ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-success"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </p>
      ) : null}

      {canManageEvents ? (
        <PendingEventReviewQueue
          events={pendingPage?.items ?? []}
          isLoading={pendingLoading}
          isFetching={pendingFetching}
          hasError={Boolean(pendingError)}
          isApproving={approveState.isLoading}
          approvingEventId={approvingEventId}
          hasMore={pendingPage?.hasMore ?? false}
          nextCursor={pendingPage?.nextCursor ?? null}
          canGoPrevious={pendingCursorHistory.length > 1}
          formatDate={formatDate}
          safeExternalUrl={safeExternalUrl}
          onRefresh={() => void refreshPending()}
          onApprove={(id) => void approve(id)}
          onPrevious={() =>
            setPendingCursorHistory((history) =>
              history.length > 1 ? history.slice(0, -1) : history,
            )
          }
          onNext={() => {
            if (pendingPage?.nextCursor) {
              setPendingCursorHistory((history) => [
                ...history,
                pendingPage.nextCursor ?? undefined,
              ])
            }
          }}
        />
      ) : null}

      <section
        className="grid gap-4 sm:grid-cols-2"
        aria-label="Catalog summary"
      >
        <AdminSummaryCard label="Partner events" value={events.length} />
        <AdminSummaryCard label="Catalog partners" value={partnerCount} />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.4fr)]">
        <CatalogEventList
          events={events}
          filteredEvents={filteredEvents}
          selectedId={selected?.id ?? null}
          search={search}
          isLoading={isLoading}
          onSearchChange={setSearch}
          onSelect={setSelectedId}
          formatDate={formatDate}
          getEventDate={getEventDate}
          isPotentialDuplicate={isPotentialDuplicate}
        />
        <CatalogEventDetails
          selected={selected}
          duplicates={duplicates}
          isLoading={isLoading}
          formatDate={formatDate}
          getEventDate={getEventDate}
          safeExternalUrl={safeExternalUrl}
        />
      </div>
    </main>
  )
}
