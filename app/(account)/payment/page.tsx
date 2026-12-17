"use client"

import { CreditCard } from "lucide-react"
import BuyerPageShell from "../../../components/account/BuyerPageShell"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import Badge from "../../../components/ui/Badge"
import EmptyState from "../../../components/ui/EmptyState"
import ResourceCard from "../../../components/ui/ResourceCard"
import { Skeleton } from "../../../components/ui/Skeleton"
import { useGetPaymentsQuery } from "../../../lib/account-data/rtk"

export default function PaymentPage() {
  const { data, error, isLoading, refetch } = useGetPaymentsQuery(undefined)
  const methods = data?.methods ?? []

  return (
    <BuyerPageShell eyebrow="Billing" title="Payment methods">
      <ApiErrorNotice
        error={error}
        fallback="Unable to load your payment methods."
        onRetry={() => void refetch()}
      />

      {isLoading ? (
        <div role="status" aria-label="Loading payment methods" className="space-y-3">
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : methods.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No saved payment methods"
          description="ReStub processes payments directly through our secure NGN payment provider at checkout, so card details are never stored on your account."
        />
      ) : (
        <div className="space-y-3">
          {methods.map((method) => (
            <ResourceCard key={method.id}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-base font-bold text-ink">
                    {method.brand} ending in {method.last4}
                  </p>
                  <p className="mt-1 font-mono-data text-xs text-ink-secondary">
                    Expires {method.expiry}
                  </p>
                </div>
                {method.isDefault ? (
                  <Badge variant="violet">Default</Badge>
                ) : null}
              </div>
            </ResourceCard>
          ))}
        </div>
      )}
    </BuyerPageShell>
  )
}
