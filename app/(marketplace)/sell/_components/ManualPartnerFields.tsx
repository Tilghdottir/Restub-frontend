import Input from "../../../../components/ui/Input"
import type { CatalogPartner } from "../../../../lib/events/models"
import PartnerMatchSuggestions from "./PartnerMatchSuggestions"

export default function ManualPartnerFields({
  disabled,
  name,
  onNameChange,
  website,
  onWebsiteChange,
  searchTerm,
  searchedTerm,
  matches,
  isSearching,
  hasSearchError,
  confirmedNewPartner,
  onRetrySearch,
  onSelectMatch,
  onConfirmNew,
}: {
  disabled: boolean
  name: string
  onNameChange: (value: string) => void
  website: string
  onWebsiteChange: (value: string) => void
  searchTerm: string
  searchedTerm: string
  matches: CatalogPartner[]
  isSearching: boolean
  hasSearchError: boolean
  confirmedNewPartner: boolean
  onRetrySearch: () => void
  onSelectMatch: (partner: CatalogPartner) => void
  onConfirmNew: () => void
}) {
  return (
    <div className="mt-4 space-y-4 rounded-xl border border-border bg-canvas p-4">
      <Input
        id="manual-partner-name"
        label="Partner name"
        required
        disabled={disabled}
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        placeholder="Enter partner name"
      />
      <Input
        id="manual-partner-url"
        label="Partner website (optional)"
        type="url"
        disabled={disabled}
        value={website}
        onChange={(event) => onWebsiteChange(event.target.value)}
        placeholder="https://example.com"
        hint="We’ll check existing partners to help you select the canonical record and avoid duplicate names."
      />
      <PartnerMatchSuggestions
        searchTerm={searchTerm}
        searchedTerm={searchedTerm}
        matches={matches}
        isSearching={isSearching}
        hasSearchError={hasSearchError}
        confirmedNewPartner={confirmedNewPartner}
        onRetry={onRetrySearch}
        onSelect={onSelectMatch}
        onConfirmNew={onConfirmNew}
      />
    </div>
  )
}
