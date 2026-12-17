import { AlertCircle, CheckCircle2, RefreshCw } from "lucide-react"
import type { CatalogPartner } from "../../../../lib/events/models"

export default function PartnerMatchSuggestions({
  searchTerm,
  searchedTerm,
  matches,
  isSearching,
  hasSearchError,
  confirmedNewPartner,
  onRetry,
  onSelect,
  onConfirmNew,
}: {
  searchTerm: string
  searchedTerm: string
  matches: CatalogPartner[]
  isSearching: boolean
  hasSearchError: boolean
  confirmedNewPartner: boolean
  onRetry: () => void
  onSelect: (partner: CatalogPartner) => void
  onConfirmNew: () => void
}) {
  if (isSearching) {
    return (
      <p className="text-xs text-ink-secondary" role="status">
        Checking existing partners…
      </p>
    )
  }

  if (hasSearchError) {
    return (
      <div className="space-y-2 rounded-xl border border-danger-border bg-danger-soft p-3 text-danger">
        <p className="flex items-center gap-1.5 text-xs font-medium" role="alert">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Could not check the partner catalog. Retry before continuing.</span>
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
        >
          <RefreshCw className="size-3" aria-hidden="true" />
          Retry partner search
        </button>
      </div>
    )
  }

  if (searchedTerm !== searchTerm || searchTerm.length < 2) return null

  if (matches.length === 0) {
    return (
      <p
        className="flex items-center gap-1.5 text-xs font-medium text-success"
        role="status"
      >
        <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
        <span>No close matches found. You can continue with a new partner.</span>
      </p>
    )
  }

  return (
    <div className="rounded-xl border border-warning-border bg-warning-soft p-3.5 text-warning">
      <p className="mb-2.5 text-xs font-semibold">
        These existing partners may match:
      </p>
      <div className="space-y-2">
        {matches.map((partner) => (
          <button
            key={partner.id}
            type="button"
            onClick={() => onSelect(partner)}
            className="block w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-left transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            <span className="block text-xs font-semibold text-ink">
              {partner.name}
            </span>
            {partner.websiteUrl ? (
              <span className="block font-mono-data text-[11px] text-ink-muted">
                {partner.websiteUrl}
              </span>
            ) : null}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onConfirmNew}
        className="mt-3 text-xs font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
      >
        None of these match; use a different partner
      </button>
      {confirmedNewPartner ? (
        <p className="mt-2 text-xs">
          We’ll still prevent creating a likely duplicate on the server.
        </p>
      ) : null}
    </div>
  )
}
