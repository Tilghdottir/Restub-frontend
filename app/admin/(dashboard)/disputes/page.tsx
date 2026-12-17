"use client"

import { skipToken } from "@reduxjs/toolkit/query"
import { useState } from "react"
import { CheckCircle2, RefreshCw, Scale } from "lucide-react"
import AdminDetail from "../../../../components/admin/AdminDetail"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Badge from "../../../../components/ui/Badge"
import Button from "../../../../components/ui/Button"
import EmptyState from "../../../../components/ui/EmptyState"
import { ProtectedRoute } from "../../../../components/ui/ProtectedRoute"
import { useAuth } from "../../../../lib/auth/useAuth"
import {
  useAssignDisputeMutation,
  useEscalateDisputeMutation,
  useGetDisputeDetailQuery,
  useGetDisputeEvidenceQuery,
  useGetDisputesQuery,
  useResolveDisputeMutation,
} from "../../../../lib/disputes/rtk"
import { DISPUTE_STATUSES } from "../../../../lib/disputes/types"
import type {
  DisputeOutcome,
  DisputeStatus,
} from "../../../../lib/disputes/types"
import DisputeActions from "./_components/DisputeActions"
import DisputeEvidenceHistory from "./_components/DisputeEvidenceHistory"
import DisputeQueue from "./_components/DisputeQueue"

export default function AdminDisputesPage() {
  return (
    <ProtectedRoute requiredPermission="disputes:resolve">
      <AdminDisputesContent />
    </ProtectedRoute>
  )
}

