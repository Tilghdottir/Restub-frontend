"use client"

import Link from "next/link"
import SellerPageShell from "../../../../../components/account/SellerPageShell"
import { buttonStyles } from "../../../../../components/ui/Button"
import ResourceCard from "../../../../../components/ui/ResourceCard"

export default function BachsConnectedPage() {
  return (
    <SellerPageShell eyebrow="Seller settings" title="Bachs onboarding">
      <ResourceCard>
        <h2 className="font-display text-lg font-bold text-ink">
          Onboarding returned to ReStub
        </h2>
        <p className="mt-2 text-sm text-ink-secondary">
          Bachs account activation is confirmed asynchronously. You can return
          to your payout settings while the provider updates your account.
        </p>
        <Link
          href="/payout-account"
          className={`${buttonStyles({ variant: "primary", size: "md" })} mt-5`}
        >
          View payout settings
        </Link>
      </ResourceCard>
    </SellerPageShell>
  )
}
