"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  CheckCircle2,
  QrCode,
  RefreshCw,
  Ticket,
  Trash2,
  UserPlus,
  X,
} from "lucide-react"
import OrganizerPageShell from "../../../../../components/organizer/OrganizerPageShell"
import Badge from "../../../../../components/ui/Badge"
import Button, { buttonStyles } from "../../../../../components/ui/Button"
import Dialog from "../../../../../components/ui/Dialog"
import Input from "../../../../../components/ui/Input"
import ResourceCard from "../../../../../components/ui/ResourceCard"
import { Skeleton } from "../../../../../components/ui/Skeleton"
import { useAuth } from "../../../../../lib/auth/useAuth"
import { formatNaira } from "../../../../../lib/money"
import { getApiErrorMessage } from "../../../../../lib/rtk-api"
import {
  useCancelOrganizerEventMutation,
  useCreateOrganizerTicketTypeMutation,
  useGetEventSalesQuery,
  useGetEventStaffInvitationsQuery,
  useGetEventStaffQuery,
  useGetMyOrganizerEventsQuery,
  useInviteEventStaffMutation,
  usePublishOrganizerEventMutation,
  useRemoveEventStaffMutation,
  useRevokeEventStaffInvitationMutation,
  useUpdateOrganizerEventMutation,
  useUpdateOrganizerTicketTypeMutation,
} from "../../../../../lib/organizers/rtk"
import type {
  EventStaff,
  EventStaffInvitation,
  EventStatus,
  EventTicketType,
} from "../../../../../lib/organizers/types"

function toLocalDateTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16)
}

function toIso(value: string): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date)
}

const EVENT_STATUS_VARIANT: Record<EventStatus, "success" | "warning" | "danger" | "neutral"> =
  {
    published: "success",
    draft: "warning",
    cancelled: "danger",
  }

type PendingDestructiveAction =
  | { kind: "remove-staff"; member: EventStaff }
  | { kind: "revoke-invitation"; invitation: EventStaffInvitation }
  | { kind: "cancel-event" }