function AdminDisputesContent() {
  const { user, hasPermission } = useAuth()
  const canResolveDisputes = hasPermission("disputes:resolve")
  const [status, setStatus] = useState<DisputeStatus | "">("")
  const [cursorHistory, setCursorHistory] = useState<(string | undefined)[]>([
    undefined,
  ])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [escalationReason, setEscalationReason] = useState("")
  const [resolutionNote, setResolutionNote] = useState("")
  const [resolutionOutcome, setResolutionOutcome] =
    useState<DisputeOutcome>("refund")
  const [notice, setNotice] = useState("")

  const cursor = cursorHistory.at(-1)
  const {
    data: page,
    error: queueError,
    isLoading: queueLoading,
    isFetching: queueFetching,
    refetch: refreshQueue,
  } = useGetDisputesQuery({
    limit: 25,
    ...(cursor ? { cursor } : {}),
    ...(status ? { status } : {}),
  })
  const activeId =
    page?.items.find((item) => item.id === selectedId)?.id ??
    page?.items[0]?.id ??
    null
  const {
    currentData: detail,
    error: detailError,
    isLoading: detailLoading,
    refetch: refreshDetail,
  } = useGetDisputeDetailQuery(activeId ?? skipToken)
  const {
    currentData: evidence = [],
    error: evidenceError,
    isLoading: evidenceLoading,
    refetch: refreshEvidence,
  } = useGetDisputeEvidenceQuery(activeId ?? skipToken)

  const [assign, assignState] = useAssignDisputeMutation()
  const [escalate, escalateState] = useEscalateDisputeMutation()
  const [resolve, resolveState] = useResolveDisputeMutation()
  const canModify =
    canResolveDisputes &&
    detail !== undefined &&
    ["open", "under_review", "escalated"].includes(detail.status)
  const canRetryResolution =
    canResolveDisputes && detail?.status === "resolution_failed"

  const changeStatus = (value: string) => {
    setStatus(value as DisputeStatus | "")
    setCursorHistory([undefined])
    setSelectedId(null)
    setNotice("")
  }

  const assignToMe = async () => {
    if (!activeId || !user?.id || !canModify) return
    const result = await assign({
      id: activeId,
      assignedToUserId: user.id,
    })
    if ("error" in result) return
    setNotice("The dispute was assigned to you.")
  }

  const escalateSelected = async () => {
    if (!activeId || !canModify || !escalationReason.trim()) return
    const result = await escalate({
      id: activeId,
      reason: escalationReason.trim(),
    })
    if ("error" in result) return
    setEscalationReason("")
    setNotice("The dispute was escalated.")
  }

  const resolveSelected = async () => {
    if (
      !activeId ||
      (!canModify && !canRetryResolution) ||
      !resolutionNote.trim()
    ) {
      return
    }
    if (
      canRetryResolution &&
      detail?.resolutionOutcome &&
      detail.resolutionOutcome !== resolutionOutcome
    ) {
      return
    }
    const result = await resolve({
      id: activeId,
      outcome:
        canRetryResolution && detail.resolutionOutcome
          ? detail.resolutionOutcome
          : resolutionOutcome,
      note: resolutionNote.trim(),
    })
    if ("error" in result) return
    setResolutionNote("")
    setNotice("The resolution request was accepted.")
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
            Admin · Case operations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Disputes
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Review case evidence, monitor SLA, and record permitted actions.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void refreshQueue()}
          disabled={queueFetching}
        >
          <RefreshCw
            className={`size-3.5 ${queueFetching ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{queueFetching ? "Refreshing…" : "Refresh queue"}</span>
        </Button>
      </header>

      {notice ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-success"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </p>
      ) : null}

      <ApiErrorNotice
        error={queueError}
        fallback="Unable to load the dispute queue."
      />
      <ApiErrorNotice
        error={detailError}
        fallback="Unable to load dispute details."
      />
      <ApiErrorNotice
        error={evidenceError}
        fallback="Unable to load dispute evidence."
      />
      <ApiErrorNotice
        error={assignState.error}
        fallback="Unable to assign the dispute."
      />
      <ApiErrorNotice
        error={escalateState.error}
        fallback="Unable to escalate the dispute."
      />
      <ApiErrorNotice
        error={resolveState.error}
        fallback="Unable to resolve the dispute."
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.5fr)]">
        <DisputeQueue
          page={page}
          selectedId={activeId}
          status={status}
          isLoading={queueLoading}
          isFetching={queueFetching}
          canGoPrevious={cursorHistory.length > 1}
          hasError={Boolean(queueError)}
          statuses={DISPUTE_STATUSES}
          onStatusChange={changeStatus}
          onSelect={(id) => {
            setSelectedId(id)
            setNotice("")
          }}
          onPrevious={() =>
            setCursorHistory((history) =>
              history.length > 1 ? history.slice(0, -1) : history,
            )
          }
          onNext={() => {
            if (!page?.nextCursor) return
            setCursorHistory((history) => [
              ...history,
              page.nextCursor ?? undefined,
            ])
            setSelectedId(null)
          }}
        />

        {activeId ? (
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
            {detailLoading || !detail ? (
              <p className="p-6 text-sm text-ink-secondary">
                {detailLoading
                  ? "Loading case details…"
                  : "Case details unavailable."}
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono-data text-xs text-ink-muted">
                        {detail.id}
                      </p>
                      <Badge
                        variant={
                          detail.sla.overdue
                            ? "danger"
                            : detail.status === "resolved"
                              ? "success"
                              : "warning"
                        }
                        className="capitalize"
                      >
                        {labelStatus(detail.status)}
                      </Badge>
                    </div>
                    <h2 className="mt-2 font-display text-xl font-bold capitalize text-ink">
                      {labelStatus(detail.status)}
                    </h2>
                    <p className="mt-2 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-ink-secondary">
                      {detail.reason}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      void refreshDetail()
                      void refreshEvidence()
                    }}
                    disabled={detailLoading || evidenceLoading}
                  >
                    <RefreshCw
                      className={`size-3.5 ${
                        detailLoading || evidenceLoading ? "animate-spin" : ""
                      }`}
                      aria-hidden="true"
                    />
                    <span>Refresh case</span>
                  </Button>
                </div>

                <dl className="grid gap-4 border-b border-border p-5 sm:grid-cols-2 sm:p-6">
                  <AdminDetail
                    label="Order"
                    value={detail.orderId}
                    compact
                    mono
                  />
                  <AdminDetail
                    compact
                    mono
                    label="Assigned staff"
                    value={detail.assignedToUserId ?? "Unassigned"}
                  />
                  <AdminDetail
                    compact
                    label="Opened"
                    value={formatDate(detail.createdAt)}
                  />
                  <AdminDetail
                    compact
                    label="SLA deadline"
                    value={`${formatDate(detail.sla.dueAt)}${
                      detail.sla.overdue ? " · overdue" : ""
                    }`}
                  />
                  <AdminDetail
                    compact
                    mono
                    label="Resolution attempts"
                    value={String(detail.resolutionAttempts)}
                  />
                  {detail.resolutionNote ? (
                    <AdminDetail
                      compact
                      label="Resolution note"
                      value={detail.resolutionNote}
                    />
                  ) : null}
                  {detail.escalationReason ? (
                    <AdminDetail
                      compact
                      label="Escalation reason"
                      value={detail.escalationReason}
                    />
                  ) : null}
                </dl>

                <DisputeEvidenceHistory
                  detail={detail}
                  evidence={evidence}
                  evidenceLoading={evidenceLoading}
                  hasEvidenceError={Boolean(evidenceError)}
                  onRefreshEvidence={() => void refreshEvidence()}
                />

                {canResolveDisputes ? (
                  <DisputeActions
                    detail={detail}
                    canModify={canModify}
                    canRetryResolution={canRetryResolution}
                    currentUserId={user?.id}
                    assigning={assignState.isLoading}
                    escalating={escalateState.isLoading}
                    resolving={resolveState.isLoading}
                    escalationReason={escalationReason}
                    resolutionNote={resolutionNote}
                    resolutionOutcome={resolutionOutcome}
                    onEscalationReasonChange={setEscalationReason}
                    onResolutionNoteChange={setResolutionNote}
                    onResolutionOutcomeChange={setResolutionOutcome}
                    onAssign={() => void assignToMe()}
                    onEscalate={() => void escalateSelected()}
                    onResolve={() => void resolveSelected()}
                  />
                ) : null}
              </>
            )}
          </section>
        ) : (
          <EmptyState
            icon={Scale}
            title={queueLoading ? "Loading cases…" : "No dispute selected"}
            description={
              queueLoading
                ? "Fetching active dispute cases."
                : "Select a dispute from the queue to inspect its evidence and record a decision."
            }
          />
        )}
      </div>
    </main>
  )
}

function labelStatus(value: string): string {
  return value.replace(/_/g, " ")
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}
