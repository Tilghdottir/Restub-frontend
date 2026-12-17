"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Header from "../../components/ui/Header"
import MarketplaceFooter from "./_components/MarketplaceFooter"
import MarketplaceHero from "./_components/MarketplaceHero"
import MarketplaceHowItWorks from "./_components/MarketplaceHowItWorks"
import MarketplaceListingResults from "./_components/MarketplaceListingResults"
import {
  MarketplaceCategoryFilter,
  MarketplaceSearchInput,
  type MarketplaceSort,
  type MarketplaceTypeFilter,
} from "./_components/MarketplaceFilters"
import type { ListingSummary } from "../../lib/listings/models"
import { isTicketPackage } from "../../lib/listings/ticket-types"
import { getApiErrorMessage } from "../../lib/rtk-api"
import { useLazyGetListingsQuery } from "../../lib/listings/rtk"

function matchesTypeFilter(
  listing: ListingSummary,
  filter: MarketplaceTypeFilter,
): boolean {
  if (filter === "all") return true
  const type = listing.ticketType ?? "general_admission"
  const categoryText = (listing.ticketCategory ?? "").toLowerCase()
  if (filter === "ga") {
    return (
      type === "general_admission" ||
      type === "standing" ||
      categoryText.includes("general")
    )
  }
  if (filter === "seated") {
    return type === "reserved_seating" || type === "accessible"
  }
  return isTicketPackage(type) || categoryText.includes("vip")
}

export default function BrowsePage() {
  const [activeFilter, setActiveFilter] = useState<MarketplaceTypeFilter>("all")
  const [sortBy, setSortBy] = useState<MarketplaceSort>("featured")
  const [searchQuery, setSearchQuery] = useState("")
  const [listings, setListings] = useState<ListingSummary[]>([])
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null)
  const [fetchListings, { isLoading }] = useLazyGetListingsQuery()

  const loadInitialListings = useCallback(() => {
    setErrorMessage(null)
    return fetchListings({ limit: 24 })
      .unwrap()
      .then((result) => {
        setListings(result.items)
        setNextCursor(result.nextCursor)
        setHasMore(result.hasMore)
      })
      .catch((error: unknown) => {
        setErrorMessage(getApiErrorMessage(error, "Unable to load listings."))
      })
  }, [fetchListings])

  useEffect(() => {
    let active = true
    fetchListings({ limit: 24 })
      .unwrap()
      .then((result) => {
        if (!active) return
        setListings(result.items)
        setNextCursor(result.nextCursor)
        setHasMore(result.hasMore)
      })
      .catch((error: unknown) => {
        if (!active) return
        setErrorMessage(getApiErrorMessage(error, "Unable to load listings."))
      })

    return () => {
      active = false
    }
  }, [fetchListings])

  const loadMore = async () => {
    if (!nextCursor || isLoadingMore) return
    setIsLoadingMore(true)
    setLoadMoreError(null)
    try {
      const result = await fetchListings({
        limit: 24,
        cursor: nextCursor,
      }).unwrap()
      setListings((current) => [...current, ...result.items])
      setNextCursor(result.nextCursor)
      setHasMore(result.hasMore)
    } catch (error) {
      setLoadMoreError(getApiErrorMessage(error, "Please try again."))
    } finally {
      setIsLoadingMore(false)
    }
  }

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const base = listings.filter((listing) => {
      const matchType = matchesTypeFilter(listing, activeFilter)
      const matchSearch =
        !query ||
        listing.eventTitle.toLowerCase().includes(query) ||
        listing.venue.toLowerCase().includes(query) ||
        (listing.ticketCategory ?? "").toLowerCase().includes(query)
      return matchType && matchSearch
    })

    if (sortBy === "price_asc") {
      return [...base].sort((a, b) => a.askingPrice - b.askingPrice)
    }
    if (sortBy === "price_desc") {
      return [...base].sort((a, b) => b.askingPrice - a.askingPrice)
    }
    return base
  }, [activeFilter, listings, searchQuery, sortBy])

  const hasActiveFilters =
    activeFilter !== "all" || searchQuery.trim().length > 0

  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <MarketplaceHero listings={listings} />

        <MarketplaceSearchInput
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <MarketplaceCategoryFilter
          activeFilter={activeFilter}
          sortBy={sortBy}
          resultCount={filtered.length}
          onFilterChange={setActiveFilter}
          onSortChange={setSortBy}
        />

        <MarketplaceListingResults
          listings={filtered}
          isLoading={isLoading}
          error={errorMessage}
          hasActiveFilters={hasActiveFilters}
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          loadMoreError={loadMoreError}
          onClearFilters={() => {
            setActiveFilter("all")
            setSearchQuery("")
          }}
          onRetry={() => void loadInitialListings()}
          onLoadMore={() => void loadMore()}
        />

        <MarketplaceHowItWorks />
      </main>

      <MarketplaceFooter />
    </div>
  )
}
