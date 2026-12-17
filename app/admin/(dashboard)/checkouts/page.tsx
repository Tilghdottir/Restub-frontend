"use client"

import { skipToken } from "@reduxjs/toolkit/query"
import { useState } from "react"
import { CheckCircle2, ClockAlert, RefreshCw } from "lucide-react"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Badge from "../../../../components/ui/Badge"
import Button from "../../../../components/ui/Button"
import Dialog from "../../../../components/ui/Dialog"
import EmptyState from "../../../../components/ui/EmptyState"
import { ProtectedRoute } from "../../../../components/ui/ProtectedRoute"
import { Skeleton } from "../../../../components/ui/Skeleton"
import { createIdempotencyKey } from "../../../../lib/api/device"
import { useAuth } from "../../../../lib/auth/useAuth"
import { getApiErrorMessage } from "../../../../lib/rtk-api"
import {
  useExpirePendingCheckoutMutation,
  useGetExpiredPendingCheckoutsQuery,
} from "../../../../lib/admin/rtk"
import type { ExpiredPendingCheckout } from "../../../../lib/admin/types"

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export default function ExpiredCheckoutsAdminPage() {
  return (
    <ProtectedRoute requiredPermission="orders:resolve">
      <ExpiredCheckoutsContent />
    </ProtectedRoute>
  )
}

function ExpiredCheckoutsContent() {
  const { hasPermission } = useAuth()
  const canResolveOrders = hasPermission("orders:resolve")
  const [cursorHistory, setCursorHistory] = useState<(string | undefined)[]>([
    undefined,
  ])
  const cursor = cursorHistory.at(-1)
  const {
    data: page,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetExpiredPendingCheckoutsQuery(
    canResolveOrders ? { limit: 25, ...(cursor ? { cursor } : {}) } : skipToken,
  )
  const [expireCheckout, expireState] = useExpirePendingCheckoutMutation()
  const [selectedCheckout, setSelectedCheckout] =
    useState<ExpiredPendingCheckout | null>(null)
  const [reason, setReason] = useState("")
  const [actionError, setActionError] = useState("")
  const [notice, setNotice] = useState("")

  const openExpireDialog = (checkout: ExpiredPendingCheckout) => {
    setActionError("")
    setReason("")
    setSelectedCheckout(checkout)
  }

  const resolveCheckout = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedCheckout) return
    const cleanReason = reason.trim()
    if (cleanReason.length < 10 || cleanReason.length > 500) return
    setActionError("")
    setNotice("")
    const orderId = selectedCheckout.id
    const result = await expireCheckout({
      orderId,
      reason: cleanReason,
      idempotencyKey: createIdempotencyKey(),
    })
    if ("error" in result) {
      setActionError(
        getApiErrorMessage(
          result.error,
          "The expired checkout could not be resolved.",
        ),
      )
      setSelectedCheckout(null)
      return
    }

    setSelectedCheckout(null)
    setReason("")
    setNotice(
      result.data.alreadyResolved
        ? `Checkout ${orderId} was already resolved.`
        : `Checkout ${orderId} expired and its ticket reservation was released.`,
    )
    await refetch()
  }

  const goToPreviousPage = () => {
    setCursorHistory((history) => history.slice(0, -1))
    setActionError("")
    setNotice("")
  }

  const goToNextPage = () => {
    if (!page?.nextCursor || !page.hasMore) return
    setCursorHistory((history) => [...history, page.nextCursor ?? undefined])
    setActionError("")
    setNotice("")
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
            Admin · Order operations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Expired checkouts
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-ink-secondary">
            Review primary-ticket reservations that passed their expiry but
            remain pending. Only expired reservations can be cleared here;
            active payment checkouts are not cancelled.
          </p>
        </div>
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
          <span>{isFetching ? "Refreshing…" : "Refresh"}</span>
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

      {actionError ? (
        <p
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
        >
          {actionError}
        </p>
      ) : null}

      {error ? (
        <div className="space-y-3">
          <ApiErrorNotice
            error={error}
            fallback="Expired checkouts could not be loaded."
          />
          <Button variant="primary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          <p role="status" className="sr-only">
            Loading expired checkouts…
          </p>
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : page?.items.length ? (
        <div className="space-y-4">
          {page.items.map((checkout) => (
            <article
              key={checkout.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono-data text-xs text-ink-muted">
                      Order {checkout.id}
                    </p>
                    <Badge variant="warning" className="capitalize">
                      {checkout.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <h2 className="font-display text-lg font-bold text-ink">
                    {checkout.eventTitle}
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    {checkout.ticketTypeName} ·{" "}
                    <span className="font-mono-data font-semibold text-ink">
                      {checkout.quantity}
                    </span>{" "}
                    ticket{checkout.quantity === 1 ? "" : "s"} ·{" "}
                    {checkout.buyerEmail ?? "Guest buyer"}
                  </p>
                </div>

                <dl className="grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
                  <div>
                    <dt className="font-mono-data text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                      Reservation expired
                    </dt>
                    <dd className="mt-1 font-mono-data text-xs text-ink">
                      {formatDate(checkout.reservationExpiresAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-data text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                      Checkout started
                    </dt>
                    <dd className="mt-1 font-mono-data text-xs text-ink">
                      {formatDate(checkout.createdAt)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <p className="text-xs text-ink-muted">
                  Releasing returns reserved inventory back to the event pool
                  and logs an audited action.
                </p>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => openExpireDialog(checkout)}
                >
                  Expire &amp; release reservation
                </Button>
              </div>
            </article>
          ))}

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={goToPreviousPage}
              disabled={cursorHistory.length <= 1 || isFetching}
            >
              Previous
            </Button>
            <span className="font-mono-data text-xs text-ink-secondary">
              {page.items.length} expired checkout
              {page.items.length === 1 ? "" : "s"}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={goToNextPage}
              disabled={!page.hasMore || !page.nextCursor || isFetching}
            >
              Next
            </Button>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={ClockAlert}
          title="No expired checkouts"
          description="There are no expired primary-ticket checkouts that need manual resolution."
        />
      )}

      <Dialog
        open={selectedCheckout !== null}
        onClose={() => {
          if (!expireState.isLoading) setSelectedCheckout(null)
        }}
        dismissible={!expireState.isLoading}
        title="Expire checkout & release reservation?"
        description={
          selectedCheckout
            ? `Marks order ${selectedCheckout.id} (${selectedCheckout.eventTitle}) cancelled and releases ${selectedCheckout.quantity} reserved ticket(s).`
            : undefined
        }
      >
        <form onSubmit={resolveCheckout} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="checkout-resolution-reason"
              className="block text-xs font-semibold text-ink"
            >
              Resolution reason (10–500 characters)
            </label>
            <textarea
              id="checkout-resolution-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              minLength={10}
              maxLength={500}
              required
              rows={3}
              placeholder="Explain why this expired checkout is being cleared"
              className="w-full rounded-xl border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-violet"
            />
          </div>
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button
              variant="secondary"
              disabled={expireState.isLoading}
              onClick={() => setSelectedCheckout(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              disabled={expireState.isLoading || reason.trim().length < 10}
            >
              {expireState.isLoading
                ? "Resolving checkout…"
                : "Confirm expiration"}
            </Button>
          </div>
        </form>
      </Dialog>
    </main>
  )
}
