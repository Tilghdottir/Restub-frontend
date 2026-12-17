"use client"

import type { FormEvent } from "react"
import Link from "next/link"
import { AlertCircle, ArrowLeft, Lock } from "lucide-react"
import Button from "../../../../components/ui/Button"
import type { CheckoutIdType } from "./CheckoutIdentityDetails"
import CheckoutContactFields from "./CheckoutContactFields"
import CheckoutIdentityDetails from "./CheckoutIdentityDetails"

export default function CheckoutContactStep({
  firstName,
  lastName,
  email,
  phone,
  idType,
  dateOfBirth,
  idNumber,
  identityConsent,
  authChecked,
  isAuthenticated,
  identityRequired,
  errors,
  submitError,
  accountKycRequired,
  loading,
  onBack,
  onSubmit,
  onFirstNameChange,
  onLastNameChange,
  onEmailChange,
  onPhoneChange,
  onIdTypeChange,
  onDateOfBirthChange,
  onIdNumberChange,
  onIdentityConsentChange,
}: {
  firstName: string
  lastName: string
  email: string
  phone: string
  idType: CheckoutIdType | ""
  dateOfBirth: string
  idNumber: string
  identityConsent: boolean
  authChecked: boolean
  isAuthenticated: boolean
  identityRequired: boolean
  errors: Record<string, string>
  submitError: string
  accountKycRequired: boolean
  loading: boolean
  onBack: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onFirstNameChange: (value: string) => void
  onLastNameChange: (value: string) => void
  onEmailChange: (value: string) => void
  onPhoneChange: (value: string) => void
  onIdTypeChange: (value: CheckoutIdType) => void
  onDateOfBirthChange: (value: string) => void
  onIdNumberChange: (value: string) => void
  onIdentityConsentChange: (value: boolean) => void
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to review
      </button>

      <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
        Step 2 of 2
      </p>
      <h1 className="mt-1 mb-6 font-display text-2xl font-bold tracking-tight text-ink">
        Contact Details
      </h1>

      <form onSubmit={onSubmit} className="space-y-4">
        <CheckoutContactFields
          firstName={firstName}
          lastName={lastName}
          email={email}
          phone={phone}
          errors={errors}
          onFirstNameChange={onFirstNameChange}
          onLastNameChange={onLastNameChange}
          onEmailChange={onEmailChange}
          onPhoneChange={onPhoneChange}
        />

        <CheckoutIdentityDetails
          authChecked={authChecked}
          isAuthenticated={isAuthenticated}
          identityRequired={identityRequired}
          idType={idType}
          dateOfBirth={dateOfBirth}
          idNumber={idNumber}
          identityConsent={identityConsent}
          errors={errors}
          onIdTypeChange={onIdTypeChange}
          onDateOfBirthChange={onDateOfBirthChange}
          onIdNumberChange={onIdNumberChange}
          onIdentityConsentChange={onIdentityConsentChange}
        />

        {submitError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <div>
              <span>{submitError}</span>
              {accountKycRequired ? (
                <Link
                  href="/account/kyc"
                  className="ml-1.5 font-semibold underline underline-offset-2"
                >
                  Complete account verification
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}

        {!authChecked ? (
          <Button type="submit" variant="primary" size="lg" fullWidth disabled>
            Checking account…
          </Button>
        ) : (
          <div className="space-y-2.5 pt-1 text-center">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={loading}
            >
              <Lock className="size-4" aria-hidden="true" />
              {loading ? "Starting checkout…" : "Continue to secure checkout"}
            </Button>
            <p className="text-xs text-ink-muted">
              You’ll continue with the payment provider selected for this
              checkout.
            </p>
          </div>
        )}
      </form>
    </div>
  )
}
