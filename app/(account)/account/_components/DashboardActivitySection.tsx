"use client"

import Link from "next/link"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import ResourceCard from "../../../../components/ui/ResourceCard"
import { Skeleton } from "../../../../components/ui/Skeleton"
import type { NotificationSummary } from "../../../../lib/account-data/types"
import { formatAccountDate } from "./DashboardTicketRow"

export default function DashboardActivitySection({
  notifications,
  isLoading,
  error,
}: {
  notifications: NotificationSummary[]
  isLoading: boolean
  error: unknown
}) {
  return (
    <section className="mt-10" aria-labelledby="activity-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono-data text-[11px] font-semibold tracking-wider text-violet uppercase">
            Updates
          </p>
          <h2
            id="activity-heading"
            className="mt-1 font-display text-xl font-bold text-ink"
          >
            Activity
          </h2>
        </div>
        <div className="flex gap-4 text-xs font-semibold">
          <Link
            href="/order"
            className="text-ink underline decoration-border-strong underline-offset-4 hover:text-violet"
          >
            All orders
          </Link>
          <Link
            href="/notification"
            className="text-ink underline decoration-border-strong underline-offset-4 hover:text-violet"
          >
            All activity
          </Link>
        </div>
      </div>

      <ApiErrorNotice error={error} fallback="Unable to load activity." />

      {isLoading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : notifications.length === 0 ? (
        <ResourceCard>
          <p className="text-sm text-ink-secondary">
            Activity from purchases, sales, transfers, and payouts will appear
            here.
          </p>
        </ResourceCard>
      ) : (
        <div className="space-y-2.5">
          {notifications.slice(0, 6).map((notification) => (
            <ResourceCard key={notification.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="font-display text-sm font-bold text-ink capitalize">
                  {notification.title}
                </p>
                <time
                  dateTime={notification.createdAt}
                  className="font-mono-data text-xs text-ink-muted"
                >
                  {formatAccountDate(notification.createdAt)}
                </time>
              </div>
              {notification.body ? (
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {notification.body}
                </p>
              ) : null}
            </ResourceCard>
          ))}
        </div>
      )}
    </section>
  )
}
