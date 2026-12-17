import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Select from "../../../../components/ui/Select"
import type { CatalogPartner } from "../../../../lib/events/models"

export default function PartnerSelector({
  partners,
  selectedPartner,
  value,
  disabled,
  isLoading,
  error,
  onRetry,
  onChange,
}: {
  partners: CatalogPartner[]
  selectedPartner: CatalogPartner | undefined
  value: string
  disabled: boolean
  isLoading: boolean
  error: unknown
  onRetry: () => void
  onChange: (value: string) => void
}) {
  return (
    <div className="space-y-3">
      {error ? (
        <ApiErrorNotice
          error={error}
          fallback="Unable to load event partners."
          onRetry={onRetry}
        />
      ) : null}

      <Select
        id="partner-select"
        label="Select ticket partner"
        value={value}
        disabled={disabled}
        hint={isLoading ? "Loading event partners…" : undefined}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">--- Select partner ---</option>
        {selectedPartner &&
        !partners.some((partner) => partner.id === selectedPartner.id) ? (
          <option value={selectedPartner.id}>{selectedPartner.name}</option>
        ) : null}
        {partners.map((partner) => (
          <option key={partner.id} value={String(partner.id)}>
            {partner.name}
          </option>
        ))}
        <option value="__manual__">Other / enter partner</option>
      </Select>
    </div>
  )
}
