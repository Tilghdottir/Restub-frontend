"use client"

import Link from "next/link"
import { ArrowRight, Bell } from "lucide-react"
import BuyerPageShell from "../../../components/account/BuyerPageShell"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import Badge from "../../../components/ui/Badge"
import EmptyState from "../../../components/ui/EmptyState"
import ResourceCard from "../../../components/ui/ResourceCard"
import { Skeleton } from "../../../components/ui/Skeleton"
import { useGetNotificationsQuery } from "../../../lib/account-data/rtk"

function getNotificationActionLabel(href: string): string {
  if (href.startsWith("/account/purchases/")) return "View order"
  if (href.startsWith("/account/tickets")) return "View tickets"
  if (href.startsWith("/account/my-listings") || href.startsWith("/account/listings")) {
    return "View listing"
  }
  if (href.startsWith("/sell")) return "Continue listing"
  if (href.startsWith("/payout-account")) return "View payout settings"
  if (href.startsWith("/account/kyc") || href.startsWith("/kyc")) {
    return "View verification"
  }
  return "View details"
}

export default function NotificationPage() {
  const {
    data: notifications = [],
    error,
    isLoading,
    refetch,
  } = useGetNotificationsQuery()

  return (
    <BuyerPageShell eyebrow="Updates" title="Notifications">
      <ApiErrorNotice
        error={error}
        fallback="Unable to load your notifications."
        onRetry={() => void refetch()}
      />

      {isLoading ? (
        <div role="status" aria-label="Loading notifications" className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You’re all caught up"
          description="Order confirmations, ticket deliveries, listing reviews, and payout alerts will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <ResourceCard key={notification.id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {!notification.read ? (
                      <Badge variant="violet">
                        <span className="sr-only">Unread notification:</span>
                        New
                      </Badge>
                    ) : null}
                    <h2 className="font-display text-base font-bold text-ink">
                      {notification.title}
                    </h2>
                    <time
                      dateTime={notification.createdAt}
                      className="font-mono-data text-xs text-ink-muted"
                    >
                      {new Intl.DateTimeFormat("en-NG", {
                        dateStyle: "medium",
                      }).format(new Date(notification.createdAt))}
                    </time>
                  </div>
                  <p className="mt-1.5 text-sm text-ink-secondary">
                    {notification.body}
                  </p>
                </div>

                {notification.href ? (
                  <Link
                    href={notification.href}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet"
                  >
                    {getNotificationActionLabel(notification.href)}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </ResourceCard>
          ))}
        </div>
      )}
    </BuyerPageShell>
  )
}
