"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowRight, Minus, Plus, ShieldCheck } from "lucide-react"
import { buttonStyles } from "../../../../components/ui/Button"
import { formatNaira } from "../../../../lib/money"

export default function ListingPurchaseCard({
  listingId,
  unitPrice,
  maxQuantity,
  isAvailable,
  isPackage,
}: {
  listingId: string
  unitPrice: number
  maxQuantity: number
  isAvailable: boolean
  isPackage: boolean
}) {
  const router = useRouter()
  const [quantity, setQuantity] = useState(1)
  const unitLabel = isPackage ? "package" : "ticket"
  const subtotal = unitPrice * quantity
  const checkoutHref = `/checkout/${encodeURIComponent(listingId)}?qty=${quantity}`

  return (
    <>
      <aside className="overflow-hidden rounded-2xl border border-stage-border bg-stage text-stage-ink lg:sticky lg:top-20 lg:self-start">
        <div className="p-6">
          <p className="font-mono-data text-[11px] font-semibold tracking-wider text-lime uppercase">
            Instant Checkout
          </p>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="font-mono-data text-3xl font-bold text-stage-ink">
              {formatNaira(unitPrice)}
            </span>
            <span className="text-xs text-stage-muted">per {unitLabel}</span>
          </div>

          {isAvailable ? (
            <>
              <div className="mt-6 border-t border-dashed border-stage-border pt-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-stage-ink">
                    Quantity
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      onClick={() =>
                        setQuantity((current) => Math.max(1, current - 1))
                      }
                      className="flex size-11 items-center justify-center rounded-xl border border-stage-border bg-stage-elevated text-stage-ink transition-colors hover:border-stage-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                    >
                      <Minus className="size-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-[3ch] text-center font-mono-data text-base font-bold text-stage-ink">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={quantity >= maxQuantity}
                      onClick={() =>
                        setQuantity((current) =>
                          Math.min(maxQuantity, current + 1),
                        )
                      }
                      className="flex size-11 items-center justify-center rounded-xl border border-stage-border bg-stage-elevated text-stage-ink transition-colors hover:border-stage-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 font-mono-data text-xs text-stage-muted">
                  {maxQuantity} {unitLabel}
                  {maxQuantity === 1 ? "" : "s"} available
                </p>
              </div>

              <div className="mt-5 space-y-2 border-t border-dashed border-stage-border pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-stage-muted">Subtotal</span>
                  <span className="font-mono-data text-lg font-bold text-lime">
                    {formatNaira(subtotal)}
                  </span>
                </div>
              </div>

              <Link
                href={checkoutHref}
                className={`${buttonStyles({
                  variant: "stage",
                  size: "lg",
                  fullWidth: true,
                })} mt-5`}
              >
                Buy this listing
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </>
          ) : (
            <div className="mt-5 rounded-xl border border-stage-border bg-stage-elevated p-4 text-sm text-stage-muted">
              This listing is no longer available.
            </div>
          )}

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-stage-border bg-stage-elevated/70 p-3.5 text-xs leading-relaxed text-stage-muted">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-success-dark"
              aria-hidden="true"
            />
            <span>
              Payment is held safely in escrow until delivery or venue check-in
              is confirmed.
            </span>
          </div>
        </div>
      </aside>

      {isAvailable ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-stage-border bg-stage/95 px-4 py-3 text-stage-ink backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div>
              <p className="font-mono-data text-xs text-stage-muted">
                {quantity} {unitLabel}
                {quantity === 1 ? "" : "s"}
              </p>
              <p className="font-mono-data text-lg font-bold text-lime">
                {formatNaira(subtotal)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push(checkoutHref)}
              className={buttonStyles({ variant: "stage", size: "md" })}
            >
              Buy this listing
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
