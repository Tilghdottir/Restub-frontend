"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Clock, ShieldAlert } from "lucide-react"
import Header from "../../../../components/ui/Header"
import { buttonStyles } from "../../../../components/ui/Button"
import { getSupportMailto } from "../../../../lib/support"

export default function CheckoutConfirmationPage() {
  const [orderRef, setOrderRef] = useState("")
  const [status, setStatus] = useState<"verification" | "payment" | "unknown">(
    "unknown",
  )
  const [expiresAt, setExpiresAt] = useState("")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setOrderRef(params.get("orderId") ?? "")
    const status = params.get("status")
    setStatus(
      status === "verification-pending"
        ? "verification"
        : status === "payment-pending"
          ? "payment"
          : "unknown",
    )
    setExpiresAt(params.get("expiresAt") ?? "")
  }, [])

  const StatusIcon = status === "unknown" ? ShieldAlert : Clock

  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-border bg-card p-8 text-center">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl border border-warning-border bg-warning-soft text-warning">
            <StatusIcon className="size-8" aria-hidden="true" />
          </div>

          <p className="font-mono-data text-xs font-semibold tracking-wider text-ink-muted uppercase">
            {status === "verification"
              ? "Identity verification pending"
              : status === "payment"
                ? "Payment processing"
                : "Order status pending"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
            {status === "verification"
              ? "We’re reviewing your identity."
              : status === "payment"
                ? "Your payment is being processed."
                : "We can’t confirm your payment yet."}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            {status === "verification"
              ? "Your tickets are reserved while identity verification completes. We’ll email you when your order is ready for payment—nothing has been charged yet."
              : status === "payment"
                ? "Your order was received, and we are awaiting final confirmation from the payment provider. We’ll email you as soon as the status updates."
                : "We haven’t received final confirmation from the payment provider yet. Check your email or orders page for the latest confirmed status."}
          </p>

          {orderRef ? (
            <div className="mt-4 inline-flex items-center rounded-xl border border-border bg-canvas px-4 py-2 font-mono-data text-sm font-semibold text-ink">
              {orderRef}
            </div>
          ) : null}

          {status === "verification" && expiresAt ? (
            <p className="mt-3 font-mono-data text-xs text-ink-muted">
              Reservation expires:{" "}
              {Number.isNaN(Date.parse(expiresAt))
                ? "time unavailable"
                : new Date(expiresAt).toLocaleString()}
            </p>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className={buttonStyles({ variant: "primary", size: "md" })}
            >
              Continue browsing
            </Link>
            <a
              href={getSupportMailto(orderRef)}
              className={buttonStyles({ variant: "secondary", size: "md" })}
            >
              Contact support
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
