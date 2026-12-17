"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, ShieldCheck, Sparkles, Ticket } from "lucide-react"
import { formatNaira } from "../../../lib/money"
import type { ListingSummary } from "../../../lib/listings/models"
import {
  LISTING_TICKET_TYPE_LABELS,
  isTicketPackage,
} from "../../../lib/listings/ticket-types"
import { buttonStyles } from "../../../components/ui/Button"
import EventPosterArt from "../../../components/ui/EventPosterArt"

export default function MarketplaceHero({
  listings,
}: {
  listings: ListingSummary[]
}) {
  const router = useRouter()
  const featuredListing = listings.find(
    (listing) => listing.eventTitle.trim().length > 0,
  )
  const isPackage = isTicketPackage(featuredListing?.ticketType)

  return (
    <section
      aria-label="Featured marketplace showcase"
      className="relative mb-8 overflow-hidden rounded-3xl border border-stage-border bg-stage text-stage-ink"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-16 size-80 rounded-full bg-violet/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-24 size-72 rounded-full bg-lime/15 blur-3xl"
      />

      <div className="relative z-10 grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-stage-border bg-stage-elevated px-3 py-1 font-mono-data text-[11px] font-medium tracking-wider text-lime uppercase">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Live Ticket Exchange · Nigeria
          </div>

          <h1 className="mt-4 font-display text-3xl leading-[1.08] font-bold tracking-tight text-stage-ink sm:text-4xl lg:text-5xl">
            Real tickets. Zero guesswork.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-stage-muted sm:text-base">
            Score verified resale passes or buy direct from event organizers.
            Every Naira is protected in escrow until your ticket checks out.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/events"
              className={buttonStyles({
                variant: "stage",
                size: "lg",
              })}
            >
              Explore live events
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/sell"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-stage-border bg-stage-elevated px-5 py-3 text-sm font-semibold text-stage-ink transition-colors hover:border-stage-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              Sell tickets
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stage-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                className="size-4 text-success-dark"
                aria-hidden="true"
              />
              Escrow-protected NGN
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="size-4 text-lime" aria-hidden="true" />
              Screened resale uploads
            </span>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-stage-border bg-stage-elevated">
          {featuredListing ? (
            <>
              <EventPosterArt
                seed={featuredListing.id}
                title={featuredListing.eventTitle}
                subtitle="Featured listing"
                badge={
                  featuredListing.ticketCategory?.trim() ||
                  LISTING_TICKET_TYPE_LABELS[
                    featuredListing.ticketType ?? "general_admission"
                  ]
                }
                dateLabel={featuredListing.date || undefined}
                venue={featuredListing.venue || "Verified marketplace listing"}
                variant="hero"
              />
              <div className="border-t border-dashed border-stage-border p-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-mono-data text-xs text-stage-muted">
                      {featuredListing.quantity}{" "}
                      {isPackage ? "package" : "ticket"}
                      {featuredListing.quantity === 1 ? "" : "s"} left
                    </p>
                    <p className="mt-1 font-mono-data text-2xl font-bold text-lime">
                      {formatNaira(featuredListing.askingPrice)}
                      <span className="ml-1.5 text-xs font-normal text-stage-muted">
                        / {isPackage ? "package" : "ticket"}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        `/listings/${encodeURIComponent(featuredListing.id)}`,
                      )
                    }
                    className={buttonStyles({
                      variant: "stage",
                      size: "sm",
                    })}
                  >
                    View ticket
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <EventPosterArt
              seed="restub-stage-preview"
              title="Concerts, Festivals & Club Nights"
              subtitle="Primary & Resale Access"
              badge="Verified NGN"
              venue="Lagos · Abuja · Port Harcourt"
              variant="hero"
            />
          )}
        </div>
      </div>
    </section>
  )
}
