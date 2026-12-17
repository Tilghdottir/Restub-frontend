"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { QrCode, ShieldCheck } from "lucide-react"
import Badge from "../../../../components/ui/Badge"
import Button, { buttonStyles } from "../../../../components/ui/Button"
import Header from "../../../../components/ui/Header"
import { useAuth } from "../../../../lib/auth/useAuth"
import { useAcceptEventStaffInvitationMutation } from "../../../../lib/organizers/rtk"
import { getApiErrorMessage } from "../../../../lib/rtk-api"

const invitationTokenKey = "restub.event_staff.invitation_token"

export default function EventStaffInvitationClient() {
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const [acceptInvitation, invitationState] =
    useAcceptEventStaffInvitationMutation()
  const [token, setToken] = useState("")
  const [tokenReady, setTokenReady] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const fragmentToken = window.location.hash.slice(1)
    const storedToken = window.sessionStorage.getItem(invitationTokenKey) ?? ""
    const selectedToken = /^[a-f0-9]{64}$/i.test(fragmentToken)
      ? fragmentToken
      : storedToken
    if (selectedToken) {
      window.sessionStorage.setItem(invitationTokenKey, selectedToken)
      setToken(selectedToken)
    }
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`,
    )
    setTokenReady(true)
  }, [])

  const accept = async () => {
    setError("")
    try {
      const invitation = await acceptInvitation(token).unwrap()
      window.sessionStorage.removeItem(invitationTokenKey)
      router.replace(
        `/event-staff/events/${encodeURIComponent(invitation.eventId)}/check-in`,
      )
    } catch (acceptError) {
      setError(
        getApiErrorMessage(
          acceptError,
          "This invitation could not be accepted.",
        ),
      )
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
        <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
          <div className="border-b border-stage-border bg-stage px-6 py-5 text-stage-ink">
            <Badge variant="lime" mono>
              <QrCode className="size-3.5" aria-hidden="true" />
              <span>Event check-in</span>
            </Badge>
            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Accept staff invitation
            </h1>
          </div>

          <div className="p-6">
            {!tokenReady ? (
              <p role="status" className="text-sm text-ink-secondary">
                Checking invitation link…
              </p>
            ) : !token ? (
              <p
                role="alert"
                className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
              >
                The invitation link is missing its token.
              </p>
            ) : isLoading ? (
              <p role="status" className="text-sm text-ink-secondary">
                Checking your sign-in…
              </p>
            ) : user ? (
              <>
                <p className="text-sm leading-6 text-ink-secondary">
                  Accepting grants check-in access only for the invited event.
                  Sign in with the verified email address that received this
                  link.
                </p>
                {error ? (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
                  >
                    {error}
                  </p>
                ) : null}
                <Button
                  className="mt-6"
                  onClick={() => void accept()}
                  disabled={invitationState.isLoading}
                >
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  <span>
                    {invitationState.isLoading
                      ? "Accepting…"
                      : "Accept invitation"}
                  </span>
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm leading-6 text-ink-secondary">
                  Sign in first. The link can only be accepted by an account
                  with the same verified email address it was sent to.
                </p>
                <Link
                  href={`/login?next=${encodeURIComponent("/event-staff/invitation")}`}
                  className={buttonStyles({
                    variant: "primary",
                    className: "mt-6",
                  })}
                >
                  Sign in to accept
                </Link>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
