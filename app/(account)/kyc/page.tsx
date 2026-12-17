"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowRight, ShieldCheck } from "lucide-react"
import BuyerPageShell from "../../../components/account/BuyerPageShell"
import SellerPageShell from "../../../components/account/SellerPageShell"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import Badge, { type BadgeVariant } from "../../../components/ui/Badge"
import Button from "../../../components/ui/Button"
import Dialog from "../../../components/ui/Dialog"
import Input from "../../../components/ui/Input"
import ResourceCard from "../../../components/ui/ResourceCard"
import Select from "../../../components/ui/Select"
import { Skeleton } from "../../../components/ui/Skeleton"
import Toast from "../../../components/ui/Toast"
import type { SubmitKycRequest } from "../../../lib/kyc/types"
import { getApiErrorMessage } from "../../../lib/rtk-api"
import {
  useGetKycProfileQuery,
  useSubmitKycMutation,
} from "../../../lib/kyc/rtk"

function kycBadgeVariant(status?: string): BadgeVariant {
  if (status === "verified" || status === "approved") return "success"
  if (status === "pending" || status === "submitted") return "warning"
  if (status === "rejected" || status === "failed") return "danger"
  return "neutral"
}

function KycContent() {
  const searchParams = useSearchParams()
  const isSellerView = searchParams.get("view") === "seller"
  const Shell = isSellerView ? SellerPageShell : BuyerPageShell

  const {
    data: profile,
    error: profileError,
    isLoading: profileLoading,
    refetch,
  } = useGetKycProfileQuery()
  const [submitKyc, { isLoading: submitting }] = useSubmitKycMutation()
  const [type, setType] =
    useState<NonNullable<SubmitKycRequest["type"]>>("bvn")
  const [identifier, setIdentifier] = useState("")
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [consent, setConsent] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [open, setOpen] = useState(false)

  const closeModal = () => {
    setOpen(false)
    setError("")
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const parsedDate = new Date(`${dateOfBirth}T00:00:00.000Z`)
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== dateOfBirth
    ) {
      setError("Enter a valid date of birth.")
      return
    }
    setMessage("")
    setError("")
    try {
      await submitKyc({
        payload: {
          type,
          identifier: identifier.trim(),
          date_of_birth: dateOfBirth,
          consent,
        },
      }).unwrap()
      setOpen(false)
      setIdentifier("")
      setDateOfBirth("")
      setConsent(false)
      setMessage("Your KYC submission has been received.")
    } catch (reason) {
      setError(getApiErrorMessage(reason, "Unable to submit KYC."))
    }
  }

  const isVerified = profile?.status === "verified"

  return (
    <Shell
      eyebrow={isSellerView ? "Seller verification" : "Account verification"}
      title="Identity verification"
    >
      <ApiErrorNotice
        error={profileError}
        fallback="Unable to load KYC status."
        onRetry={() => void refetch()}
      />

      {message ? (
        <div className="mb-5">
          <Toast variant="success" message={message} />
        </div>
      ) : null}

      <div className="space-y-5">
        <ResourceCard>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-stage text-lime">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Verify your identity
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Verification protects buyers and sellers across NGN escrow
                  transactions.
                </p>
              </div>
            </div>

            {profileLoading ? (
              <Skeleton className="h-6 w-20 rounded-full" />
            ) : profileError ? (
              <Badge variant="danger">Unavailable</Badge>
            ) : (
              <Badge variant={kycBadgeVariant(profile?.status)}>
                {profile?.status?.replace(/_/g, " ") ?? "Not submitted"}
              </Badge>
            )}
          </div>

          {profileLoading ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : (
            <dl className="mt-6 grid gap-4 border-t border-dashed border-border pt-5 md:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-ink-muted uppercase">
                  Legal name
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink">
                  {profile?.legalName ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-ink-muted uppercase">
                  Document type
                </dt>
                <dd className="mt-1 font-mono-data text-sm font-semibold text-ink">
                  {profile?.documentType ?? "Not submitted"}
                </dd>
              </div>
            </dl>
          )}
        </ResourceCard>

        <ResourceCard>
          <h2 className="font-display text-base font-bold text-ink">
            Seller payout setup
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            A verified identity is required before you can publish resale
            listings. Payout setup may also be required before publication.
          </p>
          <Link
            href="/payout-account"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet"
          >
            Continue to payout setup
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </ResourceCard>

        {!profileLoading && !isVerified ? (
          <div>
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                setError("")
                setOpen(true)
              }}
            >
              {profile?.status === "pending"
                ? "Update KYC submission"
                : "Verify identity"}
            </Button>
          </div>
        ) : null}
      </div>

      <Dialog
        open={open}
        onClose={closeModal}
        title="Submit identity verification"
        description="Provide your government-issued identity details. Data is sent securely for verification."
        maxWidthClass="max-w-md"
      >
        <form className="space-y-4" onSubmit={submit}>
          <Select
            id="kyc-id-type"
            label="Document type"
            value={type}
            onChange={(event) => {
              const value = event.target.value
              if (
                value === "bvn" ||
                value === "nin" ||
                value === "passport" ||
                value === "driver_license" ||
                value === "national_id"
              ) {
                setType(value)
              }
            }}
          >
            <option value="bvn">Bank Verification Number (BVN)</option>
            <option value="nin">National Identity Number (NIN)</option>
            <option value="passport">Passport</option>
            <option value="driver_license">Driver&apos;s license</option>
            <option value="national_id">National ID</option>
          </Select>

          <Input
            id="kyc-dob"
            label="Date of birth"
            required
            type="date"
            autoComplete="bday"
            value={dateOfBirth}
            hint="Use the date registered to your identity record."
            onChange={(event) => setDateOfBirth(event.target.value)}
          />

          <Input
            id="kyc-identifier"
            label="Identity number"
            required
            inputMode="numeric"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Enter your ID number"
            className="font-mono-data"
          />

          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-ink-secondary">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              required
              className="mt-0.5 size-4 accent-violet"
            />
            <span>I consent to identity verification using these details.</span>
          </label>

          {error ? <Toast variant="danger" message={error} /> : null}

          <div className="flex justify-end gap-3 pt-1">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={closeModal}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Submit verification"}
            </Button>
          </div>
        </form>
      </Dialog>
    </Shell>
  )
}

export default function KycPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <KycContent />
    </Suspense>
  )
}
