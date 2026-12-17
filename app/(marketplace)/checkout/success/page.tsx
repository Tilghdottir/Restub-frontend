"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { AlertCircle, CheckCircle2, Clock, XCircle } from "lucide-react"
import Header from "../../../../components/ui/Header"
import Button, { buttonStyles } from "../../../../components/ui/Button"
import { useAuth } from "../../../../lib/auth/useAuth"
import { useLazyGetOrderDetailQuery } from "../../../../lib/orders/rtk"
import { getSupportMailto } from "../../../../lib/support"

type PaymentResult = "checking" | "confirmed" | "pending" | "cancelled" | "error"

export default function CheckoutSuccessPage() {
  const [fetchOrder] = useLazyGetOrderDetailQuery()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const [orderId, setOrderId] = useState("")
  const [result, setResult] = useState<PaymentResult>("checking")
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("orderId") ?? ""
    setOrderId(id)

    if (!id) {
      setResult("error")
      return
    }

    if (authLoading) return

    if (!isAuthenticated) {
      setResult("pending")
      return
    }

    let active = true
    let attempts = 0
    let timer: ReturnType<typeof setTimeout>

    const checkOrder = async () => {
      try {
        const order = await fetchOrder(id).unwrap()
        if (!active) return

        if (order.status === "paid" || order.status === "fulfilled") {
          setResult("confirmed")
          return
        }
        if (order.status === "cancelled") {
          setResult("cancelled")
          return
        }
        attempts += 1
        if (attempts >= 20) {
          setResult("pending")
          return
        }
        timer = setTimeout(checkOrder, 3000)
      } catch {
        if (active) setResult("error")
      }
    }

    void checkOrder()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [authLoading, fetchOrder, isAuthenticated, retryCount])

  const copy = {
    checking: {
      eyebrow: "Checking payment",
      title: "Confirming your order status.",
      body: "We’re checking the latest order status with ReStub. This can take a few moments.",
      badgeClass: "bg-stage text-lime",
      Icon: Clock,
    },
    confirmed: {
      eyebrow: "Payment confirmed",
      title: "Your payment has been confirmed.",
      body: "Your order is confirmed and paid. Keep your order reference for venue entry and support:",
      badgeClass: "bg-success-soft text-success border border-success-border",
      Icon: CheckCircle2,
    },
    pending: {
      eyebrow: "Payment processing",
      title: "Your payment is not confirmed yet.",
      body: isAuthenticated
        ? "You returned from the payment provider, and we are still waiting on final payment confirmation. Check your email or account for the updated order status."
        : "You returned from the payment provider, and we are still waiting on final payment confirmation. Check your confirmation email for the updated order status.",
      badgeClass: "bg-warning-soft text-warning border border-warning-border",
      Icon: Clock,
    },
    cancelled: {
      eyebrow: "Order cancelled",
      title: "This order was not completed.",
      body: "This order was cancelled before payment completed. You can return to listings and try again.",
      badgeClass: "bg-danger-soft text-danger border border-danger-border",
      Icon: XCircle,
    },
    error: {
      eyebrow: "Status unavailable",
      title: "We couldn’t verify your payment status.",
      body: "No payment success has been assumed. Check your order status or email before trying checkout again.",
      badgeClass: "bg-danger-soft text-danger border border-danger-border",
      Icon: AlertCircle,
    },
  }[result]

  const StatusIcon = copy.Icon

  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-border bg-card p-8 text-center">
          <div
            className={`mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl ${copy.badgeClass}`}
          >
            <StatusIcon className="size-8" aria-hidden="true" />
          </div>

          <p className="font-mono-data text-xs font-semibold tracking-wider text-ink-muted uppercase">
            {copy.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
            {copy.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            {copy.body}
          </p>

          {result === "confirmed" && orderId ? (
            <div className="mt-4 inline-flex items-center rounded-xl border border-border bg-canvas px-4 py-2 font-mono-data text-sm font-semibold text-ink">
              {orderId}
            </div>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            {result === "confirmed" ? (
              <>
                <Link
                  href="/account/tickets"
                  className={buttonStyles({ variant: "primary", size: "md" })}
                >
                  View my tickets
                </Link>
                <Link
                  href="/account"
                  className={buttonStyles({ variant: "secondary", size: "md" })}
                >
                  View my order
                </Link>
              </>
            ) : null}
            {(result === "error" || result === "pending") && orderId ? (
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setResult("checking")
                  setRetryCount((count) => count + 1)
                }}
              >
                Check status again
              </Button>
            ) : null}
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
