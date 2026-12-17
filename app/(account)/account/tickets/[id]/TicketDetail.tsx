"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { QRCodeSVG } from "qrcode.react"
import { useEffect, useState } from "react"
import { ArrowLeft, Calendar, MapPin, QrCode, ShieldCheck } from "lucide-react"
import BuyerPageShell from "../../../../../components/account/BuyerPageShell"
import ApiErrorNotice from "../../../../../components/ui/ApiErrorNotice"
import Badge, { type BadgeVariant } from "../../../../../components/ui/Badge"
import { buttonStyles } from "../../../../../components/ui/Button"
import ResourceCard from "../../../../../components/ui/ResourceCard"
import { Skeleton } from "../../../../../components/ui/Skeleton"
import {
  useAcceptEventTicketSwapMutation,
  useCancelEventTicketSwapMutation,
  useCreateTicketResaleMutation,
  useCreateEventTicketSwapMutation,
  useGetTicketQuery,
  useGetEventTicketSwapsQuery,
  useDelistTicketResaleMutation,
} from "../../../../../lib/tickets/rtk"

function formatDate(value: string | null): string {
  if (!value) return "Not provided"
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        dateStyle: "full",
        timeStyle: "short",
      }).format(date)
}

function statusVariant(status: string): BadgeVariant {
  const normalized = status.toLowerCase()
  if (normalized === "issued" || normalized === "valid") return "success"
  if (normalized === "redeemed" || normalized === "used") return "violet"
  if (normalized === "cancelled" || normalized === "refunded") return "danger"
  return "neutral"
}

