"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { XCircle } from "lucide-react"
import Header from "../../../../components/ui/Header"
import { buttonStyles } from "../../../../components/ui/Button"
import { getSupportMailto } from "../../../../lib/support"

export default function CheckoutCancelPage() {
  const [orderId, setOrderId] = useState("")

  useEffect(() => {
    setOrderId(new URLSearchParams(window.location.search).get("orderId") ?? "")
  }, [])

  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-border bg-card p-8 text-center">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl border border-danger-border bg-danger-soft text-danger">
            <XCircle className="size-8" aria-hidden="true" />
          </div>

          <p className="font-mono-data text-xs font-semibold tracking-wider text-ink-muted uppercase">
            Checkout not confirmed
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
            Payment was not confirmed.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            You returned from the payment provider without a completed payment.
            Check your email or orders before starting another checkout.
          </p>

          {orderId ? (
            <div className="mt-4 inline-flex items-center rounded-xl border border-border bg-canvas px-4 py-2 font-mono-data text-xs font-semibold text-ink">
              Order reference: {orderId}
            </div>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            <Link
              href="/order"
              className={buttonStyles({ variant: "primary", size: "md" })}
            >
              Check my orders
            </Link>
            <Link
              href="/"
              className={buttonStyles({ variant: "secondary", size: "md" })}
            >
              Continue browsing
            </Link>
            <a
              href={getSupportMailto(orderId)}
              className={buttonStyles({ variant: "ghost", size: "md" })}
            >
              Contact support
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
