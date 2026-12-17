"use client"

import Link from "next/link"
import SellerPageShell from "../../../../../components/account/SellerPageShell"
import { buttonStyles } from "../../../../../components/ui/Button"
import ResourceCard from "../../../../../components/ui/ResourceCard"

export default function BachsConnectRetryPage() {
  return (
    <SellerPageShell eyebrow="Seller settings" title="Bachs onboarding">
      <ResourceCard>
        <h2 className="font-display text-lg font-bold text-ink">
          Continue account setup
        </h2>
        <p className="mt-2 text-sm text-ink-secondary">
          Your onboarding link may have expired. Start again from payout
          settings to get a new secure link.
        </p>
        <Link
          href="/payout-account"
          className={`${buttonStyles({ variant: "primary", size: "md" })} mt-5`}
        >
          Return to payout settings
        </Link>
      </ResourceCard>
    </SellerPageShell>
  )
}