export default function TicketDetail({ ticketId }: { ticketId: string }) {
  const router = useRouter()
  const {
    data: ticket,
    error,
    isLoading,
    refetch,
  } = useGetTicketQuery(ticketId)
  const [createResale, createResaleState] = useCreateTicketResaleMutation()
  const [delistResale, delistResaleState] = useDelistTicketResaleMutation()
  const [createSwap, createSwapState] = useCreateEventTicketSwapMutation()
  const [acceptSwap, acceptSwapState] = useAcceptEventTicketSwapMutation()
  const [cancelSwap, cancelSwapState] = useCancelEventTicketSwapMutation()
  const { data: swapBoard } = useGetEventTicketSwapsQuery(
    ticket?.eventId ?? "",
    {
      skip: !ticket?.eventId,
    },
  )
  const [resalePrice, setResalePrice] = useState("")
  const [desiredTicketTypeId, setDesiredTicketTypeId] = useState("")
  const [swapActionError, setSwapActionError] = useState(false)

  useEffect(() => {
    if (ticket?.swapLocked && swapBoard && !swapBoard.swapWindowOpen) {
      void refetch()
    }
  }, [refetch, swapBoard, ticket?.swapLocked])

  if (isLoading) {
    return (
      <BuyerPageShell eyebrow="Account · Tickets" title="Ticket details">
        <div
          role="status"
          aria-label="Loading ticket"
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]"
        >
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl bg-stage/15" />
        </div>
      </BuyerPageShell>
    )
  }

  if (error || !ticket) {
    return (
      <BuyerPageShell eyebrow="Account · Tickets" title="Ticket details">
        <ApiErrorNotice
          error={error ?? { message: "Ticket details could not be loaded." }}
          fallback="Ticket details could not be loaded."
          onRetry={() => void refetch()}
        />
      </BuyerPageShell>
    )
  }

  const isPrimaryEventTicket = ticket.eventTicketTypeId !== null

  return (
    <BuyerPageShell
      eyebrow="Account · Tickets"
      title={ticket.eventTitle ?? ticket.ticketTypeName ?? "Ticket details"}
      headerAction={
        <Link
          href="/account/tickets"
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          All tickets
        </Link>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ResourceCard>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
                {isPrimaryEventTicket
                  ? "Primary event ticket"
                  : "Marketplace ticket"}
              </p>
              <h2 className="mt-1.5 font-display text-xl font-bold text-ink">
                {ticket.ticketTypeName ?? "Admission"}
              </h2>
            </div>
            <Badge variant={statusVariant(ticket.status)}>
              {ticket.status.replace(/_/g, " ")}
            </Badge>
          </div>

          <dl className="mt-6 grid gap-5 border-t border-dashed border-border pt-5 sm:grid-cols-2">
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <MapPin className="size-3.5" aria-hidden="true" />
                Venue
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {ticket.venue ?? "Not provided"}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <Calendar className="size-3.5" aria-hidden="true" />
                Starts
              </dt>
              <dd className="mt-1 font-mono-data text-sm font-medium text-ink">
                {formatDate(ticket.eventStartsAt)}
              </dd>
            </div>
            {ticket.eventEndsAt ? (
              <div>
                <dt className="text-xs font-medium text-ink-muted">Ends</dt>
                <dd className="mt-1 font-mono-data text-sm font-medium text-ink">
                  {formatDate(ticket.eventEndsAt)}
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs font-medium text-ink-muted">
                Ticket code
              </dt>
              <dd className="mt-1 break-all font-mono-data text-sm font-semibold text-ink">
                {ticket.code}
              </dd>
            </div>
          </dl>

          <p className="mt-6 border-t border-border pt-4 font-mono-data text-xs text-ink-muted">
            Ticket ID: {ticket.id}
          </p>
        </ResourceCard>

        {isPrimaryEventTicket ? (
          <aside className="order-first overflow-hidden rounded-2xl border border-stage-border bg-stage p-6 text-stage-ink lg:order-last">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono-data text-[11px] font-semibold tracking-wider text-lime uppercase">
                Venue Entry Pass
              </p>
              <QrCode className="size-4 text-lime" aria-hidden="true" />
            </div>
            <h2 className="mt-1 font-display text-lg font-bold text-stage-ink">
              Event check-in
            </h2>

            {ticket.checkInToken ? (
              <>
                <div
                  className="mt-4 flex justify-center rounded-2xl bg-white p-5"
                  role="img"
                  aria-label={`Check-in QR code for ${ticket.eventTitle ?? "this event"}`}
                >
                  <QRCodeSVG value={ticket.checkInToken} size={208} />
                </div>
                <p className="mt-4 text-xs leading-relaxed text-stage-muted">
                  Show this code to event staff at the gate. They can also enter
                  the signed token manually if scanning is unavailable.
                </p>
                <details className="mt-4 rounded-xl border border-stage-border bg-stage-elevated p-3">
                  <summary className="cursor-pointer text-xs font-semibold text-lime underline underline-offset-4">
                    Show accessible text token
                  </summary>
                  <textarea
                    aria-label="Signed event check-in token"
                    readOnly
                    rows={4}
                    value={ticket.checkInToken}
                    className="mt-3 w-full resize-y rounded-lg border border-stage-border bg-stage p-2.5 font-mono-data text-xs text-stage-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                  />
                </details>
              </>
            ) : (
              <p className="mt-3 text-sm leading-6 text-stage-muted">
                A signed check-in token was not included in this response. Try
                refreshing the ticket or contact support.
              </p>
            )}
            {ticket.status === "issued" ? (
              <div className="mt-5 border-t border-stage-border pt-5">
                <p className="text-xs font-semibold text-stage-ink">
                  Resell this ticket
                </p>
                {!ticket.swapLocked ? (
                  <>
                    {ticket.eventEndsAt ? (
                      <p className="mt-1 text-xs leading-relaxed text-stage-muted">
                        T+48h payout date:{" "}
                        <span className="font-mono-data text-stage-ink">
                          {formatDate(
                            new Date(
                              new Date(ticket.eventEndsAt).getTime() +
                                48 * 60 * 60 * 1000,
                            ).toISOString(),
                          )}
                        </span>
                      </p>
                    ) : null}
                    <Link
                      href="/seller/payouts/connect"
                      className="mt-3 block text-xs font-semibold text-lime underline underline-offset-4"
                    >
                      Connect or verify Bachs payouts
                    </Link>
                    <form
                      className="mt-3 flex gap-2"
                      onSubmit={async (event) => {
                        event.preventDefault()
                        const price = Number(resalePrice)
                        if (!Number.isInteger(price) || price < 1) return
                        await createResale({
                          ticketId: ticket.id,
                          price,
                        }).unwrap()
                        await refetch()
                      }}
                    >
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={resalePrice}
                        onChange={(event) => setResalePrice(event.target.value)}
                        placeholder="Price in NGN"
                        className="min-h-11 min-w-0 flex-1 rounded-xl border border-stage-border bg-stage-elevated px-3 text-sm text-stage-ink"
                      />
                      <button
                        type="submit"
                        disabled={createResaleState.isLoading}
                        className="min-h-11 rounded-xl bg-lime px-4 text-sm font-semibold text-ink disabled:opacity-60"
                      >
                        List
                      </button>
                    </form>
                    {createResaleState.error ? (
                      <p className="mt-2 text-xs text-red-300">
                        Resale could not be created. Verify the price and Bachs
                        payout account.
                      </p>
                    ) : null}
                    {ticket.resaleLocked ? (
                      <button
                        type="button"
                        disabled={delistResaleState.isLoading}
                        onClick={async () => {
                          await delistResale(ticket.id).unwrap()
                          await refetch()
                        }}
                        className="mt-3 min-h-11 w-full rounded-xl border border-stage-border bg-stage-elevated px-4 text-sm font-semibold text-stage-ink disabled:opacity-60"
                      >
                        Delist from resale
                      </button>
                    ) : null}
                  </>
                ) : (
                  <p className="mt-2 text-xs text-stage-muted">
                    This ticket is locked by an open swap offer. Cancel that
                    offer before reselling.
                  </p>
                )}
                <div className="mt-5 border-t border-stage-border pt-5">
                  <p className="text-xs font-semibold text-stage-ink">
                    Same-event ticket swaps
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stage-muted">
                    Swaps are free. Your replacement ticket and QR code are
                    issued to the other holder immediately.
                  </p>
                  {!ticket.swapLocked &&
                  !ticket.resaleLocked &&
                  swapBoard?.swapWindowOpen ? (
                    <form
                      className="mt-3 space-y-2"
                      onSubmit={async (event) => {
                        event.preventDefault()
                        await createSwap({
                          ticketId: ticket.id,
                          ...(desiredTicketTypeId
                            ? { desiredTicketTypeId }
                            : {}),
                        }).unwrap()
                        setDesiredTicketTypeId("")
                      }}
                    >
                      <label
                        className="block text-xs font-medium text-stage-muted"
                        htmlFor="swap-desired-type"
                      >
                        Want
                      </label>
                      <select
                        id="swap-desired-type"
                        value={desiredTicketTypeId}
                        onChange={(event) =>
                          setDesiredTicketTypeId(event.target.value)
                        }
                        className="min-h-11 w-full rounded-xl border border-stage-border bg-stage-elevated px-3 text-sm text-stage-ink"
                      >
                        <option value="">Any ticket tier</option>
                        {(swapBoard?.ticketTypes ?? []).map((type) => (
                          <option key={type.id} value={type.id}>
                            {type.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        disabled={createSwapState.isLoading || !ticket.eventId}
                        className="min-h-11 w-full rounded-xl border border-stage-border bg-stage-elevated px-4 text-sm font-semibold text-stage-ink disabled:opacity-60"
                      >
                        {createSwapState.isLoading
                          ? "Creating offer…"
                          : "Post free swap offer"}
                      </button>
                    </form>
                  ) : null}
                  {swapBoard && !swapBoard.swapWindowOpen ? (
                    <p className="mt-3 text-xs text-stage-muted">
                      The event&apos;s swap cutoff has passed.
                    </p>
                  ) : null}
                  {createSwapState.error ? (
                    <p role="alert" className="mt-2 text-xs text-red-300">
                      This ticket could not be listed for swapping.
                    </p>
                  ) : null}
                  {swapBoard?.offers.length ? (
                    <ul className="mt-4 space-y-3">
                      {swapBoard.offers.map((offer) => {
                        const matchesDesiredType =
                          !offer.desiredTicketTypeId ||
                          offer.desiredTicketTypeId === ticket.eventTicketTypeId
                        return (
                          <li
                            key={offer.id}
                            className="rounded-xl border border-stage-border bg-stage-elevated p-3"
                          >
                            <p className="text-xs font-semibold text-stage-ink">
                              Have {offer.offeredTicketTypeName} → Want{" "}
                              {offer.desiredTicketTypeName ?? "any tier"}
                            </p>
                            {offer.myTicketId === ticket.id ? (
                              <button
                                type="button"
                                disabled={cancelSwapState.isLoading}
                                onClick={() =>
                                  void cancelSwap(offer.id).unwrap()
                                }
                                className="mt-2 min-h-9 rounded-lg border border-stage-border px-3 text-xs font-semibold text-stage-ink disabled:opacity-60"
                              >
                                Cancel my offer
                              </button>
                            ) : !offer.isMine &&
                              matchesDesiredType &&
                              swapBoard.swapWindowOpen &&
                              !ticket.swapLocked &&
                              !ticket.resaleLocked ? (
                              <button
                                type="button"
                                disabled={acceptSwapState.isLoading}
                                onClick={async () => {
                                  setSwapActionError(false)
                                  try {
                                    const result = await acceptSwap({
                                      offerId: offer.id,
                                      ticketId: ticket.id,
                                    }).unwrap()
                                    const replacementTicket =
                                      result.tickets.find(
                                        (item) =>
                                          item.recipientUserId ===
                                          ticket.buyerId,
                                      )
                                    if (!replacementTicket) {
                                      setSwapActionError(true)
                                      return
                                    }
                                    router.replace(
                                      `/account/tickets/${encodeURIComponent(replacementTicket.id)}`,
                                    )
                                  } catch {
                                    setSwapActionError(true)
                                  }
                                }}
                                className="mt-2 min-h-9 rounded-lg bg-lime px-3 text-xs font-semibold text-ink disabled:opacity-60"
                              >
                                Accept with this ticket
                              </button>
                            ) : null}
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs text-stage-muted">
                      No open swap offers for this event yet.
                    </p>
                  )}
                  {acceptSwapState.error ||
                  cancelSwapState.error ||
                  swapActionError ? (
                    <p role="alert" className="mt-2 text-xs text-red-300">
                      The swap could not be completed. Refresh and check that
                      both tickets are still available.
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </aside>
        ) : (
          <aside className="rounded-2xl border border-stage-border bg-stage p-6 text-stage-ink">
            <div className="flex items-center gap-2 font-mono-data text-[11px] font-semibold tracking-wider text-lime uppercase">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Resale Delivery
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-stage-ink">
              Order & ticket files
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-stage-muted">
              Resale ticket files and delivery confirmations are managed on your
              order page.
            </p>
            {ticket.orderId ? (
              <Link
                href={`/account/purchases/${encodeURIComponent(ticket.orderId)}`}
                className={`${buttonStyles({
                  variant: "stage",
                  size: "md",
                  fullWidth: true,
                })} mt-5`}
              >
                Open order & delivery
              </Link>
            ) : null}
          </aside>
        )}
      </div>
    </BuyerPageShell>
  )
}
