"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, Landmark, Plus } from "lucide-react"
import SellerPageShell from "../../../components/account/SellerPageShell"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import Badge, { type BadgeVariant } from "../../../components/ui/Badge"
import Button from "../../../components/ui/Button"
import Dialog from "../../../components/ui/Dialog"
import EmptyState from "../../../components/ui/EmptyState"
import Input from "../../../components/ui/Input"
import ResourceCard from "../../../components/ui/ResourceCard"
import { Skeleton } from "../../../components/ui/Skeleton"
import Toast from "../../../components/ui/Toast"
import { getApiErrorMessage } from "../../../lib/rtk-api"
import { useGetKycProfileQuery } from "../../../lib/kyc/rtk"
import {
  useCreatePayoutAccountMutation,
  useGetPayoutAccountsQuery,
  useStartBachsSellerOnboardingMutation,
} from "../../../lib/payouts/rtk"

function statusVariant(status?: string): BadgeVariant {
  if (status === "verified" || status === "active") return "success"
  if (status === "pending") return "warning"
  if (status === "failed" || status === "suspended" || status === "rejected") {
    return "danger"
  }
  return "neutral"
}

export default function PayoutAccountPage() {
  const {
    data: accounts = [],
    error: accountsError,
    isLoading: accountsLoading,
    refetch: refetchAccounts,
  } = useGetPayoutAccountsQuery()
  const {
    data: kycProfile,
    error: kycError,
    isLoading: kycLoading,
  } = useGetKycProfileQuery()
  const [createPayoutAccount, { isLoading: submitting }] =
    useCreatePayoutAccountMutation()
  const [startBachsOnboarding, { isLoading: onboarding }] =
    useStartBachsSellerOnboardingMutation()

  const [open, setOpen] = useState(false)
  const [bankCode, setBankCode] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [accountName, setAccountName] = useState("")
  const [message, setMessage] = useState("")
  const [bachsError, setBachsError] = useState("")
  const [modalError, setModalError] = useState("")

  const closeModal = () => {
    setOpen(false)
    setModalError("")
  }

  return (
    <SellerPageShell eyebrow="Seller settings" title="Payout account">
      <ApiErrorNotice
        error={accountsError}
        fallback="Unable to load payout accounts."
        onRetry={() => void refetchAccounts()}
      />

      {message ? (
        <div className="mb-5">
          <Toast variant="success" message={message} />
        </div>
      ) : null}

      <div className="space-y-5">
        <ResourceCard>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Identity verification
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Adding a bank payout account requires verified identity.
                Connected Bachs accounts may also require onboarding steps.
              </p>
            </div>
            {kycLoading ? (
              <Skeleton className="h-6 w-20 rounded-full" />
            ) : kycError ? (
              <Badge variant="danger">Unavailable</Badge>
            ) : (
              <Badge variant={statusVariant(kycProfile?.status)}>
                {kycProfile?.status?.replace(/_/g, " ") ?? "Not submitted"}
              </Badge>
            )}
          </div>

          <Link
            href="/account/kyc?view=seller"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet"
          >
            Review KYC
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>

          {kycError ? (
            <div className="mt-3">
              <ApiErrorNotice
                error={kycError}
                fallback="Unable to load identity verification status."
              />
            </div>
          ) : null}
        </ResourceCard>

        <ResourceCard>
          <h2 className="font-display text-base font-bold text-ink">
            Bachs seller payouts
          </h2>
          <p className="mt-1 mb-4 text-sm text-ink-secondary">
            Connect your seller account to receive Bachs escrow releases
            automatically.
          </p>
          {bachsError ? (
            <div className="mb-4">
              <Toast variant="danger" message={bachsError} />
            </div>
          ) : null}
          <Button
            variant="primary"
            size="md"
            disabled={onboarding}
            onClick={async () => {
              setBachsError("")
              setMessage("")
              try {
                const result = await startBachsOnboarding().unwrap()
                const onboardingUrl = new URL(result.onboardingUrl)
                if (onboardingUrl.protocol !== "https:") {
                  throw new Error(
                    "Invalid onboarding URL returned by the server.",
                  )
                }
                window.location.assign(onboardingUrl.toString())
              } catch (reason) {
                setBachsError(
                  getApiErrorMessage(
                    reason,
                    "Unable to start Bachs seller onboarding.",
                  ),
                )
              }
            }}
          >
            {onboarding ? "Opening onboarding…" : "Connect Bachs account"}
          </Button>
        </ResourceCard>

        <section aria-labelledby="bank-accounts-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="bank-accounts-heading"
                className="font-display text-lg font-bold text-ink"
              >
                Bank payout accounts
              </h2>
              <p className="text-xs text-ink-secondary">
                Nigerian bank accounts configured for manual or backup payouts.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setModalError("")
                setOpen(true)
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              Add payout account
            </Button>
          </div>

          {accountsLoading ? (
            <div role="status" aria-label="Loading payout accounts" className="space-y-3">
              <Skeleton className="h-20 w-full rounded-2xl" />
            </div>
          ) : accounts.length === 0 ? (
            <EmptyState
              icon={Landmark}
              title="No bank payout accounts yet"
              description="Add a bank payout account if you need direct NGN bank settlement."
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setModalError("")
                    setOpen(true)
                  }}
                >
                  Add payout account
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {accounts.map((account) => (
                <ResourceCard key={account.id}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-display text-base font-bold text-ink">
                        {account.institution}
                      </p>
                      <p className="mt-1 font-mono-data text-xs text-ink-secondary">
                        {account.accountName} · ending in {account.last4}
                      </p>
                    </div>
                    <Badge variant={statusVariant(account.status)}>
                      {account.status}
                    </Badge>
                  </div>
                </ResourceCard>
              ))}
            </div>
          )}
        </section>
      </div>

      <Dialog
        open={open}
        onClose={closeModal}
        title="Add payout account"
        description="Add the Nigerian bank account where your seller payouts should be sent."
        maxWidthClass="max-w-md"
      >
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault()
            setMessage("")
            setModalError("")
            try {
              await createPayoutAccount({
                payload: {
                  bankCode: bankCode.trim(),
                  accountNumber: accountNumber.trim(),
                  accountName: accountName.trim(),
                },
              }).unwrap()
              setMessage("Payout account submitted.")
              setOpen(false)
              setBankCode("")
              setAccountNumber("")
              setAccountName("")
            } catch (reason) {
              setModalError(
                getApiErrorMessage(reason, "Unable to create payout account."),
              )
            }
          }}
        >
          <Input
            id="payout-bank-code"
            label="Bank code"
            required
            value={bankCode}
            onChange={(e) => setBankCode(e.target.value)}
            placeholder="e.g. 058"
            hint="Enter your bank’s NIP bank code."
            className="font-mono-data"
          />
          <Input
            id="payout-account-number"
            label="Account number"
            required
            inputMode="numeric"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder="10-digit NUBAN"
            className="font-mono-data"
          />
          <Input
            id="payout-account-name"
            label="Account name"
            required
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder="Account holder full name"
          />

          {modalError ? <Toast variant="danger" message={modalError} /> : null}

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
              {submitting ? "Saving…" : "Save payout account"}
            </Button>
          </div>
        </form>
      </Dialog>
    </SellerPageShell>
  )
}
