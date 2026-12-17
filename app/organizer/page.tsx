"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Building2, CheckCircle2 } from "lucide-react"
import OrganizerPageShell from "../../components/organizer/OrganizerPageShell"
import Badge from "../../components/ui/Badge"
import Button from "../../components/ui/Button"
import Input from "../../components/ui/Input"
import ResourceCard from "../../components/ui/ResourceCard"
import { ProtectedRoute } from "../../components/ui/ProtectedRoute"
import { useAuth } from "../../lib/auth/useAuth"
import { useSetOrganizerContextMutation } from "../../lib/auth/rtk"
import { getApiErrorMessage } from "../../lib/rtk-api"
import { useApplyAsOrganizerMutation } from "../../lib/organizers/rtk"
import type { OrganizerStatus } from "../../lib/organizers/types"

const STATUS_BADGE_VARIANT: Record<
  OrganizerStatus,
  "success" | "warning" | "danger" | "neutral"
> = {
  approved: "success",
  pending: "warning",
  suspended: "danger",
  rejected: "danger",
}

export default function OrganizerApplicationPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [apply, applyState] = useApplyAsOrganizerMutation()
  const [setContext] = useSetOrganizerContextMutation()
  const [openingProfileId, setOpeningProfileId] = useState<string | null>(null)
  const [workspaceError, setWorkspaceError] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  const submitApplication = async (
    formEvent: React.FormEvent<HTMLFormElement>,
  ) => {
    formEvent.preventDefault()
    const name = displayName.trim()
    if (name.length < 2 || name.length > 200) {
      setError("Enter an organizer name between 2 and 200 characters.")
      return
    }
    setError("")
    setNotice("")
    try {
      await apply(name).unwrap()
      setNotice("Your organizer application was submitted.")
      setDisplayName("")
    } catch (applicationError) {
      setError(
        getApiErrorMessage(
          applicationError,
          "Your application could not be submitted.",
        ),
      )
    }
  }

  const openWorkspace = async (organizerProfileId: string) => {
    setWorkspaceError("")
    setOpeningProfileId(organizerProfileId)
    try {
      await setContext(organizerProfileId).unwrap()
      router.push("/organizer/events")
      router.refresh()
    } catch (contextError) {
      setWorkspaceError(
        getApiErrorMessage(
          contextError,
          "Unable to open this organizer workspace.",
        ),
      )
      setOpeningProfileId(null)
    }
  }

  return (
    <ProtectedRoute loginPath="/login">
      <OrganizerPageShell eyebrow="Organizer" title="Your organizer workspaces">
        <div className="space-y-6">
          {workspaceError ? (
            <p
              role="alert"
              className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
            >
              {workspaceError}
            </p>
          ) : null}

          {user?.organizerMemberships.length ? (
            <div className="grid gap-4">
              {user.organizerMemberships.map((membership) => {
                const isOpening =
                  openingProfileId === membership.organizerProfileId
                const badgeVariant =
                  STATUS_BADGE_VARIANT[
                    membership.status as OrganizerStatus
                  ] ?? "neutral"
                return (
                  <ResourceCard key={membership.organizerProfileId}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="neutral" className="capitalize">
                            {membership.role}
                          </Badge>
                          <Badge variant={badgeVariant} className="capitalize">
                            {membership.status}
                          </Badge>
                        </div>
                        <h2 className="font-display text-xl font-bold text-ink">
                          {membership.displayName}
                        </h2>
                        <p className="text-sm capitalize text-ink-secondary">
                          Application status: {membership.status}
                        </p>
                      </div>
                      {membership.status === "approved" ? (
                        <Button
                          variant="primary"
                          disabled={openingProfileId !== null}
                          onClick={() =>
                            void openWorkspace(membership.organizerProfileId)
                          }
                        >
                          <span>
                            {isOpening ? "Opening…" : "Open workspace"}
                          </span>
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Button>
                      ) : null}
                    </div>
                  </ResourceCard>
                )
              })}
            </div>
          ) : null}

          <ResourceCard>
            <div className="flex items-start gap-3.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-subtle text-ink">
                <Building2 className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Apply to manage an organization
                </h2>
                <p className="mt-1 text-sm leading-6 text-ink-secondary">
                  Use your existing ReStub account. Approved workspaces will
                  appear here and can be switched without signing out.
                </p>
              </div>
            </div>

            <form
              onSubmit={submitApplication}
              className="mt-6 max-w-lg space-y-4"
            >
              <Input
                id="organizer-display-name"
                name="displayName"
                label="Organization name"
                autoComplete="organization"
                maxLength={200}
                required
                placeholder="e.g. Eko Live Productions"
                value={displayName}
                onChange={(input) => {
                  setDisplayName(input.target.value)
                  if (error) setError("")
                }}
              />
              {error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger"
                >
                  {error}
                </p>
              ) : null}
              {notice ? (
                <p
                  role="status"
                  className="flex items-center gap-2 rounded-xl border border-success-border bg-success-soft px-3.5 py-2.5 text-sm font-medium text-success"
                >
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  <span>{notice}</span>
                </p>
              ) : null}
              <Button type="submit" disabled={applyState.isLoading}>
                {applyState.isLoading ? "Submitting…" : "Submit application"}
              </Button>
            </form>
          </ResourceCard>
        </div>
      </OrganizerPageShell>
    </ProtectedRoute>
  )
}
