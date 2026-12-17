"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, ShieldAlert, ShieldCheck } from "lucide-react"
import {
  useGetStaffDeviceStatusQuery,
  useRevokeStaffDeviceMutation,
  useTrustStaffDeviceMutation,
  useVerifyStaffStepUpMutation,
} from "../../lib/auth/rtk"
import { useAuth } from "../../lib/auth/useAuth"
import { getApiErrorMessage } from "../../lib/rtk-api"
import Badge from "../ui/Badge"
import Button from "../ui/Button"
import Dialog from "../ui/Dialog"

export default function AdminSecurityControls() {
  const { isStaff } = useAuth()
  const {
    data: device,
    error: deviceError,
    isLoading,
    refetch,
  } = useGetStaffDeviceStatusQuery(undefined, { skip: !isStaff })
  const [verifyStepUp, stepUpState] = useVerifyStaffStepUpMutation()
  const [trustDevice, trustState] = useTrustStaffDeviceMutation()
  const [revokeDevice, revokeState] = useRevokeStaffDeviceMutation()
  const [code, setCode] = useState("")
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const [panelOpen, setPanelOpen] = useState(false)
  const [revokeOpen, setRevokeOpen] = useState(false)

  if (!isStaff) return null

  const needsVerification = Boolean(!isLoading && device && !device.trusted)
  const isExpanded =
    panelOpen || needsVerification || Boolean(error || deviceError || notice)

  const verify = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setNotice("")
    setError("")
    try {
      await verifyStepUp(code.trim()).unwrap()
      setCode("")
      if (!device?.trusted) await trustDevice().unwrap()
      await refetch().unwrap()
      setNotice(
        device?.trusted
          ? "MFA re-verified. Retry the sensitive action now."
          : "This session is now trusted. Retry the admin action now.",
      )
    } catch (reason) {
      setError(
        getApiErrorMessage(reason, "Admin security verification failed."),
      )
    }
  }

  const confirmRevoke = async () => {
    setNotice("")
    setError("")
    try {
      await revokeDevice().unwrap()
      await refetch().unwrap()
      setRevokeOpen(false)
      setNotice("This session is no longer trusted for admin actions.")
    } catch (reason) {
      setRevokeOpen(false)
      setError(getApiErrorMessage(reason, "Could not revoke device trust."))
    }
  }

  return (
    <section
      aria-label="Admin security"
      className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          {device?.trusted ? (
            <ShieldCheck
              className="size-4 shrink-0 text-success"
              aria-hidden="true"
            />
          ) : (
            <ShieldAlert
              className="size-4 shrink-0 text-warning"
              aria-hidden="true"
            />
          )}
          <p className="text-xs font-semibold text-ink">Admin security</p>
          {isLoading ? (
            <Badge variant="neutral">Checking session…</Badge>
          ) : device?.trusted ? (
            <Badge variant="success">Trusted session</Badge>
          ) : (
            <Badge variant="warning">Verification required</Badge>
          )}
          <span className="hidden text-xs text-ink-secondary md:inline">
            {isLoading
              ? ""
              : device?.trusted
                ? "Step-up MFA required every 5 minutes for sensitive actions."
                : "Verify and trust this device before running admin mutations."}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {device?.trusted ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPanelOpen((open) => !open)}
              >
                <span>{isExpanded ? "Hide step-up" : "Step-up MFA"}</span>
                {isExpanded ? (
                  <ChevronUp className="size-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="size-3.5" aria-hidden="true" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-danger hover:bg-danger-soft"
                onClick={() => setRevokeOpen(true)}
                disabled={revokeState.isLoading}
              >
                Revoke this session
              </Button>
            </>
          ) : null}
        </div>
      </div>

      {isExpanded ? (
        <div className="mt-3.5 border-t border-border pt-3.5">
          {deviceError ? (
            <p
              role="alert"
              className="mb-3 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2 text-xs font-medium text-danger"
            >
              {getApiErrorMessage(
                deviceError,
                "Admin device status is unavailable.",
              )}
            </p>
          ) : null}

          {!isLoading && device ? (
            <form onSubmit={verify} className="flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="admin-step-up-code">
                MFA code
              </label>
              <input
                id="admin-step-up-code"
                required
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Authenticator or recovery code"
                className="min-h-10 min-w-0 flex-1 rounded-xl border border-border-strong bg-canvas px-3.5 py-2 font-mono-data text-sm text-ink placeholder:font-sans placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-violet"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={stepUpState.isLoading || trustState.isLoading}
              >
                {stepUpState.isLoading || trustState.isLoading
                  ? "Verifying…"
                  : device?.trusted
                    ? "Verify sensitive actions"
                    : "Verify and trust session"}
              </Button>
            </form>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2 text-xs font-medium text-danger"
            >
              {error}
            </p>
          ) : null}
          {notice ? (
            <p
              role="status"
              className="mt-3 rounded-xl border border-success-border bg-success-soft px-3.5 py-2 text-xs font-medium text-success"
            >
              {notice}
            </p>
          ) : null}
          <p className="mt-2.5 text-xs text-ink-muted">
            If an action reports STEP_UP_REQUIRED, verify here and retry it.
            Trust expires after 90 days or when this session is revoked.
          </p>
        </div>
      ) : null}

      <Dialog
        open={revokeOpen}
        onClose={() => {
          if (!revokeState.isLoading) setRevokeOpen(false)
        }}
        dismissible={!revokeState.isLoading}
        title="Revoke trusted admin session?"
        description="This device will no longer be trusted for sensitive admin actions until you re-verify with MFA."
      >
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button
            variant="secondary"
            disabled={revokeState.isLoading}
            onClick={() => setRevokeOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            disabled={revokeState.isLoading}
            onClick={() => void confirmRevoke()}
          >
            {revokeState.isLoading ? "Revoking…" : "Revoke session"}
          </Button>
        </div>
      </Dialog>
    </section>
  )
}
