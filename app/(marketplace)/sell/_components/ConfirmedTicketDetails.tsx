"use client"

import Input from "../../../../components/ui/Input"
import Select from "../../../../components/ui/Select"
import { LISTING_TICKET_TYPES } from "../../../../lib/listings/types"
import type {
  ListingTicketDetails,
  ListingTicketType,
} from "../../../../lib/listings/types"
import {
  isTicketPackage,
  LISTING_TICKET_TYPE_LABELS,
} from "../../../../lib/listings/ticket-types"

type DetailField = Exclude<keyof ListingTicketDetails, "includedAdmissions">

export default function ConfirmedTicketDetails({
  ticketCategory,
  onTicketCategoryChange,
  ticketType,
  onTicketTypeChange,
  ticketDetails,
  onTicketDetailsChange,
  quantity,
  onQuantityChange,
  isFormLocked,
  isSubmitting,
  hasPendingSubmission,
}: {
  ticketCategory: string
  onTicketCategoryChange: (value: string) => void
  ticketType: ListingTicketType
  onTicketTypeChange: (value: ListingTicketType) => void
  ticketDetails: ListingTicketDetails
  onTicketDetailsChange: (
    field: keyof ListingTicketDetails,
    value: string | number,
  ) => void
  quantity: number
  onQuantityChange: (value: number) => void
  isFormLocked: boolean
  isSubmitting: boolean
  hasPendingSubmission: boolean
}) {
  const isPackage = isTicketPackage(ticketType)

  const renderDetailInput = (
    label: string,
    field: DetailField,
    options: {
      required?: boolean
      wide?: boolean
      multiline?: boolean
    } = {},
  ) => {
    const fieldId = `ticket-${field}`

    if (options.multiline) {
      return (
        <div className={options.wide ? "md:col-span-2" : undefined}>
          <label
            className="mb-1.5 block text-xs font-semibold text-ink"
            htmlFor={fieldId}
          >
            {label}
          </label>
          <textarea
            id={fieldId}
            required={options.required}
            disabled={isFormLocked}
            value={ticketDetails[field] ?? ""}
            onChange={(event) =>
              onTicketDetailsChange(field, event.target.value)
            }
            rows={3}
            className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-base text-ink transition-colors hover:border-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet disabled:bg-subtle disabled:text-ink-muted sm:text-sm"
          />
        </div>
      )
    }

    return (
      <Input
        id={fieldId}
        label={label}
        required={options.required}
        disabled={isFormLocked}
        value={ticketDetails[field] ?? ""}
        onChange={(event) => onTicketDetailsChange(field, event.target.value)}
        containerClassName={options.wide ? "md:col-span-2" : undefined}
      />
    )
  }

  return (
    <>
      <h2 className="mb-4 font-display text-sm font-bold tracking-wider text-ink uppercase">
        Confirm ticket details
      </h2>
      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <Input
          id="ticket-category"
          label="Ticket tier or package name"
          required
          maxLength={100}
          disabled={isFormLocked}
          value={ticketCategory}
          onChange={(event) => onTicketCategoryChange(event.target.value)}
          placeholder="e.g. Early Bird, VIP Lounge, Lovers Table"
        />

        <Select
          id="ticket-type"
          label="Ticket structure"
          disabled={isFormLocked}
          value={ticketType}
          onChange={(event) => {
            const nextTicketType = event.target.value as ListingTicketType
            onTicketTypeChange(nextTicketType)
          }}
        >
          {LISTING_TICKET_TYPES.map((type) => (
            <option key={type} value={type}>
              {LISTING_TICKET_TYPE_LABELS[type]}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {ticketType === "reserved_seating" ? (
          <>
            {renderDetailInput("Section", "section")}
            {renderDetailInput("Row", "row")}
            {renderDetailInput("Seat numbers", "seatNumbers")}
          </>
        ) : null}
        {ticketType === "general_admission" || ticketType === "standing"
          ? renderDetailInput("Area or access tier (optional)", "accessArea", {
              wide: true,
            })
          : null}
        {ticketType === "pass_session" ? (
          <>
            {renderDetailInput("Pass or session", "sessionName", {
              required: true,
            })}
            {renderDetailInput("Area or stage (optional)", "accessArea")}
          </>
        ) : null}
        {isPackage ? (
          <>
            {renderDetailInput("Package name (optional)", "packageName")}
            <Input
              id="ticket-included-admissions"
              label="Admissions included per package"
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              step={1}
              required
              disabled={isFormLocked}
              value={ticketDetails.includedAdmissions ?? ""}
              onChange={(event) =>
                onTicketDetailsChange(
                  "includedAdmissions",
                  Number(event.target.value),
                )
              }
              className="font-mono-data"
            />
          </>
        ) : null}
        {ticketType === "accessible" ? (
          <>
            {renderDetailInput("Accessibility details", "accessibilityNotes", {
              required: true,
              wide: true,
              multiline: true,
            })}
            {renderDetailInput("Section (optional)", "section")}
            {renderDetailInput("Seat numbers (optional)", "seatNumbers")}
          </>
        ) : null}
        {ticketType === "other"
          ? renderDetailInput("Ticket details", "otherDetails", {
              required: true,
              wide: true,
              multiline: true,
            })
          : null}

        <Input
          id="confirmed-ticket-quantity"
          label="Quantity"
          type="number"
          inputMode="numeric"
          min={1}
          max={10}
          step={1}
          required
          disabled={isSubmitting || hasPendingSubmission}
          value={quantity}
          onChange={(event) => onQuantityChange(Number(event.target.value) || 1)}
          className="font-mono-data"
        />
      </div>
    </>
  )
}
