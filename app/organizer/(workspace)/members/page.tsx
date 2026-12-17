"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRightLeft, CheckCircle2, RefreshCw, Trash2, UserPlus } from "lucide-react"
import OrganizerPageShell from "../../../../components/organizer/OrganizerPageShell"
import Badge from "../../../../components/ui/Badge"
import Button from "../../../../components/ui/Button"
import Dialog from "../../../../components/ui/Dialog"
import Input from "../../../../components/ui/Input"
import ResourceCard from "../../../../components/ui/ResourceCard"
import Select from "../../../../components/ui/Select"
import { Skeleton } from "../../../../components/ui/Skeleton"
import { useAuth } from "../../../../lib/auth/useAuth"
import {
  useAddOrganizerMemberMutation,
  useGetOrganizerMembersQuery,
  useRemoveOrganizerMemberMutation,
  useTransferOrganizerOwnershipMutation,
  useUpdateOrganizerMemberRoleMutation,
} from "../../../../lib/organizers/rtk"
import type {
  OrganizerMember,
  OrganizerMemberRole,
} from "../../../../lib/organizers/types"
import { getApiErrorMessage } from "../../../../lib/rtk-api"

type PendingMemberAction = {
  type: "remove" | "transfer"
  member: OrganizerMember
}

export default function OrganizerMembersPage() {
  const router = useRouter()
  const { user, isLoading: isAuthLoading } = useAuth()
  const profileId = user?.activeOrganizerProfileId ?? ""
  const membership = user?.organizerMemberships.find(
    (item) => item.organizerProfileId === profileId,
  )
  const isOwner = membership?.role === "owner"
  const {
    data: members = [],
    error: membersError,
    isLoading: isLoadingMembers,
    isFetching: isFetchingMembers,
    refetch,
  } = useGetOrganizerMembersQuery(profileId, { skip: !profileId || !isOwner })
  const [addMember, addState] = useAddOrganizerMemberMutation()
  const [updateRole, updateRoleState] = useUpdateOrganizerMemberRoleMutation()
  const [removeMember, removeState] = useRemoveOrganizerMemberMutation()
  const [transferOwnership, transferState] =
    useTransferOrganizerOwnershipMutation()

  const [email, setEmail] = useState("")
  const [role, setRole] =
    useState<Exclude<OrganizerMemberRole, "owner">>("manager")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [pendingAction, setPendingAction] =
    useState<PendingMemberAction | null>(null)

  const resetMutations = () => {
    addState.reset()
    updateRoleState.reset()
    removeState.reset()
    transferState.reset()
  }

  const submitMember = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!profileId) return
    resetMutations()
    setError("")
    setNotice("")
    try {
      await addMember({
        organizerProfileId: profileId,
        email: email.trim(),
        role,
      }).unwrap()
      setEmail("")
      setNotice("Team member added.")
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, "The team member could not be added."),
      )
    }
  }

  const changeRole = async (
    userId: string,
    nextRole: Exclude<OrganizerMemberRole, "owner">,
  ) => {
    if (!profileId) return
    resetMutations()
    setError("")
    setNotice("")
    try {
      await updateRole({
        organizerProfileId: profileId,
        userId,
        role: nextRole,
      }).unwrap()
      setNotice("Team member role updated.")
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "The team member role could not be updated.",
        ),
      )
    }
  }

  const confirmPendingAction = async () => {
    if (!profileId || !pendingAction) return
    resetMutations()
    setError("")
    setNotice("")
    try {
      if (pendingAction.type === "remove") {
        await removeMember({
          organizerProfileId: profileId,
          userId: pendingAction.member.userId,
        }).unwrap()
        setNotice("Workspace access removed.")
        setPendingAction(null)
      } else {
        await transferOwnership({
          organizerProfileId: profileId,
          newOwnerId: pendingAction.member.userId,
        }).unwrap()
        setPendingAction(null)
        router.replace("/organizer/events")
        router.refresh()
      }
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          pendingAction.type === "remove"
            ? "Workspace access could not be removed."
            : "Ownership could not be transferred.",
        ),
      )
      setPendingAction(null)
    }
  }

  const mutationError =
    addState.error ??
    updateRoleState.error ??
    removeState.error ??
    transferState.error

  const isConfirmBusy = removeState.isLoading || transferState.isLoading

  return (
    <OrganizerPageShell eyebrow="Organizer" title="Team members">
      {isAuthLoading ? (
        <div className="space-y-4">
          <p role="status" className="sr-only">
            Checking workspace access…
          </p>
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : !isOwner ? (
        <ResourceCard>
          <p className="text-sm text-ink-secondary">
            Only workspace owners can manage team members.
          </p>
        </ResourceCard>
      ) : (
        <div className="space-y-6">
          {error || mutationError ? (
            <p
              role="alert"
              className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
            >
              {error ||
                getApiErrorMessage(
                  mutationError,
                  "The requested team change could not be completed.",
                )}
            </p>
          ) : null}
          {notice ? (
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-success"
            >
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              <span>{notice}</span>
            </p>
          ) : null}

          <ResourceCard>
            <h2 className="font-display text-lg font-bold text-ink">
              Add a member
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-ink-secondary">
              The person must already have a ReStub account with a verified
              email. Owners can grant manager or finance access.
            </p>
            <form
              onSubmit={submitMember}
              className="mt-5 grid max-w-2xl gap-4 sm:grid-cols-[1fr_11rem_auto] sm:items-end"
            >
              <Input
                label="Verified account email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Select
                label="Role"
                value={role}
                onChange={(event) =>
                  setRole(
                    event.target.value as Exclude<OrganizerMemberRole, "owner">,
                  )
                }
              >
                <option value="manager">Manager</option>
                <option value="finance">Finance</option>
              </Select>
              <Button type="submit" disabled={addState.isLoading}>
                <UserPlus className="size-4" aria-hidden="true" />
                <span>{addState.isLoading ? "Adding…" : "Add member"}</span>
              </Button>
            </form>
          </ResourceCard>

          <ResourceCard>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-ink">
                Workspace access
              </h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void refetch()}
                disabled={isLoadingMembers || isFetchingMembers}
              >
                <RefreshCw
                  className={`size-3.5 ${isFetchingMembers ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </Button>
            </div>
            {membersError ? (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
              >
                {getApiErrorMessage(
                  membersError,
                  "Members could not be loaded.",
                )}
              </p>
            ) : isLoadingMembers ? (
              <p role="status" className="mt-4 text-sm text-ink-secondary">
                Loading members…
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {members.map((member) => {
                  const displayLabel =
                    [member.firstName, member.lastName]
                      .filter(Boolean)
                      .join(" ") ||
                    member.email ||
                    member.userId
                  return (
                    <li
                      key={member.userId}
                      className="flex flex-wrap items-center justify-between gap-4 py-4"
                    >
                      <div className="min-w-0">
                        <p className="break-all text-sm font-semibold text-ink">
                          {displayLabel}
                        </p>
                        <p className="break-all text-xs text-ink-muted">
                          {member.email ?? member.userId}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {member.role === "owner" ? (
                          <Badge variant="violet">Owner</Badge>
                        ) : (
                          <>
                            <select
                              aria-label={`Role for ${member.email ?? member.userId}`}
                              value={member.role}
                              onChange={(event) =>
                                void changeRole(
                                  member.userId,
                                  event.target.value as Exclude<
                                    OrganizerMemberRole,
                                    "owner"
                                  >,
                                )
                              }
                              disabled={updateRoleState.isLoading}
                              className="min-h-9 rounded-lg border border-border-strong bg-card px-3 py-1.5 text-xs font-medium capitalize text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-violet disabled:opacity-60"
                            >
                              <option value="manager">Manager</option>
                              <option value="finance">Finance</option>
                            </select>
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={transferState.isLoading}
                              onClick={() =>
                                setPendingAction({
                                  type: "transfer",
                                  member,
                                })
                              }
                            >
                              <ArrowRightLeft
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              <span>Transfer ownership</span>
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={removeState.isLoading}
                              className="text-danger hover:bg-danger-soft"
                              onClick={() =>
                                setPendingAction({
                                  type: "remove",
                                  member,
                                })
                              }
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </Button>
                          </>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </ResourceCard>
        </div>
      )}

      <Dialog
        open={pendingAction !== null}
        onClose={() => {
          if (!isConfirmBusy) setPendingAction(null)
        }}
        dismissible={!isConfirmBusy}
        title={
          pendingAction?.type === "remove"
            ? "Remove workspace access?"
            : "Transfer workspace ownership?"
        }
        description={
          pendingAction?.type === "remove"
            ? `${pendingAction.member.email ?? pendingAction.member.userId} will immediately lose access to this organizer workspace.`
            : `Transfer ownership to ${pendingAction?.member.email ?? pendingAction?.member.userId ?? "this member"}? You will become a manager and the new owner will control member access.`
        }
      >
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button
            variant="secondary"
            disabled={isConfirmBusy}
            onClick={() => setPendingAction(null)}
          >
            Cancel
          </Button>
          <Button
            variant={pendingAction?.type === "remove" ? "danger" : "primary"}
            disabled={isConfirmBusy}
            onClick={() => void confirmPendingAction()}
          >
            {isConfirmBusy
              ? "Updating…"
              : pendingAction?.type === "remove"
                ? "Confirm removal"
                : "Confirm transfer"}
          </Button>
        </div>
      </Dialog>
    </OrganizerPageShell>
  )
}
