"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import OrganizerPageShell from "../../../../../components/organizer/OrganizerPageShell"
import Button, { buttonStyles } from "../../../../../components/ui/Button"
import Input from "../../../../../components/ui/Input"
import ResourceCard from "../../../../../components/ui/ResourceCard"
import { getApiErrorMessage } from "../../../../../lib/rtk-api"
import { useCreateOrganizerEventMutation } from "../../../../../lib/organizers/rtk"

export default function CreateOrganizerEventPage() {
  const router = useRouter()
  const [createEvent, createState] = useCreateOrganizerEventMutation()
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [venue, setVenue] = useState("")
  const [address, setAddress] = useState("")
  const [startsAt, setStartsAt] = useState("")
  const [endsAt, setEndsAt] = useState("")
  const [validationError, setValidationError] = useState("")

  const clearValidation = () => {
    if (validationError) setValidationError("")
  }

  const submit = async (formEvent: React.FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    const start = new Date(startsAt)
    const end = new Date(endsAt)
    if (
      !title.trim() ||
      title.trim().length > 200 ||
      !venue.trim() ||
      venue.trim().length > 200 ||
      !Number.isFinite(start.getTime()) ||
      !Number.isFinite(end.getTime()) ||
      start >= end
    ) {
      setValidationError(
        "Enter an event name, venue, and valid dates with the end after the start.",
      )
      return
    }
    setValidationError("")
    try {
      const event = await createEvent({
        title: title.trim(),
        venue: venue.trim(),
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(address.trim() ? { address: address.trim() } : {}),
      }).unwrap()
      router.push(`/organizer/events/${encodeURIComponent(event.id)}`)
    } catch {
      return
    }
  }

  return (
    <OrganizerPageShell
      eyebrow="Organizer"
      title="Create a draft event"
      headerAction={
        <Link
          href="/organizer/events"
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          Cancel
        </Link>
      }
    >
      <ResourceCard>
        <p className="mb-6 text-sm leading-6 text-ink-secondary">
          Event dates are sent to the API as ISO 8601 timestamps. Create the
          draft first, then add ticket inventory before publishing.
        </p>
        <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Event name"
            required
            maxLength={200}
            containerClassName="sm:col-span-2"
            placeholder="e.g. Lagos Music Week"
            value={title}
            onChange={(input) => {
              setTitle(input.target.value)
              clearValidation()
            }}
          />
          <Input
            label="Venue"
            required
            maxLength={200}
            placeholder="e.g. Landmark Event Centre"
            value={venue}
            onChange={(input) => {
              setVenue(input.target.value)
              clearValidation()
            }}
          />
          <Input
            label="Address (optional)"
            maxLength={300}
            placeholder="Street, city"
            value={address}
            onChange={(input) => {
              setAddress(input.target.value)
              clearValidation()
            }}
          />
          <Input
            label="Starts at"
            required
            type="datetime-local"
            value={startsAt}
            onChange={(input) => {
              setStartsAt(input.target.value)
              clearValidation()
            }}
          />
          <Input
            label="Ends at"
            required
            type="datetime-local"
            value={endsAt}
            onChange={(input) => {
              setEndsAt(input.target.value)
              clearValidation()
            }}
          />
          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="event-description"
              className="block text-xs font-semibold text-ink"
            >
              Description (optional)
            </label>
            <textarea
              id="event-description"
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(input) => {
                setDescription(input.target.value)
                clearValidation()
              }}
              placeholder="Lineup highlights, gate opening notes, or age policies"
              className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted hover:border-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet sm:text-sm"
            />
          </div>

          {validationError ? (
            <p
              role="alert"
              className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger sm:col-span-2"
            >
              {validationError}
            </p>
          ) : null}
          {createState.error ? (
            <p
              role="alert"
              className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger sm:col-span-2"
            >
              {getApiErrorMessage(
                createState.error,
                "The draft event could not be created.",
              )}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <Button type="submit" disabled={createState.isLoading}>
              {createState.isLoading ? "Creating…" : "Create draft"}
            </Button>
            <Link
              href="/organizer/events"
              className={buttonStyles({ variant: "ghost" })}
            >
              Back to events
            </Link>
          </div>
        </form>
      </ResourceCard>
    </OrganizerPageShell>
  )
}
