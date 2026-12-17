"use client"

import Link from "next/link"
import { Suspense, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, ArrowRight, Ticket } from "lucide-react"
import Header from "../../../../../components/ui/Header"
import Badge from "../../../../../components/ui/Badge"
import Button, { buttonStyles } from "../../../../../components/ui/Button"
import EmptyState from "../../../../../components/ui/EmptyState"
import { Skeleton } from "../../../../../components/ui/Skeleton"
import {
  computePrimaryOrderFeeBreakdown,
  formatNaira,
} from "../../../../../lib/money"
import { getApiErrorMessage } from "../../../../../lib/rtk-api"
import { useAuth } from "../../../../../lib/auth/useAuth"
import { createIdempotencyKey } from "../../../../../lib/api/device"
import { useGetPublicOrganizerEventQuery } from "../../../../../lib/organizers/rtk"
import { useSubmitCheckoutMutation } from "../../../../../lib/orders/rtk"
import CheckoutProgressHeader from "../../_components/CheckoutProgressHeader"
import CheckoutOrderSummary from "../../_components/CheckoutOrderSummary"
import CheckoutContactStep from "../../_components/CheckoutContactStep"
import type { CheckoutIdType } from "../../_components/CheckoutIdentityDetails"

const STEPS = ["Review", "Contact Details"] as const

function normalizeNigerianPhone(value: string): string {
  const digits = value.replace(/\D/g, "")
  if (digits.startsWith("234")) return `+${digits}`
  if (digits.startsWith("0")) return `+234${digits.slice(1)}`
  return `+234${digits}`
}

function isValidDateOfBirth(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  )
}