export default function OrganizerEventManager({
  eventId,
}: {
  eventId: string
}) {
  type EventManagementTab = "details" | "tickets" | "sales" | "staff" | "cancel"
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<EventManagementTab>("details")
  const activeMembership = user?.organizerMemberships.find(
    (membership) =>
      membership.organizerProfileId === user.activeOrganizerProfileId,
  )
  const isFinance = activeMembership?.role === "finance"
  const {
    data: events = [],
    error: eventsError,
    isLoading: eventsLoading,
    refetch: refetchEvents,
  } = useGetMyOrganizerEventsQuery()
  const event = events.find((item) => item.id === eventId)
  const {
    data: sales,
    error: salesError,
    isLoading: salesLoading,
    refetch: refetchSales,
  } = useGetEventSalesQuery(eventId)
  const {
    data: staff = [],
    error: staffError,
    isLoading: staffLoading,
    refetch: refetchStaff,
  } = useGetEventStaffQuery(eventId, { skip: isFinance })
  const {
    data: staffInvitations = [],
    error: staffInvitationsError,
    isLoading: staffInvitationsLoading,
    refetch: refetchStaffInvitations,
  } = useGetEventStaffInvitationsQuery(eventId, { skip: isFinance })

  const [updateEvent, updateEventState] = useUpdateOrganizerEventMutation()
  const [createTicketType, createTicketTypeState] =
    useCreateOrganizerTicketTypeMutation()
  const [updateTicketType, updateTicketTypeState] =
    useUpdateOrganizerTicketTypeMutation()
  const [publishEvent, publishEventState] = usePublishOrganizerEventMutation()
  const [cancelEvent, cancelEventState] = useCancelOrganizerEventMutation()
  const [inviteStaff, inviteStaffState] = useInviteEventStaffMutation()
  const [removeStaff, removeStaffState] = useRemoveEventStaffMutation()
  const [revokeStaffInvitation, revokeStaffInvitationState] =
    useRevokeEventStaffInvitationMutation()

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [venue, setVenue] = useState("")
  const [address, setAddress] = useState("")
  const [startsAt, setStartsAt] = useState("")
  const [endsAt, setEndsAt] = useState("")
  const [ticketName, setTicketName] = useState("")
  const [ticketDescription, setTicketDescription] = useState("")
  const [ticketPrice, setTicketPrice] = useState("")
  const [ticketQuantity, setTicketQuantity] = useState("")
  const [ticketSaleStartsAt, setTicketSaleStartsAt] = useState("")
  const [ticketSaleEndsAt, setTicketSaleEndsAt] = useState("")
  const [ticketMaxPerOrder, setTicketMaxPerOrder] = useState("10")
  const [ticketSplittable, setTicketSplittable] = useState(true)
  const [ticketMinPurchaseQty, setTicketMinPurchaseQty] = useState("1")
  const [ticketAllowOrphan, setTicketAllowOrphan] = useState(true)
  const [ticketStepQty, setTicketStepQty] = useState("1")
  const [ticketMaxPerBuyer, setTicketMaxPerBuyer] = useState("")
  const [staffEmail, setStaffEmail] = useState("")
  const [cancelReason, setCancelReason] = useState("")
  const [resaleEnabled, setResaleEnabled] = useState(false)
  const [resaleMaxPriceBps, setResaleMaxPriceBps] = useState("12000")
  const [resaleCutoffHours, setResaleCutoffHours] = useState("24")
  const [resaleRoyaltyBps, setResaleRoyaltyBps] = useState("0")
  const [notice, setNotice] = useState("")
  const [validationError, setValidationError] = useState("")
  const [savingTicketTypeId, setSavingTicketTypeId] = useState<string | null>(
    null,
  )
  const [pendingAction, setPendingAction] =
    useState<PendingDestructiveAction | null>(null)

  useEffect(() => {
    if (!event) return
    setTitle(event.title)
    setDescription(event.description ?? "")
    setVenue(event.venue)
    setAddress(event.address ?? "")
    setStartsAt(toLocalDateTime(event.startsAt))
    setEndsAt(toLocalDateTime(event.endsAt))
    setResaleEnabled(event.resaleEnabled)
    setResaleMaxPriceBps(String(event.resaleMaxPriceBps))
    setResaleCutoffHours(String(event.resaleCutoffHours))
    setResaleRoyaltyBps(String(event.resaleRoyaltyBps))
  }, [event])

  const resetMutationErrors = () => {
    updateEventState.reset()
    createTicketTypeState.reset()
    updateTicketTypeState.reset()
    publishEventState.reset()
    cancelEventState.reset()
    inviteStaffState.reset()
    removeStaffState.reset()
    revokeStaffInvitationState.reset()
  }

  const saveEvent = async (formEvent: React.FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    const start = toIso(startsAt)
    const end = toIso(endsAt)
    if (
      !event ||
      !title.trim() ||
      !venue.trim() ||
      !start ||
      !end ||
      start >= end
    ) {
      setValidationError("Enter required event details and valid dates.")
      return
    }
    resetMutationErrors()
    setValidationError("")
    setNotice("")
    try {
      await updateEvent({
        eventId,
        input: {
          title: title.trim(),
          description: description.trim() || null,
          venue: venue.trim(),
          address: address.trim() || null,
          startsAt: start,
          endsAt: end,
          resaleEnabled,
          resaleMaxPriceBps: Number(resaleMaxPriceBps),
          resaleCutoffHours: Number(resaleCutoffHours),
          resaleRoyaltyBps: Number(resaleRoyaltyBps),
        },
      }).unwrap()
      setNotice("Event details saved.")
    } catch {
      setNotice("")
    }
  }

  const handlePublish = async () => {
    resetMutationErrors()
    setValidationError("")
    setNotice("")
    try {
      await publishEvent(eventId).unwrap()
      setNotice("Event published.")
    } catch {
      setNotice("")
    }
  }

  const addTicketType = async (formEvent: React.FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    const price = Number(ticketPrice)
    const totalQuantity = Number(ticketQuantity)
    const maxPerOrder = Number(ticketMaxPerOrder)
    const minPurchaseQty = Number(ticketMinPurchaseQty)
    const stepQty = Number(ticketStepQty)
    const maxPerBuyer = ticketMaxPerBuyer.trim()
      ? Number(ticketMaxPerBuyer)
      : null
    const saleStart = ticketSaleStartsAt ? toIso(ticketSaleStartsAt) : null
    const saleEnd = ticketSaleEndsAt ? toIso(ticketSaleEndsAt) : null
    if (
      !ticketName.trim() ||
      !Number.isInteger(price) ||
      price < 1 ||
      !Number.isInteger(totalQuantity) ||
      totalQuantity < 1 ||
      !Number.isInteger(maxPerOrder) ||
      maxPerOrder < 1 ||
      maxPerOrder > 20 ||
      !Number.isInteger(minPurchaseQty) ||
      minPurchaseQty < 1 ||
      minPurchaseQty > maxPerOrder ||
      !Number.isInteger(stepQty) ||
      stepQty < 1 ||
      (maxPerBuyer !== null &&
        (!Number.isInteger(maxPerBuyer) || maxPerBuyer < minPurchaseQty)) ||
      !Number.isInteger(minPurchaseQty) ||
      minPurchaseQty < 1 ||
      minPurchaseQty > maxPerOrder ||
      !Number.isInteger(stepQty) ||
      stepQty < 1 ||
      (maxPerBuyer !== null &&
        (!Number.isInteger(maxPerBuyer) || maxPerBuyer < minPurchaseQty)) ||
      (ticketSaleStartsAt && !saleStart) ||
      (ticketSaleEndsAt && !saleEnd) ||
      (saleStart && saleEnd && saleStart >= saleEnd)
    ) {
      setValidationError(
        "Check the ticket name, whole-naira price, capacity, per-order limit, and sale window.",
      )
      return
    }
    resetMutationErrors()
    setValidationError("")
    setNotice("")
    try {
      await createTicketType({
        eventId,
        input: {
          name: ticketName.trim(),
          price,
          totalQuantity,
          maxPerOrder,
          splittable: ticketSplittable,
          minPurchaseQty,
          allowOrphan: ticketAllowOrphan,
          stepQty,
          maxPerBuyer,
          ...(ticketDescription.trim()
            ? { description: ticketDescription.trim() }
            : {}),
          ...(saleStart ? { saleStartsAt: saleStart } : {}),
          ...(saleEnd ? { saleEndsAt: saleEnd } : {}),
        },
      }).unwrap()
      setTicketName("")
      setTicketDescription("")
      setTicketPrice("")
      setTicketQuantity("")
      setTicketSaleStartsAt("")
      setTicketSaleEndsAt("")
      setTicketMaxPerOrder("10")
      setNotice("General-admission ticket type created.")
    } catch {
      setNotice("")
    }
  }

  const saveTicketType = async (
    formEvent: React.FormEvent<HTMLFormElement>,
    ticketType: EventTicketType,
  ) => {
    formEvent.preventDefault()
    const form = new FormData(formEvent.currentTarget)
    const name = String(form.get("name") ?? "").trim()
    const nextDescription = String(form.get("description") ?? "").trim()
    const priceLocked = (ticketType.soldQuantity ?? 0) > 0
    const rawPrice = form.get("price")
    const price =
      priceLocked || rawPrice === null ? ticketType.price : Number(rawPrice)
    const totalQuantity = Number(form.get("totalQuantity"))
    const maxPerOrder = Number(form.get("maxPerOrder"))
    const saleStartValue = String(form.get("saleStartsAt") ?? "")
    const saleEndValue = String(form.get("saleEndsAt") ?? "")
    const saleStart = saleStartValue ? toIso(saleStartValue) : null
    const saleEnd = saleEndValue ? toIso(saleEndValue) : null
    const active = form.get("active") === "on"
    const splittable = form.get("splittable") === "on"
    const allowOrphan = form.get("allowOrphan") === "on"
    const minPurchaseQty = Number(form.get("minPurchaseQty"))
    const stepQty = Number(form.get("stepQty"))
    const maxPerBuyerValue = String(form.get("maxPerBuyer") ?? "").trim()
    const maxPerBuyer = maxPerBuyerValue ? Number(maxPerBuyerValue) : null
    const minimumCapacity =
      (ticketType.soldQuantity ?? 0) + (ticketType.reservedQuantity ?? 0)
    if (
      !name ||
      !Number.isInteger(price) ||
      price < 1 ||
      !Number.isInteger(totalQuantity) ||
      totalQuantity < minimumCapacity ||
      !Number.isInteger(maxPerOrder) ||
      maxPerOrder < 1 ||
      maxPerOrder > 20 ||
      (saleStartValue && !saleStart) ||
      (saleEndValue && !saleEnd) ||
      (saleStart && saleEnd && saleStart >= saleEnd)
    ) {
      setValidationError(
        `Check this ticket type's values. Capacity cannot be below ${minimumCapacity} sold or reserved tickets.`,
      )
      return
    }
    resetMutationErrors()
    setValidationError("")
    setNotice("")
    setSavingTicketTypeId(ticketType.id)
    try {
      await updateTicketType({
        eventId,
        ticketTypeId: ticketType.id,
        input: {
          name,
          description: nextDescription || null,
          ...(priceLocked || rawPrice === null ? {} : { price }),
          totalQuantity,
          maxPerOrder,
          active,
          splittable,
          minPurchaseQty,
          allowOrphan,
          stepQty,
          maxPerBuyer,
          saleStartsAt: saleStart,
          saleEndsAt: saleEnd,
        },
      }).unwrap()
      setNotice(`${name} ticket type saved.`)
    } catch {
      setNotice("")
    } finally {
      setSavingTicketTypeId(null)
    }
  }

  const assign = async (formEvent: React.FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    const email = staffEmail.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setValidationError("Enter a valid email address.")
      return
    }
    resetMutationErrors()
    setValidationError("")
    setNotice("")
    try {
      await inviteStaff({ eventId, email }).unwrap()
      setStaffEmail("")
      setNotice(
        "Invitation sent. Staff access starts after the invite is accepted.",
      )
    } catch {
      setNotice("")
    }
  }

  const requestCancel = (formEvent: React.FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    if (!cancelReason.trim()) {
      setValidationError("A cancellation reason is required.")
      return
    }
    setValidationError("")
    setPendingAction({ kind: "cancel-event" })
  }

  const confirmDestructiveAction = async () => {
    if (!pendingAction) return
    resetMutationErrors()
    setValidationError("")
    setNotice("")
    try {
      if (pendingAction.kind === "remove-staff") {
        await removeStaff({
          eventId,
          staffUserId: pendingAction.member.userId,
        }).unwrap()
        setNotice("Staff member access removed.")
      } else if (pendingAction.kind === "revoke-invitation") {
        await revokeStaffInvitation({
          eventId,
          invitationId: pendingAction.invitation.id,
        }).unwrap()
        setNotice("Staff invitation revoked.")
      } else if (pendingAction.kind === "cancel-event") {
        const result = await cancelEvent({
          eventId,
          reason: cancelReason.trim(),
        }).unwrap()
        setNotice(
          `Event cancelled. ${result.cancelledPendingOrders} unpaid reservation(s) released. ${result.paidOrdersRequireRefund} paid order(s) require a separate refund.`,
        )
        setCancelReason("")
      }
      setPendingAction(null)
    } catch {
      setNotice("")
      setPendingAction(null)
    }
  }

  if (eventsLoading) {
    return (
      <OrganizerPageShell eyebrow="Organizer" title="Event management">
        <div className="space-y-4">
          <p role="status" className="sr-only">
            Loading event…
          </p>
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </OrganizerPageShell>
    )
  }

  if (eventsError || !event) {
    return (
      <OrganizerPageShell eyebrow="Organizer" title="Event management">
        <ResourceCard>
          <p
            role="alert"
            className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
          >
            {getApiErrorMessage(
              eventsError,
              "This event could not be found in your organizer account.",
            )}
          </p>
          <Button
            variant="primary"
            className="mt-4"
            onClick={() => void refetchEvents()}
          >
            Try again
          </Button>
        </ResourceCard>
      </OrganizerPageShell>
    )
  }

  const mutationErrors = [
    { key: "update-event", error: updateEventState.error },
    { key: "create-ticket-type", error: createTicketTypeState.error },
    { key: "update-ticket-type", error: updateTicketTypeState.error },
    { key: "publish-event", error: publishEventState.error },
    { key: "cancel-event", error: cancelEventState.error },
    { key: "invite-staff", error: inviteStaffState.error },
    { key: "remove-staff", error: removeStaffState.error },
    { key: "revoke-invitation", error: revokeStaffInvitationState.error },
  ].filter((entry) => Boolean(entry.error))

  if (isFinance) {
    return (
      <OrganizerPageShell
        eyebrow="Organizer · Finance"
        title={event.title}
        headerAction={
          <Link
            href="/organizer/events"
            className={buttonStyles({ variant: "secondary", size: "sm" })}
          >
            All events
          </Link>
        }
      >
        {salesError ? (
          <ResourceCard>
            <p
              role="alert"
              className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
            >
              {getApiErrorMessage(salesError, "Sales could not be loaded.")}
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => void refetchSales()}
            >
              Try again
            </Button>
          </ResourceCard>
        ) : salesLoading || !sales ? (
          <div className="space-y-4">
            <p role="status" className="sr-only">
              Loading sales summary…
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            <ResourceCard>
              <p className="font-mono-data text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Paid orders
              </p>
              <p className="mt-2 font-mono-data text-2xl font-bold text-ink">
                {sales.paidOrderCount}
              </p>
            </ResourceCard>
            <ResourceCard>
              <p className="font-mono-data text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Tickets sold
              </p>
              <p className="mt-2 font-mono-data text-2xl font-bold text-ink">
                {sales.ticketsSold}
              </p>
            </ResourceCard>
            <ResourceCard>
              <p className="font-mono-data text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Gross sales
              </p>
              <p className="mt-2 font-mono-data text-2xl font-bold text-ink">
                {formatNaira(sales.grossSales)}
              </p>
            </ResourceCard>
            <ResourceCard className="sm:col-span-3">
              <h2 className="font-display text-lg font-bold text-ink">
                Ticket sales
              </h2>
              <ul className="mt-3 divide-y divide-border">
                {sales.ticketTypes.map((ticketType) => (
                  <li
                    key={ticketType.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <span className="font-medium text-ink-secondary">
                      {ticketType.name}
                    </span>
                    <span className="font-mono-data font-semibold text-ink">
                      {ticketType.soldQuantity} / {ticketType.totalQuantity}
                    </span>
                  </li>
                ))}
              </ul>
            </ResourceCard>
          </div>
        )}
      </OrganizerPageShell>
    )
  }

  const statusVariant = EVENT_STATUS_VARIANT[event.status] ?? "neutral"
  const isConfirmingDestructive =
    removeStaffState.isLoading ||
    revokeStaffInvitationState.isLoading ||
    cancelEventState.isLoading
  const tabs: Array<{
    id: EventManagementTab
    label: string
    panelId: string
  }> = [
      { id: "details", label: "Event details", panelId: "details" },
      { id: "tickets", label: "Tickets", panelId: "ticket-types" },
      { id: "sales", label: "Sales", panelId: "sales" },
      { id: "staff", label: "Check-in staff", panelId: "staff" },
      ...(event.status !== "cancelled"
        ? [
            {
              id: "cancel" as const,
              label: "Cancel event",
              panelId: "cancel",
            },
          ]
        : []),
    ]

  const handleTabKeyDown = (
    input: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null
    if (input.key === "ArrowRight") nextIndex = (index + 1) % tabs.length
    if (input.key === "ArrowLeft")
      nextIndex = (index - 1 + tabs.length) % tabs.length
    if (input.key === "Home") nextIndex = 0
    if (input.key === "End") nextIndex = tabs.length - 1
    if (nextIndex === null) return

    input.preventDefault()
    const nextTab = tabs[nextIndex]
    setActiveTab(nextTab.id)
    document.getElementById(`event-tab-${nextTab.id}`)?.focus()
  }

  return (
    <OrganizerPageShell
      eyebrow="Organizer · Event"
      title={event.title}
      headerAction={
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/organizer/events/${encodeURIComponent(eventId)}/check-in`}
            className={buttonStyles({ variant: "primary", size: "sm" })}
          >
            <QrCode className="size-4" aria-hidden="true" />
            <span>Open check-in</span>
          </Link>
          <Link
            href="/organizer/events"
            className={buttonStyles({ variant: "secondary", size: "sm" })}
          >
            All events
          </Link>
        </div>
      }
    >
      {notice ? (
        <div
          role="status"
          className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-success"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notice"
            className="rounded-md p-1 hover:bg-white/50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {validationError ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
        >
          {validationError}
        </p>
      ) : null}

      {mutationErrors.map((entry) => (
        <p
          key={entry.key}
          role="alert"
          className="mb-4 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
        >
          {getApiErrorMessage(
            entry.error,
            "The requested event change failed.",
          )}
        </p>
      ))}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stage-border bg-stage p-5 text-stage-ink">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={statusVariant} className="capitalize">
            {event.status}
          </Badge>
          <span className="text-sm text-stage-muted">
            {event.venue} · {formatDate(event.startsAt)}
          </span>
        </div>
        {event.status === "draft" ? (
          <Button
            variant="stage"
            disabled={
              !event.ticketTypes?.some((ticketType) => ticketType.active) ||
              publishEventState.isLoading
            }
            onClick={() => void handlePublish()}
          >
            {publishEventState.isLoading ? "Publishing…" : "Publish event"}
          </Button>
        ) : null}
      </div>

      <div className="grid gap-6">
        <div
          role="tablist"
          aria-label="Event management sections"
          className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-card p-1.5"
        >
          {tabs.map((tab, index) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                id={`event-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={tab.panelId}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(input) => handleTabKeyDown(input, index)}
                className={`shrink-0 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet ${
                  active
                    ? "bg-ink text-stage-ink"
                    : tab.id === "cancel"
                      ? "text-danger hover:bg-danger-soft"
                      : "text-ink-secondary hover:bg-subtle hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <section
          id="details"
          role="tabpanel"
          aria-labelledby="event-tab-details"
          hidden={activeTab !== "details"}
        >
          <ResourceCard>
            <h2 className="font-display text-lg font-bold text-ink">
              Event details
            </h2>
            <form
              onSubmit={saveEvent}
              className="mt-4 grid gap-4 sm:grid-cols-2"
            >
              <Input
                label="Event name"
                required
                disabled={event.status === "cancelled"}
                maxLength={200}
                containerClassName="sm:col-span-2"
                value={title}
                onChange={(input) => setTitle(input.target.value)}
              />
              <Input
                label="Venue"
                required
                disabled={event.status === "cancelled"}
                maxLength={200}
                value={venue}
                onChange={(input) => setVenue(input.target.value)}
              />
              <Input
                label="Address"
                disabled={event.status === "cancelled"}
                maxLength={300}
                value={address}
                onChange={(input) => setAddress(input.target.value)}
              />
              <label className="flex min-h-11 items-center gap-3 rounded-xl border border-border px-3 text-sm font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={resaleEnabled}
                  disabled={event.status === "cancelled"}
                  onChange={(input) => setResaleEnabled(input.target.checked)}
                />
                Enable ticket resale
              </label>
              <Input
                label="Max resale price (basis points, 12000 = 120%)"
                type="number"
                min={10000}
                max={12000}
                disabled={!resaleEnabled || event.status === "cancelled"}
                value={resaleMaxPriceBps}
                onChange={(input) => setResaleMaxPriceBps(input.target.value)}
              />
              <Input
                label="Resale cutoff hours before start"
                type="number"
                min={0}
                disabled={!resaleEnabled || event.status === "cancelled"}
                value={resaleCutoffHours}
                onChange={(input) => setResaleCutoffHours(input.target.value)}
              />
              <Input
                label="Organizer resale royalty (basis points)"
                type="number"
                min={0}
                max={300}
                disabled={!resaleEnabled || event.status === "cancelled"}
                value={resaleRoyaltyBps}
                onChange={(input) => setResaleRoyaltyBps(input.target.value)}
              />
              <Input
                label="Starts at"
                required
                disabled={event.status === "cancelled"}
                type="datetime-local"
                value={startsAt}
                onChange={(input) => setStartsAt(input.target.value)}
              />
              <Input
                label="Ends at"
                required
                disabled={event.status === "cancelled"}
                type="datetime-local"
                value={endsAt}
                onChange={(input) => setEndsAt(input.target.value)}
              />
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="event-details-description"
                  className="block text-xs font-semibold text-ink"
                >
                  Description
                </label>
                <textarea
                  id="event-details-description"
                  disabled={event.status === "cancelled"}
                  rows={3}
                  value={description}
                  onChange={(input) => setDescription(input.target.value)}
                  className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted"
                />
              </div>
              <Button
                type="submit"
                variant="secondary"
                disabled={
                  event.status === "cancelled" || updateEventState.isLoading
                }
                className="sm:justify-self-start"
              >
                {updateEventState.isLoading ? "Saving…" : "Save event details"}
              </Button>
            </form>
          </ResourceCard>
        </section>

        <section
          id="ticket-types"
          role="tabpanel"
          aria-labelledby="event-tab-tickets"
          hidden={activeTab !== "tickets"}
        >
          <ResourceCard>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Ticket inventory and sale windows
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  General admission only. Prices are whole NGN amounts.
                </p>
              </div>
              {event.ticketTypes?.length ? (
                <Badge variant="violet" mono>
                  <Ticket className="size-3" aria-hidden="true" />
                  <span>{event.ticketTypes.length} ticket type(s)</span>
                </Badge>
              ) : null}
            </div>

            <div className="mt-5 space-y-4">
              {event.ticketTypes?.map((ticketType) => (
                <TicketTypeEditor
                  key={`${ticketType.id}-${ticketType.updatedAt ?? ticketType.totalQuantity}-${ticketType.price}-${String(ticketType.active)}`}
                  ticketType={ticketType}
                  disabled={event.status === "cancelled"}
                  isSaving={
                    updateTicketTypeState.isLoading &&
                    savingTicketTypeId === ticketType.id
                  }
                  onSubmit={(form) => void saveTicketType(form, ticketType)}
                />
              ))}
              {!event.ticketTypes?.length ? (
                <p className="rounded-xl border border-dashed border-border bg-canvas p-4 text-sm text-ink-secondary">
                  Add at least one active ticket type before publishing.
                </p>
              ) : null}
            </div>

            {event.status !== "cancelled" ? (
              <form
                onSubmit={addTicketType}
                className="mt-6 grid gap-4 border-t border-border pt-6 sm:grid-cols-2"
              >
                <h3 className="font-display text-base font-bold text-ink sm:col-span-2">
                  Add general-admission ticket type
                </h3>
                <Input
                  label="Name"
                  required
                  maxLength={120}
                  value={ticketName}
                  onChange={(input) => setTicketName(input.target.value)}
                />
                <Input
                  label="Price (NGN)"
                  required
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  className="font-mono-data"
                  value={ticketPrice}
                  onChange={(input) => setTicketPrice(input.target.value)}
                />
                <Input
                  label="Total quantity"
                  required
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  className="font-mono-data"
                  value={ticketQuantity}
                  onChange={(input) => setTicketQuantity(input.target.value)}
                />
                <Input
                  label="Max per order"
                  required
                  type="number"
                  min={1}
                  max={20}
                  step={1}
                  inputMode="numeric"
                  className="font-mono-data"
                  value={ticketMaxPerOrder}
                  onChange={(input) => setTicketMaxPerOrder(input.target.value)}
                />
                <Input
                  label="Minimum purchase quantity"
                  required
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={ticketMinPurchaseQty}
                  onChange={(input) => setTicketMinPurchaseQty(input.target.value)}
                />
                <Input
                  label="Quantity step"
                  required
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={ticketStepQty}
                  onChange={(input) => setTicketStepQty(input.target.value)}
                />
                <Input
                  label="Maximum per buyer (optional)"
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={ticketMaxPerBuyer}
                  onChange={(input) => setTicketMaxPerBuyer(input.target.value)}
                />
                <label className="flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-card px-3 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={ticketSplittable}
                    onChange={(input) => setTicketSplittable(input.target.checked)}
                  />
                  Allow partial pack purchases
                </label>
                <label className="flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-card px-3 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={ticketAllowOrphan}
                    onChange={(input) => setTicketAllowOrphan(input.target.checked)}
                  />
                  Allow leaving one admit
                </label>
                <Input
                  label="Sale starts (optional)"
                  type="datetime-local"
                  value={ticketSaleStartsAt}
                  onChange={(input) =>
                    setTicketSaleStartsAt(input.target.value)
                  }
                />
                <Input
                  label="Sale ends (optional)"
                  type="datetime-local"
                  value={ticketSaleEndsAt}
                  onChange={(input) => setTicketSaleEndsAt(input.target.value)}
                />
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="new-ticket-description"
                    className="block text-xs font-semibold text-ink"
                  >
                    Description (optional)
                  </label>
                  <textarea
                    id="new-ticket-description"
                    rows={2}
                    value={ticketDescription}
                    onChange={(input) =>
                      setTicketDescription(input.target.value)
                    }
                    className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2 text-sm text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet"
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={createTicketTypeState.isLoading}
                  className="sm:justify-self-start"
                >
                  {createTicketTypeState.isLoading
                    ? "Adding…"
                    : "Add ticket type"}
                </Button>
              </form>
            ) : null}
          </ResourceCard>
        </section>

        <section
          id="sales"
          role="tabpanel"
          aria-labelledby="event-tab-sales"
          hidden={activeTab !== "sales"}
        >
          <ResourceCard>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Sales summary
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Paid-order totals in whole NGN amounts.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void refetchSales()}
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                <span>Refresh sales</span>
              </Button>
            </div>
            {salesError ? (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
              >
                {getApiErrorMessage(salesError, "Sales are unavailable.")}
              </p>
            ) : salesLoading ? (
              <p role="status" className="mt-4 text-sm text-ink-secondary">
                Loading sales…
              </p>
            ) : sales ? (
              <>
                <dl className="mt-5 grid gap-3 sm:grid-cols-3">
                  <Summary label="Paid orders" value={sales.paidOrderCount} />
                  <Summary label="Tickets sold" value={sales.ticketsSold} />
                  <Summary
                    label="Gross sales"
                    value={formatNaira(sales.grossSales)}
                  />
                </dl>
                <div className="mt-5 overflow-x-auto rounded-xl border border-border">
                  <table className="w-full min-w-[36rem] text-left text-sm">
                    <thead className="border-b border-border bg-subtle font-mono-data text-[11px] font-semibold text-ink-muted uppercase">
                      <tr>
                        <th scope="col" className="px-4 py-3">
                          Ticket type
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Price
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Sold
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Reserved
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Available
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-card">
                      {sales.ticketTypes.map((ticketType) => (
                        <tr key={ticketType.id} className="text-ink-secondary">
                          <td className="px-4 py-3 font-medium text-ink">
                            {ticketType.name}
                          </td>
                          <td className="px-4 py-3 text-right font-mono-data text-ink">
                            {formatNaira(ticketType.price)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono-data">
                            {ticketType.soldQuantity ?? 0}
                          </td>
                          <td className="px-4 py-3 text-right font-mono-data">
                            {ticketType.reservedQuantity ?? 0}
                          </td>
                          <td className="px-4 py-3 text-right font-mono-data font-semibold text-ink">
                            {ticketType.availableQuantity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : null}
          </ResourceCard>
        </section>

        <section
          id="staff"
          role="tabpanel"
          aria-labelledby="event-tab-staff"
          hidden={activeTab !== "staff"}
        >
          <ResourceCard>
            <h2 className="font-display text-lg font-bold text-ink">
              Check-in staff
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Invite someone by email. The one-time link is valid for up to
              seven days and access ends with this event.
            </p>
            <form
              onSubmit={assign}
              className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-end"
            >
              <div className="min-w-0 flex-1">
                <label htmlFor="event-staff-email" className="sr-only">
                  Staff email
                </label>
                <input
                  id="event-staff-email"
                  required
                  type="email"
                  value={staffEmail}
                  onChange={(input) => setStaffEmail(input.target.value)}
                  placeholder="name@example.com"
                  className="min-h-11 w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet sm:text-sm"
                />
              </div>
              <Button type="submit" disabled={inviteStaffState.isLoading}>
                <UserPlus className="size-4" aria-hidden="true" />
                <span>
                  {inviteStaffState.isLoading ? "Sending…" : "Send invitation"}
                </span>
              </Button>
            </form>

            {staffError || staffInvitationsError ? (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
              >
                {getApiErrorMessage(
                  staffError ?? staffInvitationsError,
                  "Staff could not be loaded.",
                )}
              </p>
            ) : staffLoading ? (
              <p role="status" className="mt-4 text-sm text-ink-secondary">
                Loading staff…
              </p>
            ) : staff.length ? (
              <ul className="mt-4 divide-y divide-border">
                {staff.map((member) => (
                  <li
                    key={member.userId}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="break-all text-sm font-semibold text-ink">
                        {[member.firstName, member.lastName]
                          .filter(Boolean)
                          .join(" ") || member.userId}
                      </p>
                      <p className="break-all text-xs text-ink-secondary">
                        {member.email ?? member.userId}
                      </p>
                      <p className="mt-1 font-mono-data text-[11px] text-ink-muted">
                        Access expires {formatDate(member.expiresAt)}
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={removeStaffState.isLoading}
                      onClick={() =>
                        setPendingAction({ kind: "remove-staff", member })
                      }
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-ink-secondary">
                No check-in staff assigned.
              </p>
            )}

            <h3 className="mt-6 font-display text-sm font-bold text-ink">
              Pending invitations
            </h3>
            {staffInvitationsLoading ? (
              <p role="status" className="mt-2 text-sm text-ink-secondary">
                Loading invitations…
              </p>
            ) : staffInvitations.length ? (
              <ul className="mt-2 divide-y divide-border">
                {staffInvitations.map((invitation) => (
                  <li
                    key={invitation.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="break-all text-sm font-semibold text-ink">
                        {invitation.email}
                      </p>
                      <p className="mt-1 font-mono-data text-[11px] text-ink-muted">
                        Expires {formatDate(invitation.expiresAt)}
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={revokeStaffInvitationState.isLoading}
                      onClick={() =>
                        setPendingAction({
                          kind: "revoke-invitation",
                          invitation,
                        })
                      }
                    >
                      Revoke
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-secondary">
                No pending staff invitations.
              </p>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="mt-3"
              onClick={() => {
                void refetchStaff()
                void refetchStaffInvitations()
              }}
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              <span>Refresh staff list</span>
            </Button>
          </ResourceCard>
        </section>

        {event.status !== "cancelled" ? (
          <section
            id="cancel"
            role="tabpanel"
            aria-labelledby="event-tab-cancel"
            hidden={activeTab !== "cancel"}
          >
            <ResourceCard className="border-danger-border/60">
              <h2 className="font-display text-lg font-bold text-danger">
                Cancel event
              </h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">
                Cancellation releases unpaid reservations and notifies paid
                buyers, but it does not start refunds. If active ticket
                checkouts block cancellation, retry after their reservations
                expire.
              </p>
              <form onSubmit={requestCancel} className="mt-4 space-y-3">
                <label
                  htmlFor="event-cancellation-reason"
                  className="block text-xs font-semibold text-ink"
                >
                  Reason
                </label>
                <textarea
                  id="event-cancellation-reason"
                  required
                  maxLength={1000}
                  rows={3}
                  value={cancelReason}
                  onChange={(input) => setCancelReason(input.target.value)}
                  className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet"
                />
                <Button
                  type="submit"
                  variant="danger"
                  disabled={cancelEventState.isLoading}
                >
                  {cancelEventState.isLoading ? "Cancelling…" : "Cancel event"}
                </Button>
              </form>
            </ResourceCard>
          </section>
        ) : null}
      </div>

      <Dialog
        open={pendingAction !== null}
        onClose={() => {
          if (!isConfirmingDestructive) setPendingAction(null)
        }}
        dismissible={!isConfirmingDestructive}
        title={
          pendingAction?.kind === "remove-staff"
            ? "Remove check-in staff?"
            : pendingAction?.kind === "revoke-invitation"
              ? "Revoke staff invitation?"
              : "Cancel this event?"
        }
        description={
          pendingAction?.kind === "remove-staff"
            ? `Remove ${pendingAction.member.email ?? pendingAction.member.userId} from gate check-in for ${event.title}.`
            : pendingAction?.kind === "revoke-invitation"
              ? `Invalidate the pending invitation sent to ${pendingAction.invitation.email}.`
              : "This permanently cancels the event, notifies paid buyers, and releases unpaid reservations."
        }
      >
        <div className="space-y-4">
          {pendingAction?.kind === "cancel-event" ? (
            <div className="rounded-xl border border-danger-border bg-danger-soft p-3.5 text-xs text-danger">
              <p className="font-semibold">Recorded cancellation reason</p>
              <p className="mt-1 wrap-break-word">{cancelReason.trim()}</p>
            </div>
          ) : null}
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button
              variant="secondary"
              disabled={isConfirmingDestructive}
              onClick={() => setPendingAction(null)}
            >
              Keep unchanged
            </Button>
            <Button
              variant="danger"
              disabled={isConfirmingDestructive}
              onClick={() => void confirmDestructiveAction()}
            >
              {isConfirmingDestructive
                ? "Processing…"
                : pendingAction?.kind === "remove-staff"
                  ? "Confirm removal"
                  : pendingAction?.kind === "revoke-invitation"
                    ? "Confirm revocation"
                    : "Confirm cancellation"}
            </Button>
          </div>
        </div>
      </Dialog>
    </OrganizerPageShell>
  )
}

function Summary({
  label,
  value,
}: {
  label: string
  value: string | number
}) {
  return (
    <div className="rounded-xl border border-border bg-canvas p-4">
      <dt className="font-mono-data text-[11px] font-semibold text-ink-muted uppercase">
        {label}
      </dt>
      <dd className="mt-1.5 font-mono-data text-xl font-bold text-ink">
        {value}
      </dd>
    </div>
  )
}

function TicketTypeEditor({
  ticketType,
  disabled,
  isSaving,
  onSubmit,
}: {
  ticketType: EventTicketType
  disabled: boolean
  isSaving: boolean
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-border bg-canvas p-5"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-ink">
            {ticketType.name}
          </h3>
          <p className="mt-1 font-mono-data text-xs text-ink-secondary">
            {ticketType.soldQuantity ?? 0} sold ·{" "}
            {ticketType.reservedQuantity ?? 0} reserved ·{" "}
            {ticketType.availableQuantity} available
          </p>
        </div>
        <Badge variant={ticketType.active ? "success" : "neutral"}>
          {ticketType.active ? "Active" : "Inactive"}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-xs font-semibold text-ink">
          <span>Name</span>
          <input
            name="name"
            required
            maxLength={120}
            defaultValue={ticketType.name}
            disabled={disabled}
            className="min-h-10 w-full rounded-xl border border-border-strong bg-card px-3 py-2 text-sm font-normal text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-violet disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted"
          />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-ink">
          <span>Price (NGN)</span>
          <input
            name="price"
            required
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            defaultValue={ticketType.price}
            disabled={disabled || (ticketType.soldQuantity ?? 0) > 0}
            className="min-h-10 w-full rounded-xl border border-border-strong bg-card px-3 py-2 font-mono-data text-sm font-normal text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-violet disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted"
          />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-ink">
          <span>Total quantity</span>
          <input
            name="totalQuantity"
            required
            type="number"
            min={
              (ticketType.soldQuantity ?? 0) +
              (ticketType.reservedQuantity ?? 0)
            }
            step={1}
            inputMode="numeric"
            defaultValue={ticketType.totalQuantity}
            disabled={disabled}
            className="min-h-10 w-full rounded-xl border border-border-strong bg-card px-3 py-2 font-mono-data text-sm font-normal text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-violet disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted"
          />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-ink">
          <span>Max per order</span>
          <input
            name="maxPerOrder"
            required
            type="number"
            min={1}
            max={20}
            step={1}
            inputMode="numeric"
            defaultValue={ticketType.maxPerOrder}
            disabled={disabled}
            className="min-h-10 w-full rounded-xl border border-border-strong bg-card px-3 py-2 font-mono-data text-sm font-normal text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-violet disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted"
          />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-ink">
          <span>Minimum purchase quantity</span>
          <input
            name="minPurchaseQty"
            required
            type="number"
            min={1}
            step={1}
            defaultValue={ticketType.minPurchaseQty}
            disabled={disabled}
            className="min-h-10 w-full rounded-xl border border-border-strong bg-card px-3 py-2 font-mono-data text-sm font-normal text-ink"
          />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-ink">
          <span>Quantity step</span>
          <input
            name="stepQty"
            required
            type="number"
            min={1}
            step={1}
            defaultValue={ticketType.stepQty}
            disabled={disabled}
            className="min-h-10 w-full rounded-xl border border-border-strong bg-card px-3 py-2 font-mono-data text-sm font-normal text-ink"
          />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-ink">
          <span>Maximum per buyer</span>
          <input
            name="maxPerBuyer"
            type="number"
            min={1}
            step={1}
            defaultValue={ticketType.maxPerBuyer ?? ""}
            disabled={disabled}
            className="min-h-10 w-full rounded-xl border border-border-strong bg-card px-3 py-2 font-mono-data text-sm font-normal text-ink"
          />
        </label>
        <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
          <input
            name="splittable"
            type="checkbox"
            defaultChecked={ticketType.splittable}
            disabled={disabled}
            className="size-4 accent-violet"
          />
          <span>Allow partial pack purchases</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
          <input
            name="allowOrphan"
            type="checkbox"
            defaultChecked={ticketType.allowOrphan}
            disabled={disabled}
            className="size-4 accent-violet"
          />
          <span>Allow leaving one admit</span>
        </label>
        <label className="block space-y-1 text-xs font-semibold text-ink">
          <span>Sale starts</span>
          <input
            name="saleStartsAt"
            type="datetime-local"
            defaultValue={
              ticketType.saleStartsAt
                ? toLocalDateTime(ticketType.saleStartsAt)
                : ""
            }
            disabled={disabled}
            className="min-h-10 w-full rounded-xl border border-border-strong bg-card px-3 py-2 text-sm font-normal text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-violet disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted"
          />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-ink">
          <span>Sale ends</span>
          <input
            name="saleEndsAt"
            type="datetime-local"
            defaultValue={
              ticketType.saleEndsAt
                ? toLocalDateTime(ticketType.saleEndsAt)
                : ""
            }
            disabled={disabled}
            className="min-h-10 w-full rounded-xl border border-border-strong bg-card px-3 py-2 text-sm font-normal text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-violet disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted"
          />
        </label>
        <label className="block space-y-1 text-xs font-semibold text-ink sm:col-span-2">
          <span>Description</span>
          <textarea
            name="description"
            rows={2}
            defaultValue={ticketType.description ?? ""}
            disabled={disabled}
            className="w-full rounded-xl border border-border-strong bg-card px-3 py-2 text-sm font-normal text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-violet disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted"
          />
        </label>
        <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
          <input
            name="active"
            type="checkbox"
            defaultChecked={ticketType.active}
            disabled={disabled}
            className="size-4 accent-violet"
          />
          <span>Ticket type active</span>
        </label>
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          disabled={disabled || isSaving}
          className="sm:justify-self-end"
        >
          {isSaving ? "Saving…" : "Save ticket type"}
        </Button>
      </div>
    </form>
  )
}
