import { ArrowUpDown, Search, X } from "lucide-react"

export type MarketplaceTypeFilter = "all" | "ga" | "seated" | "vip"
export type MarketplaceSort = "featured" | "price_asc" | "price_desc"

const FILTER_OPTIONS: Array<{ id: MarketplaceTypeFilter; label: string }> = [
  { id: "all", label: "All tickets" },
  { id: "ga", label: "General Admission" },
  { id: "seated", label: "Seated" },
  { id: "vip", label: "VIP & Packages" },
]

export function MarketplaceSearchInput({
  searchQuery,
  onSearchChange,
}: {
  searchQuery: string
  onSearchChange: (value: string) => void
}) {
  return (
    <search aria-label="Search resale listings" className="mb-5">
      <div className="relative max-w-xl">
        <label htmlFor="marketplace-search" className="sr-only">
          Search events, venues, or ticket categories
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
          aria-hidden="true"
        />
        <input
          id="marketplace-search"
          type="search"
          placeholder="Search events, venues, or ticket types…"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          className="min-h-12 w-full rounded-2xl border border-border-strong bg-card py-2.5 pr-11 pl-10 text-base sm:text-sm text-ink placeholder:text-ink-muted transition-colors hover:border-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </search>
  )
}

export function MarketplaceCategoryFilter({
  activeFilter,
  sortBy,
  resultCount,
  onFilterChange,
  onSortChange,
}: {
  activeFilter: MarketplaceTypeFilter
  sortBy: MarketplaceSort
  resultCount: number
  onFilterChange: (value: MarketplaceTypeFilter) => void
  onSortChange: (value: MarketplaceSort) => void
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div
        role="group"
        aria-label="Filter by ticket type"
        className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
      >
        {FILTER_OPTIONS.map((option) => {
          const active = activeFilter === option.id
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onFilterChange(option.id)}
              className={[
                "min-h-10 shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                active
                  ? "border-ink bg-ink text-stage-ink"
                  : "border-border bg-card text-ink-secondary hover:border-border-strong hover:text-ink",
              ].join(" ")}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <span className="font-mono-data text-xs text-ink-muted">
          {resultCount} {resultCount === 1 ? "listing" : "listings"}
        </span>
        <div className="relative">
          <label htmlFor="marketplace-sort" className="sr-only">
            Sort listings
          </label>
          <ArrowUpDown
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <select
            id="marketplace-sort"
            value={sortBy}
            onChange={(event) =>
              onSortChange(event.target.value as MarketplaceSort)
            }
            className="min-h-10 rounded-xl border border-border bg-card py-2 pr-3 pl-8 text-xs font-semibold text-ink transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  )
}
