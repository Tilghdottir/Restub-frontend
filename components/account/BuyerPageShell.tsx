"use client"

import type { ReactNode } from "react"
import {
  Bell,
  CreditCard,
  LayoutDashboard,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Ticket,
} from "lucide-react"
import WorkspaceShell, { type WorkspaceNavGroup } from "../layout/WorkspaceShell"
import { ProtectedRoute } from "../ui/ProtectedRoute"

const buyerNavGroups: WorkspaceNavGroup[] = [
  {
    label: "Account",
    items: [
      {
        href: "/account",
        label: "Dashboard",
        icon: LayoutDashboard,
        matchExact: true,
      },
      { href: "/account/tickets", label: "My tickets", icon: Ticket },
      { href: "/order", label: "Orders", icon: ShoppingBag },
      { href: "/transaction", label: "Transactions", icon: ReceiptText },
    ],
  },
  {
    label: "Settings & Support",
    items: [
      { href: "/notification", label: "Notifications", icon: Bell },
      { href: "/payment", label: "Payment methods", icon: CreditCard },
      {
        href: "/account/kyc",
        label: "Identity verification",
        icon: ShieldCheck,
      },
      { href: "/refund", label: "Refunds & disputes", icon: RotateCcw },
    ],
  },
]

export default function BuyerPageShell({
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
        mode="buyer"
        modeLabel="Buyer"
        eyebrow={eyebrow}
        title={title}
        headerAction={headerAction}
        navGroups={buyerNavGroups}
        modeSwitch={{ label: "Seller workspace", href: "/account/my-listings" }}
      >
        {children}
      </WorkspaceShell>
    </ProtectedRoute>
  )
}
