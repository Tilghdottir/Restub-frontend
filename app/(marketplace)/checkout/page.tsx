"use client"

import Link from "next/link"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState } from "react"
import { Ticket } from "lucide-react"
import Header from "../../../components/ui/Header"
import { buttonStyles } from "../../../components/ui/Button"
import EmptyState from "../../../components/ui/EmptyState"
import { Skeleton } from "../../../components/ui/Skeleton"
import CheckoutProgressHeader from "./_components/CheckoutProgressHeader"
import CheckoutOrderSummary from "./_components/CheckoutOrderSummary"
import CheckoutReviewSection from "./_components/CheckoutReviewSection"
import CheckoutContactStep from "./_components/CheckoutContactStep"
import type { CheckoutIdType } from "./_components/CheckoutIdentityDetails"
import { useAuth } from "../../../lib/auth/useAuth"
import { getApiErrorMessage } from "../../../lib/rtk-api"
import { useLazyGetListingByIdQuery } from "../../../lib/listings/rtk"
import { isTicketPackage } from "../../../lib/listings/ticket-types"
import { useSubmitCheckoutMutation } from "../../../lib/orders/rtk"
import type { ListingDetail } from "../../../lib/listings/models"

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

function CheckoutPageContent() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const authChecked = !authLoading
  const [submitCheckout] = useSubmitCheckoutMutation()
  const params = useParams<{ listingId?: string }>()
  const searchParams = useSearchParams()

  const listingIdFromRoute =
    typeof params?.listingId === "string" ? params.listingId : ""
  const listingIdFromQuery = listingIdFromRoute
  const quantityFromQuery = Number(searchParams.get("qty") ?? "1")

  const [fetchListing] = useLazyGetListingByIdQuery()
  const [listing, setListing] = useState<ListingDetail | null>(null)
  const [listingLoading, setListingLoading] = useState(
    Boolean(listingIdFromQuery),
  )
  const [listingError, setListingError] = useState("")
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [qty, setQty] = useState(
    Number.isFinite(quantityFromQuery) && quantityFromQuery > 0
      ? quantityFromQuery
      : 1,
  )
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [customerEmail, setCustomerEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [id_type, setIdType] = useState<CheckoutIdType | "">("")
  const [id_number, setIdNumber] = useState("")
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [identityConsent, setIdentityConsent] = useState(false)
  const [identityRequired, setIdentityRequired] = useState(false)
  const [accountKycRequired, setAccountKycRequired] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState("")

  const idempotencyKey = useRef<string | null>(null)
  const resetIdempotencyKey = () => {
    idempotencyKey.current = null
  }

  useEffect(() => {
    if (!listingIdFromQuery) {
      setListingError(
        "Checkout requires a backend listing ID. Start from a listing detail page.",
      )
      setListingLoading(false)
      return
    }

    const controller = new AbortController()
    let active = true
    setListing(null)
    setListingLoading(true)
    setListingError("")

    void fetchListing(listingIdFromQuery)
      .unwrap()
      .then((nextListing) => {
        if (controller.signal.aborted || !active) return
        setListing(nextListing)
        setListingError("")
        setQty((currentQty) => {
          if (currentQty > nextListing.quantity)
            return nextListing.quantity || 1
          return currentQty > 0 ? currentQty : 1
        })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || !active) return
        setListingError(
          error instanceof Error
            ? error.message
            : "The selected listing could not be loaded.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted && active) setListingLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [fetchListing, listingIdFromQuery])

  const priceEach = listing?.price ?? 0
  const subtotal = priceEach * qty
  const total = subtotal
  const isPackage = isTicketPackage(listing?.ticketType)

  const validateContact = () => {
    const nextErrors: Record<string, string> = {}
    if (!firstName.trim()) nextErrors.firstName = "First name is required"
    if (!lastName.trim()) nextErrors.lastName = "Last name is required"
    if (!/^\S+@\S+\.\S+$/.test(customerEmail.trim())) {
      nextErrors.customerEmail = "A valid email is required"
    }
    if (!/^\+234[789]\d{9}$/.test(normalizeNigerianPhone(phone))) {
      nextErrors.phone = "Enter a valid Nigerian phone number"
    }
    return nextErrors
  }

  const validateGuestKyc = () => {
    const next: Record<string, string> = {}
    if (!id_type) next.id_type = "ID type is required"
    if (!id_number.trim()) next.id_number = "ID number is required"
    else if (!/^\d{11}$/.test(id_number.trim())) {
      next.id_number = "Enter a valid 11-digit number"
    }
    if (!isValidDateOfBirth(dateOfBirth)) {
      next.dateOfBirth = "Enter a valid date of birth"
    }
    if (!identityConsent) {
      next.identityConsent = "Consent is required for identity verification"
    }
    return next
  }

  const handleDetails = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!listingIdFromQuery) {
      setSubmitError(
        "Checkout requires a backend listing ID. Start from a listing detail page.",
      )
      return
    }
    const contactErrors = validateContact()
    const hasGuestIdentityDetails = Boolean(
      id_type || id_number.trim() || dateOfBirth || identityConsent,
    )
    const kycErrors =
      !isAuthenticated && (identityRequired || hasGuestIdentityDetails)
        ? validateGuestKyc()
        : {}
    const nextErrors = { ...contactErrors, ...kycErrors }
    setErrors(nextErrors)
    if (!authChecked || Object.keys(nextErrors).length > 0) return
    setLoading(true)
    setSubmitError("")

    try {
      const payload = {
        listingId: listingIdFromQuery,
        quantity: qty,
        email: customerEmail.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: normalizeNigerianPhone(phone),
        currency: "NGN",
        ...(!isAuthenticated && id_type
          ? {
              identityType: id_type,
              identifier: id_number.trim(),
              date_of_birth: dateOfBirth,
              identityConsent: true,
            }
          : {}),
      }
      if (!idempotencyKey.current) {
        idempotencyKey.current =
          typeof globalThis.crypto !== "undefined" &&
          typeof globalThis.crypto.randomUUID === "function"
            ? globalThis.crypto.randomUUID()
            : `checkout-${Date.now()}-${Math.random().toString(36).slice(2)}`
      }
      const response = await submitCheckout({
        payload,
        idempotencyKey: idempotencyKey.current,
      }).unwrap()

      if (typeof window !== "undefined") {
        window.localStorage.setItem("restub_email", customerEmail.trim())
      }

      idempotencyKey.current = null
      setIdNumber("")
      setDateOfBirth("")
      setIdType("")
      setIdentityConsent(false)
      const confirmationQuery = new URLSearchParams({
        orderId: response.order.id,
      })
      if (response.verification?.status === "pending") {
        confirmationQuery.set("status", "verification-pending")
        confirmationQuery.set("expiresAt", response.verification.expiresAt)
        router.push(`/checkout/confirmation?${confirmationQuery.toString()}`)
        return
      }

      const checkoutUrl = response.checkoutUrl ?? null
      if (checkoutUrl) {
        const hostedCheckout = new URL(checkoutUrl)
        if (hostedCheckout.protocol !== "https:") {
          throw new Error(
            "The payment provider returned an invalid checkout URL.",
          )
        }
        window.location.assign(hostedCheckout.toString())
        return
      }

      router.push(
        `/checkout/success?orderId=${encodeURIComponent(response.order.id)}`,
      )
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

  if (!listingIdFromQuery) {
    return (
      <div className="min-h-screen bg-canvas">
        <Header />
        <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
          <EmptyState
            icon={Ticket}
            title="Checkout unavailable"
            description="Checkout requires a backend listing ID. Start from a listing detail page."
            action={
              <Link
                href="/"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                Browse listings
              </Link>
            }
          />
        </main>
      </div>
    )
  }

  if (listingLoading) {
    return (
      <div className="min-h-screen bg-canvas">
        <CheckoutProgressHeader step={0} steps={STEPS} />
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="space-y-4">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-36 w-full rounded-2xl" />
              <Skeleton className="h-24 w-full rounded-2xl" />
            </div>
            <Skeleton className="h-72 w-full rounded-2xl bg-stage/15" />
          </div>
        </main>
      </div>
    )
  }

  if (listingError || !listing) {
    return (
      <div className="min-h-screen bg-canvas">
        <Header />
        <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
          <EmptyState
            icon={Ticket}
            title="Listing unavailable"
            description={
              listingError || "The selected listing could not be loaded."
            }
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
      </div>
    )
  }

  if (listing.status !== "published" || listing.quantity < 1) {
    return (
      <div className="min-h-screen bg-canvas">
        <Header />
        <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
          <EmptyState
            icon={Ticket}
            title="This listing is no longer available"
            description="Choose another listing to continue."
            action={
              <Link
                href="/"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                Browse listings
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
        <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_21rem]">
          <div>
            {step === 0 ? (
              <CheckoutReviewSection
                listing={listing}
                quantity={qty}
                onQuantityChange={(quantity) => {
                  resetIdempotencyKey()
                  setQty(quantity)
                }}
                onContinue={() => setStep(1)}
              />
            ) : (
              <CheckoutContactStep
                firstName={firstName}
                lastName={lastName}
                email={customerEmail}
                phone={phone}
                idType={id_type}
                dateOfBirth={dateOfBirth}
                idNumber={id_number}
                identityConsent={identityConsent}
                authChecked={authChecked}
                isAuthenticated={isAuthenticated}
                identityRequired={identityRequired}
                errors={errors}
                submitError={submitError}
                accountKycRequired={accountKycRequired}
                loading={loading}
                onBack={() => setStep(0)}
                onSubmit={handleDetails}
                onFirstNameChange={(value) => {
                  resetIdempotencyKey()
                  setFirstName(value)
                }}
                onLastNameChange={(value) => {
                  resetIdempotencyKey()
                  setLastName(value)
                }}
                onEmailChange={(value) => {
                  resetIdempotencyKey()
                  setCustomerEmail(value)
                }}
                onPhoneChange={(value) => {
                  resetIdempotencyKey()
                  setPhone(value)
                }}
                onIdTypeChange={(value) => {
                  resetIdempotencyKey()
                  setIdType(value)
                }}
                onDateOfBirthChange={(value) => {
                  resetIdempotencyKey()
                  setDateOfBirth(value)
                }}
                onIdNumberChange={(value) => {
                  resetIdempotencyKey()
                  setIdNumber(value.replace(/\D/g, "").slice(0, 11))
                }}
                onIdentityConsentChange={(value) => {
                  resetIdempotencyKey()
                  setIdentityConsent(value)
                }}
              />
            )}
          </div>

          <CheckoutOrderSummary
            title={listing.title}
            status={listing.status}
            quantity={qty}
            isPackage={isPackage}
            subtotal={subtotal}
            total={total}
            note="The order amount is based on the listing price. Your payment provider may add its own processing fee before payment."
          />
        </div>
      </main>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <CheckoutPageContent />
    </Suspense>
  )
}
