"use client"

import type { ReactNode } from "react"
import {
  Landmark,
  Layers,
  PlusCircle,
  ReceiptText,
  ShieldCheck,
} from "lucide-react"
import WorkspaceShell, { type WorkspaceNavGroup } from "../layout/WorkspaceShell"
import { ProtectedRoute } from "../ui/ProtectedRoute"

const sellerNavGroups: WorkspaceNavGroup[] = [
  {
    label: "Selling",
    items: [
      {
        href: "/account/my-listings",
        label: "Listings & sales",
        icon: Layers,
      },
      { href: "/sell", label: "List tickets", icon: PlusCircle },
      { href: "/payout-account", label: "Payout settings", icon: Landmark },
      {
        href: "/transaction?view=seller",
        label: "Transactions",
        icon: ReceiptText,
      },
    ],
  },
  {
    label: "Verification",
    items: [
      {
        href: "/account/kyc?view=seller",
        label: "Identity verification",
        icon: ShieldCheck,
      },
    ],
  },
]

export default function SellerPageShell({
  eyebrow,
  title,
  headerAction,
  children,
}: {
  eyebrow: string
  title: string
  headerAction?: ReactNode
  children: ReactNode
}) {
  return (
    <ProtectedRoute>
      <WorkspaceShell
        mode="seller"
        modeLabel="Seller"
        eyebrow={eyebrow}
        title={title}
        headerAction={headerAction}
        navGroups={sellerNavGroups}
        modeSwitch={{ label: "Buyer account", href: "/account" }}
      >
        {children}
      </WorkspaceShell>
    </ProtectedRoute>
  )
}
