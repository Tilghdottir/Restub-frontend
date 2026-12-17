import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Select from "../../../../components/ui/Select"
import type { CatalogEvent } from "../../../../lib/events/models"

export default function CatalogEventSelector({
  events,
  selectedPartner,
  value,
  disabled,
  isFetching,
  error,
  onRetry,
  onChange,
}: {
  events: CatalogEvent[]
  selectedPartner: boolean
  value: string
  disabled: boolean
  isFetching: boolean
  error: unknown
  onRetry: () => void
  onChange: (value: string) => void
}) {
  if (!error && !isFetching && !selectedPartner) return null

  return (
    <div className="mt-4 space-y-3">
      {error ? (
        <ApiErrorNotice
          error={error}
          fallback="Unable to load events."
          onRetry={onRetry}
        />
      ) : null}

      {selectedPartner ? (
        <Select
          id="catalog-event"
          label="Select catalog event"
          value={value}
          disabled={isFetching || disabled}
          hint={isFetching ? "Loading events…" : undefined}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">--- Select event ---</option>
          {events.map((event) => (
            <option key={event.id} value={String(event.id)}>
              {event.name}
            </option>
          ))}
          <option value="__manual__">Other / enter event</option>
        </Select>
      ) : isFetching ? (
        <p className="text-xs text-ink-secondary">Loading events…</p>
      ) : null}
    </div>
  )
}
