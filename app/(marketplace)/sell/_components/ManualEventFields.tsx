import Input from "../../../../components/ui/Input"

export default function ManualEventFields({
  disabled,
  name,
  onNameChange,
  url,
  onUrlChange,
  date,
  onDateChange,
  time,
  onTimeChange,
  venue,
  onVenueChange,
}: {
  disabled: boolean
  name: string
  onNameChange: (value: string) => void
  url: string
  onUrlChange: (value: string) => void
  date: string
  onDateChange: (value: string) => void
  time: string
  onTimeChange: (value: string) => void
  venue: string
  onVenueChange: (value: string) => void
}) {
  return (
    <div className="mt-4 grid gap-4 rounded-xl border border-border bg-canvas p-4 md:grid-cols-2">
      <Input
        id="manual-event-name"
        label="Event name"
        required
        disabled={disabled}
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        placeholder="e.g. Lagos Music Week"
      />
      <Input
        id="manual-event-url"
        label="Event ticket page URL"
        type="url"
        required
        disabled={disabled}
        value={url}
        onChange={(event) => onUrlChange(event.target.value)}
        placeholder="https://partner.example/event"
      />
      <Input
        id="manual-event-date"
        label="Event date (optional)"
        type="date"
        disabled={disabled}
        value={date}
        onChange={(event) => onDateChange(event.target.value)}
      />
      <Input
        id="manual-event-time"
        label="Event time (optional)"
        type="time"
        disabled={disabled}
        value={time}
        onChange={(event) => onTimeChange(event.target.value)}
      />
      <Input
        id="manual-event-venue"
        label="Venue (optional)"
        disabled={disabled}
        value={venue}
        onChange={(event) => onVenueChange(event.target.value)}
        placeholder="e.g. Landmark Centre, Victoria Island"
        containerClassName="md:col-span-2"
      />
    </div>
  )
}