function EventCheckoutContent({ eventId }: { eventId: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const ticketTypeId = searchParams.get("ticketTypeId") ?? ""
  const quantityValue = Number(searchParams.get("qty") ?? "1")
  const [quantityInput, setQuantityInput] = useState(() =>
    String(
      Number.isInteger(quantityValue) && quantityValue > 0 ? quantityValue : 1,
    ),
  )
  const {
    data: event,
    error: eventError,
    isLoading,
  } = useGetPublicOrganizerEventQuery(eventId)
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const [submitCheckout] = useSubmitCheckoutMutation()
  const [step, setStep] = useState<0 | 1>(0)
  const [loading, setLoading] = useState(false)
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [idType, setIdType] = useState<CheckoutIdType | "">("")
  const [idNumber, setIdNumber] = useState("")
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [identityConsent, setIdentityConsent] = useState(false)
  const [identityRequired, setIdentityRequired] = useState(false)
  const [accountKycRequired, setAccountKycRequired] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState("")
  const idempotencyKey = useRef<string | null>(null)

  const ticketType = event?.ticketTypes?.find(
    (type) => type.id === ticketTypeId,
  )
  const maxQuantity = ticketType
    ? (
        ticketType.splittable
          ? Math.min(ticketType.availableQuantity, ticketType.maxPerOrder)
          : (
              ticketType.availableQuantity === ticketType.totalQuantity
                ? ticketType.totalQuantity
                : 0
            )
      )
    : 0
  const parsedQuantity = Number(quantityInput)
  const quantityCandidate =
    Number.isInteger(parsedQuantity) && parsedQuantity >= 1
      ? Math.min(parsedQuantity, maxQuantity || 1)
      : ticketType?.minPurchaseQty ?? 1
  const quantity =
    ticketType
      ? ticketType.splittable
        ? Math.max(
            ticketType.minPurchaseQty,
            Math.floor(quantityCandidate / ticketType.stepQty) * ticketType.stepQty,
          )
        : quantityCandidate
      : 1
  const feeBreakdown = computePrimaryOrderFeeBreakdown(
    ticketType?.price ?? 0,
    quantity,
    event?.organizerProfile?.primaryFeeBps ?? 500,
    event?.organizerProfile?.primaryFeeBearer ?? "buyer",
  )
  const total = feeBreakdown.buyerTotal

  const validateContact = () => {
    const next: Record<string, string> = {}
    if (!firstName.trim()) next.firstName = "First name is required"
    if (!lastName.trim()) next.lastName = "Last name is required"
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      next.customerEmail = "A valid email is required"
    }
    if (!/^\+234[789]\d{9}$/.test(normalizeNigerianPhone(phone))) {
      next.phone = "Enter a valid Nigerian phone number"
    }
    const hasGuestIdentityDetails = Boolean(
      idType || idNumber.trim() || dateOfBirth || identityConsent,
    )
    if (!isAuthenticated && (identityRequired || hasGuestIdentityDetails)) {
      if (!idType) next.id_type = "ID type is required"
      if (!/^\d{11}$/.test(idNumber.trim())) {
        next.id_number = "Enter a valid 11-digit number"
      }
      if (!isValidDateOfBirth(dateOfBirth)) {
        next.dateOfBirth = "Enter a valid date of birth"
      }
      if (!identityConsent) {
        next.identityConsent = "Consent is required for identity verification"
      }
    }
    return next
  }

  const handleSubmit = async (formEvent: React.FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    const nextErrors = validateContact()
    setErrors(nextErrors)
    if (authLoading || Object.keys(nextErrors).length > 0 || !ticketType) return

    setLoading(true)
    setSubmitError("")
    try {
      if (!idempotencyKey.current) {
        idempotencyKey.current = createIdempotencyKey()
      }
      const response = await submitCheckout({
        payload: {
          eventTicketTypeId: ticketType.id,
          quantity,
          email: email.trim(),
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: normalizeNigerianPhone(phone),
          currency: "NGN",
          ...(!isAuthenticated && idType
            ? {
                identityType: idType,
                identifier: idNumber.trim(),
                date_of_birth: dateOfBirth,
                identityConsent,
              }
            : {}),
        },
        idempotencyKey: idempotencyKey.current,
      }).unwrap()

      idempotencyKey.current = null
      setIdNumber("")
      setDateOfBirth("")
      setIdType("")
      setIdentityConsent(false)
      const returnUrl = new URLSearchParams({
        orderId: response.order.id,
        source: "event_ticket",
      })
      if (response.verification?.status === "pending") {
        returnUrl.set("status", "verification-pending")
        returnUrl.set("expiresAt", response.verification.expiresAt)
        router.push(`/checkout/confirmation?${returnUrl.toString()}`)
        return
      }
      if (response.checkoutUrl) {
        const hostedCheckout = new URL(response.checkoutUrl)
        if (hostedCheckout.protocol !== "https:") {
          throw new Error(
            "The payment provider returned an invalid checkout URL.",
          )
        }
        window.location.assign(hostedCheckout.toString())
        return
      }
      router.push(`/checkout/success?${returnUrl.toString()}`)
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "Checkout could not be completed. Please try again.",
      )
      if (
        /Guest checkout requires BVN or NIN details|Retrying guest checkout verification requires the original identity details and consent/i.test(
          message,
        )
      ) {
        setIdentityRequired(true)
      } else if (
        isAuthenticated &&
        /^Complete EscrowPay identity verification before checkout/i.test(
          message,
        )
      ) {
        setAccountKycRequired(true)
      }
      setSubmitError(message)
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas">
        <CheckoutProgressHeader step={0} steps={STEPS} />
        <main
          role="status"
          aria-label="Loading event checkout"
          className="mx-auto max-w-5xl px-4 py-8 sm:px-6"
        >
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="space-y-4">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
            <Skeleton className="h-72 w-full rounded-2xl bg-stage/15" />
          </div>
        </main>
      </div>
    )
  }

  if (eventError || !event || !ticketType || maxQuantity < 1) {
    return (
      <div className="min-h-screen bg-canvas">
        <Header />
        <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
          <EmptyState
            icon={Ticket}
            title="Ticket unavailable"
            description={getApiErrorMessage(
              eventError,
              "This ticket type is unavailable or sold out.",
            )}
            action={
              <Link
                href={`/events/${encodeURIComponent(eventId)}`}
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                Return to event
              </Link>
            }
          />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-canvas">
      <CheckoutProgressHeader step={step} steps={STEPS} />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <Link
            href={`/events/${encodeURIComponent(event.id)}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to {event.title}
          </Link>
        </div>

        <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_21rem]">
          <div>
            {step === 0 ? (
              <div className="space-y-5">
                <div>
                  <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
                    Step 1 of 2
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
                    Review your order
                  </h1>
                </div>

                <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <Badge variant="violet">General admission</Badge>
                      <h2 className="mt-3 font-display text-lg font-bold text-ink">
                        {event.title}
                      </h2>
                      <p className="mt-1 text-sm text-ink-secondary">
                        {event.venue}
                      </p>
                      <p className="mt-1 font-mono-data text-xs text-ink-muted">
                        {ticketType.name}
                      </p>
                    </div>
                    <p className="font-mono-data text-base font-bold text-ink">
                      {formatNaira(ticketType.price)} each
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-dashed border-border pt-5">
                    <div>
                      <label
                        htmlFor="checkout-quantity"
                        className="block text-sm font-semibold text-ink"
                      >
                        Quantity
                      </label>
                      <p className="mt-0.5 font-mono-data text-xs text-ink-muted">
                        Up to {maxQuantity} per order
                      </p>
                    </div>
                    <input
                      id="checkout-quantity"
                      type="number"
                      inputMode="numeric"
                      min={ticketType.minPurchaseQty}
                      step={ticketType.stepQty}
                      max={maxQuantity}
                      value={quantityInput}
                      onChange={(input) => {
                        const raw = input.target.value
                        idempotencyKey.current = null
                        if (raw === "") {
                          setQuantityInput("")
                          return
                        }
                        const next = Number(raw)
                        if (Number.isInteger(next) && next > 0) {
                          const stepped = Math.floor(next / ticketType.stepQty) * ticketType.stepQty
                          setQuantityInput(
                            String(
                              Math.max(
                                ticketType.minPurchaseQty,
                                Math.min(stepped, maxQuantity),
                              ),
                            ),
                          )
                        }
                      }}
                      onBlur={() => {
                        if (!quantityInput) {
                          setQuantityInput(String(quantity))
                        }
                      }}
                      className="min-h-11 w-24 rounded-xl border border-border-strong bg-card px-3 py-2 text-center font-mono-data text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet sm:text-sm"
                    />
                  </div>
                </section>

                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => setStep(1)}
                >
                  Continue to contact details
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            ) : (
              <CheckoutContactStep
                firstName={firstName}
                lastName={lastName}
                email={email}
                phone={phone}
                idType={idType}
                dateOfBirth={dateOfBirth}
                idNumber={idNumber}
                identityConsent={identityConsent}
                authChecked={!authLoading}
                isAuthenticated={isAuthenticated}
                identityRequired={identityRequired}
                errors={errors}
                submitError={submitError}
                accountKycRequired={accountKycRequired}
                loading={loading}
                onBack={() => setStep(0)}
                onSubmit={handleSubmit}
                onFirstNameChange={setFirstName}
                onLastNameChange={setLastName}
                onEmailChange={setEmail}
                onPhoneChange={setPhone}
                onIdTypeChange={setIdType}
                onDateOfBirthChange={setDateOfBirth}
                onIdNumberChange={(value) =>
                  setIdNumber(value.replace(/\D/g, "").slice(0, 11))
                }
                onIdentityConsentChange={setIdentityConsent}
              />
            )}
          </div>

          <CheckoutOrderSummary
            title={event.title}
            subtitle={ticketType.name}
            status="event_ticket"
            quantity={quantity}
            subtotal={feeBreakdown.subtotal}
            serviceFee={feeBreakdown.serviceFee}
            feeBps={feeBreakdown.feeBps}
            feeBearer={feeBreakdown.feeBearer}
            total={total}
            note="Payment processing fees are displayed at the payment step before you confirm."
          />
        </div>
      </main>
    </div>
  )
}

export default function EventCheckout({ eventId }: { eventId: string }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <EventCheckoutContent eventId={eventId} />
    </Suspense>
  )
}
