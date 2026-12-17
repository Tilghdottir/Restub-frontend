import Link from "next/link"
import { ArrowLeft, ShieldCheck, Ticket } from "lucide-react"
import Header from "../../../../components/ui/Header"
import Badge from "../../../../components/ui/Badge"
import { buttonStyles } from "../../../../components/ui/Button"
import EmptyState from "../../../../components/ui/EmptyState"
import EventPosterArt from "../../../../components/ui/EventPosterArt"
import MarketplaceFooter from "../../_components/MarketplaceFooter"
import ListingTicketDescriptor from "../../../../components/tickets/ListingTicketDescriptor"
import ListingPurchaseCard from "./ListingPurchaseCard"
import { getListingById } from "../../../../lib/listings/client"
import {
  isTicketPackage,
  LISTING_TICKET_TYPE_LABELS,
} from "../../../../lib/listings/ticket-types"

type Props = {
  params: Promise<{
    id: string
  }>
}

export default async function ListingDetailsPage({ params }: Props) {
  const { id } = await params

  let listing
  let error = ""

  if (!id) {
    error = "Listing ID is missing."
  } else {
    try {
      listing = await getListingById(id)
    } catch {
      error = "Listing not found."
    }
  }

  if (error) {
    return (
      <div className="min-h-screen bg-canvas">
        <Header />
        <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
          <EmptyState
            icon={Ticket}
            title="Listing unavailable"
            description={error}
            action={
              <Link
                href="/"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                Back to listings
              </Link>
            }
          />
        </main>
        <MarketplaceFooter />
      </div>
    )
  }

  if (!listing) {
    return null
  }

  const isAvailable = listing.status === "published" && listing.quantity > 0
  const ticketType = listing.ticketType ?? "general_admission"
  const ticketDetails = listing.ticketDetails
  const isPackage = isTicketPackage(ticketType)
  const detailRows: Array<[string, string | number | undefined]> = [
    ["Section", ticketDetails?.section],
    ["Row", ticketDetails?.row],
    ["Seats", ticketDetails?.seatNumbers],
    ["Access area", ticketDetails?.accessArea],
    ["Session", ticketDetails?.sessionName],
    ["Package", ticketDetails?.packageName],
    ["Admissions per package", ticketDetails?.includedAdmissions],
    ["Accessibility", ticketDetails?.accessibilityNotes],
    ["Details", ticketDetails?.otherDetails],
  ].filter(([, value]) => value !== undefined && value !== "") as Array<
    [string, string | number | undefined]
  >

  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 lg:pb-12">
        <nav aria-label="Breadcrumb" className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to listings
          </Link>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6">
            <article className="overflow-hidden rounded-3xl border border-border bg-card">
              <EventPosterArt
                seed={listing.id}
                title={listing.title}
                subtitle="Resale Ticket Listing"
                badge={
                  listing.ticketCategory?.trim() ||
                  LISTING_TICKET_TYPE_LABELS[ticketType]
                }
                variant="banner"
              />

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={isAvailable ? "success" : "danger"}>
                    {isAvailable ? "Verified & Available" : "Unavailable"}
                  </Badge>
                  <Badge variant="neutral" mono>
                    {listing.quantity} {isPackage ? "packages" : "tickets"} left
                  </Badge>
                </div>

                <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {listing.title}
                </h1>

                {listing.description ? (
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                    {listing.description}
                  </p>
                ) : null}

                <div className="mt-6 rounded-2xl border border-border bg-canvas p-5">
                  <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
                    Ticket Specifications
                  </p>
                  <ListingTicketDescriptor
                    className="mt-1.5 text-sm font-semibold text-ink"
                    category={listing.ticketCategory}
                    ticketType={ticketType}
                    includedAdmissions={ticketDetails?.includedAdmissions}
                  />

                  {detailRows.length > 0 ? (
                    <dl className="mt-4 grid gap-4 border-t border-dashed border-border pt-4 text-sm sm:grid-cols-2">
                      {detailRows.map(([label, value]) => (
                        <div key={label} className="flex flex-col">
                          <dt className="text-xs font-medium text-ink-muted">
                            {label}
                          </dt>
                          <dd className="mt-0.5 font-mono-data font-medium text-ink">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
              </div>
            </article>

            <section className="rounded-2xl border border-success-border bg-success-soft p-5 text-success">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-sm font-bold">
                    Escrow Buyer Protection
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed opacity-90">
                    Your payment is held in ReStub escrow rather than released
                    immediately to the seller. If a ticket fails verification or
                    delivery, you can open a dispute from your order page.
                  </p>
                </div>
              </div>
            </section>
          </div>

          <ListingPurchaseCard
            listingId={listing.id}
            unitPrice={listing.price}
            maxQuantity={listing.quantity}
            isAvailable={isAvailable}
            isPackage={isPackage}
          />
        </div>
      </main>
      <MarketplaceFooter />
    </div>
  )
}
