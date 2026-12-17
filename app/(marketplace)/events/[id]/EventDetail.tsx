"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  ArrowRight,
  Calendar,
  MapPin,
  ShieldCheck,
  Ticket,
} from "lucide-react"
import Header from "../../../../components/ui/Header"
import Badge from "../../../../components/ui/Badge"
import Button, { buttonStyles } from "../../../../components/ui/Button"
import EmptyState from "../../../../components/ui/EmptyState"
import EventPosterArt from "../../../../components/ui/EventPosterArt"
import { Skeleton } from "../../../../components/ui/Skeleton"
import MarketplaceFooter from "../../_components/MarketplaceFooter"
import {
  computePrimaryOrderFeeBreakdown,
  formatNaira,
} from "../../../../lib/money"
import { getApiErrorMessage } from "../../../../lib/rtk-api"
import {
  useGetPublicOrganizerEventQuery,
  useGetVerifiedResalesQuery,
} from "../../../../lib/organizers/rtk"

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        dateStyle: "full",
        timeStyle: "short",
      }).format(date)
}

export default function EventDetail({ id }: { id: string }) {
  const router = useRouter()
  const {
    data: event,
    error,
    isLoading,
    refetch,
  } = useGetPublicOrganizerEventQuery(id)
  const { data: verifiedResales = [] } = useGetVerifiedResalesQuery(id, {
    skip: !event?.resaleEnabled,
  })
  const [selectedTypeId, setSelectedTypeId] = useState("")
  const [quantityInput, setQuantityInput] = useState("1")

  const ticketTypes = event?.ticketTypes ?? []
  const selectedType =
    ticketTypes.find((ticketType) => ticketType.id === selectedTypeId) ??
    ticketTypes.find((ticketType) => ticketType.availableQuantity > 0) ??
    ticketTypes[0]
  const quantityLimit = selectedType
    ? Math.min(selectedType.availableQuantity, selectedType.maxPerOrder)
    : 0
  const parsedQuantity = Number(quantityInput)
  const quantity =
    Number.isInteger(parsedQuantity) && parsedQuantity >= 1
      ? Math.min(parsedQuantity, quantityLimit || 1)
      : 1

  const feeBreakdown = selectedType
    ? computePrimaryOrderFeeBreakdown(
        selectedType.price,
        quantity,
        event?.organizerProfile?.primaryFeeBps ?? 500,
        event?.organizerProfile?.primaryFeeBearer ?? "buyer",
      )
    : null

  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas">
        <Header />
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-4 rounded-3xl border border-border bg-card p-6 sm:p-8">
              <Skeleton className="h-48 w-full rounded-2xl bg-stage/10" />
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="h-72 rounded-2xl border border-stage-border bg-stage p-6" />
          </div>
        </main>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-canvas">
        <Header />
        <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
          <EmptyState
            icon={Ticket}
            title="Event unavailable"
            description={getApiErrorMessage(
              error,
              "This event could not be loaded.",
            )}
            action={
              <div className="flex flex-wrap justify-center gap-3">
                {error ? (
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => void refetch()}
                  >
                    Try again
                  </Button>
                ) : null}
                <Link
                  href="/events"
                  className={buttonStyles({ variant: "secondary", size: "md" })}
                >
                  Browse events
                </Link>
              </div>
            }
          />
        </main>
        <MarketplaceFooter />
      </div>
    )
  }

  const organizerName =
    event.organizerProfile?.displayName ?? "ReStub organizer"
  const checkoutHref = selectedType
    ? `/checkout/event/${encodeURIComponent(event.id)}?ticketTypeId=${encodeURIComponent(selectedType.id)}&qty=${quantity}`
    : "#"

  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 lg:pb-12">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-secondary">
          <Link
            href="/events"
            className="font-medium underline decoration-border-strong underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            Events
          </Link>
          <span aria-hidden="true" className="px-2 text-ink-muted">
            /
          </span>
          <span aria-current="page" className="font-medium text-ink">
            {event.title}
          </span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <article className="overflow-hidden rounded-3xl border border-border bg-card">
            <EventPosterArt
              seed={event.id}
              title={event.title}
              subtitle={organizerName}
              badge="Primary Event"
              variant="banner"
            />

            <div className="p-6 sm:p-8">
              <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
                {organizerName}
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
                {event.title}
              </h1>

              <div className="mt-5 grid gap-3 rounded-2xl border border-border bg-canvas p-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <Calendar
                    className="mt-0.5 size-4 shrink-0 text-violet"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                      Date & Time
                    </p>
                    <p className="mt-0.5 font-mono-data text-sm font-medium text-ink">
                      {formatDate(event.startsAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-violet"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                      Venue
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-ink">
                      {event.venue}
                      {event.address ? ` · ${event.address}` : ""}
                    </p>
                  </div>
                </div>
              </div>

              {event.description ? (
                <p className="mt-6 whitespace-pre-wrap text-sm leading-7 text-ink-secondary">
                  {event.description}
                </p>
              ) : null}

              {event.resaleEnabled && verifiedResales.length > 0 ? (
                <section className="mt-8" aria-labelledby="verified-resale-heading">
                  <h2 id="verified-resale-heading" className="font-display text-lg font-bold text-ink">
                    Verified Resale
                  </h2>
                  <div className="mt-3 grid gap-3">
                    {verifiedResales.map((resale) => (
                      <Link
                        key={resale.listingId}
                        href={`/listings/${encodeURIComponent(resale.listingId)}`}
                        className="flex items-center justify-between gap-4 rounded-xl border border-border bg-canvas p-4 hover:border-ink"
                      >
                        <div>
                          <p className="text-sm font-semibold text-ink">{resale.ticketTypeName}</p>
                          <p className="mt-1 text-xs text-ink-muted">
                            ReStub-verified · {resale.quantity} {resale.quantity === 1 ? "admit" : "admits"} available · payout T+48h by {formatDate(resale.payoutDate)}
                          </p>
                        </div>
                        <span className="font-mono-data text-sm font-bold text-violet">
                          {formatNaira(resale.price)} / admit
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}

              <section className="mt-8" aria-labelledby="ticket-types-heading">
                <h2
                  id="ticket-types-heading"
                  className="font-display text-lg font-bold text-ink"
                >
                  General-admission tickets
                </h2>
                {ticketTypes.length === 0 ? (
                  <p className="mt-3 rounded-2xl border border-border bg-canvas p-4 text-sm text-ink-secondary">
                    Tickets are not currently available for this event.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {ticketTypes.map((ticketType) => {
                      const soldOut = ticketType.availableQuantity < 1
                      const checked =
                        (selectedType?.id ?? ticketTypes[0]?.id) ===
                        ticketType.id

                      return (
                        <li key={ticketType.id}>
                          <label
                            className={[
                              "flex cursor-pointer items-start gap-3.5 rounded-2xl border-2 p-4 transition-colors",
                              soldOut
                                ? "cursor-not-allowed border-border bg-subtle/60 opacity-65"
                                : checked
                                  ? "border-ink bg-violet-soft/50"
                                  : "border-border bg-card hover:border-border-strong",
                            ].join(" ")}
                          >
                            <input
                              type="radio"
                              name="ticketType"
                              value={ticketType.id}
                              checked={checked}
                              onChange={() => {
                                setSelectedTypeId(ticketType.id)
                                setQuantityInput("1")
                              }}
                              disabled={soldOut}
                              className="mt-1 size-4 accent-violet"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center justify-between gap-2">
                                <span className="flex items-center gap-2">
                                  <span className="font-display font-bold text-ink">
                                    {ticketType.name}
                                  </span>
                                  {soldOut ? (
                                    <Badge variant="danger">Sold out</Badge>
                                  ) : null}
                                </span>
                                <span className="font-mono-data text-base font-bold text-ink">
                                  {formatNaira(ticketType.price)}
                                </span>
                              </span>
                              {ticketType.description ? (
                                <span className="mt-1 block text-sm text-ink-secondary">
                                  {ticketType.description}
                                </span>
                              ) : null}
                              <span className="mt-2 block font-mono-data text-xs text-ink-muted">
                                {ticketType.availableQuantity} available · Up to{" "}
                                {ticketType.maxPerOrder} per order
                              </span>
                            </span>
                          </label>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>
            </div>
          </article>

          <aside className="overflow-hidden rounded-2xl border border-stage-border bg-stage p-6 text-stage-ink lg:sticky lg:top-20 lg:self-start">
            <p className="font-mono-data text-[11px] font-semibold tracking-wider text-lime uppercase">
              Direct Organizer Issue
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-stage-ink">
              Your order
            </h2>

            <label
              htmlFor="event-ticket-quantity"
              className="mt-5 block text-xs font-semibold text-stage-muted uppercase"
            >
              Quantity
            </label>
            <input
              id="event-ticket-quantity"
              type="number"
              inputMode="numeric"
              min={1}
              max={quantityLimit || undefined}
              value={quantityInput}
              disabled={!selectedType || quantityLimit < 1}
              onChange={(input) => {
                const raw = input.target.value
                if (raw === "") {
                  setQuantityInput("")
                  return
                }
                const next = Number(raw)
                if (Number.isInteger(next) && next > 0) {
                  setQuantityInput(String(Math.min(next, quantityLimit || 1)))
                }
              }}
              onBlur={() => {
                if (!quantityInput) {
                  setQuantityInput(String(quantity))
                }
              }}
              className="mt-2 min-h-11 w-full rounded-xl border border-stage-border bg-stage-elevated px-3.5 py-2 font-mono-data text-base text-stage-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:opacity-50 sm:text-sm"
            />

            {selectedType && feeBreakdown ? (
              <div className="mt-5 space-y-2.5 border-t border-dashed border-stage-border pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-stage-muted">Subtotal</span>
                  <span className="font-mono-data text-stage-ink">
                    {formatNaira(feeBreakdown.subtotal)}
                  </span>
                </div>
                {feeBreakdown.feeBearer === "buyer" &&
                feeBreakdown.serviceFee > 0 ? (
                  <div className="flex justify-between">
                    <span className="text-stage-muted">
                      Service fee (
                      {(feeBreakdown.feeBps / 100).toFixed(
                        feeBreakdown.feeBps % 100 === 0 ? 0 : 2,
                      )}
                      %)
                    </span>
                    <span className="font-mono-data text-stage-ink">
                      {formatNaira(feeBreakdown.serviceFee)}
                    </span>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between border-t border-dashed border-stage-border pt-3">
                  <span className="font-semibold text-stage-ink">Total</span>
                  <span className="font-mono-data text-xl font-bold text-lime">
                    {formatNaira(feeBreakdown.buyerTotal)}
                  </span>
                </div>
              </div>
            ) : null}

            {selectedType && quantityLimit > 0 ? (
              <Link
                href={checkoutHref}
                className={`${buttonStyles({
                  variant: "stage",
                  size: "lg",
                  fullWidth: true,
                })} mt-6`}
              >
                Continue to checkout
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <p className="mt-5 rounded-xl border border-stage-border bg-stage-elevated p-3.5 text-sm text-stage-muted">
                {selectedType
                  ? "Tickets are sold out."
                  : "No tickets are available."}
              </p>
            )}

            <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-stage-muted">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-success-dark"
                aria-hidden="true"
              />
              <span>
                Availability and sale windows are confirmed again by the
                ticketing service at checkout.
              </span>
            </div>
          </aside>
        </div>
      </main>

      {selectedType && feeBreakdown && quantityLimit > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-stage-border bg-stage/95 px-4 py-3 text-stage-ink backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-stage-ink">
                {selectedType.name}
              </p>
              <p className="font-mono-data text-xs text-lime">
                {quantity} {quantity === 1 ? "ticket" : "tickets"} selected
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push(checkoutHref)}
              className={buttonStyles({ variant: "stage", size: "md" })}
            >
              Checkout
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      <MarketplaceFooter />
    </div>
  )
}
