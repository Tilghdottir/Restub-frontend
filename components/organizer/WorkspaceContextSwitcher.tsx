"use client"

import { useId, useState } from "react"
import { useRouter } from "next/navigation"
import { getApiErrorMessage } from "../../lib/rtk-api"
import { useSetOrganizerContextMutation } from "../../lib/auth/rtk"
import { useAuth } from "../../lib/auth/useAuth"

export default function WorkspaceContextSwitcher({
  className = "",
}: {
  className?: string
}) {
  const router = useRouter()
  const selectId = useId()
  const { user, isLoading } = useAuth()
  const [setContext, { isLoading: isSaving }] = useSetOrganizerContextMutation()
  const [error, setError] = useState("")

  if (!user || isLoading || user.organizerMemberships.length === 0) return null

  const changeContext = async (value: string) => {
    const organizerProfileId = value || null
    if (organizerProfileId === user.activeOrganizerProfileId) return
    setError("")
    try {
      await setContext(organizerProfileId).unwrap()
      router.push(organizerProfileId ? "/organizer" : "/account")
      router.refresh()
    } catch (contextError) {
      setError(
        getApiErrorMessage(
          contextError,
          "Unable to switch workspaces. Please try again.",
        ),
      )
    }
  }

  return (
    <div className={className}>
      <label className="sr-only" htmlFor={selectId}>
        Active workspace
      </label>
      <select
        id={selectId}
        value={user.activeOrganizerProfileId ?? ""}
        disabled={isSaving}
        onChange={(event) => void changeContext(event.target.value)}
        className="w-full max-w-56 rounded-xl border border-border-strong bg-card px-3 py-2 text-xs font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:opacity-60"
      >
        <option value="">Customer account</option>
        {user.organizerMemberships.map((membership) => (
          <option
            key={membership.organizerProfileId}
            value={membership.organizerProfileId}
          >
            {membership.displayName}
            {membership.status !== "approved" ? ` (${membership.status})` : ""}
          </option>
        ))}
      </select>
      {error ? (
        <p role="alert" className="mt-1 text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
