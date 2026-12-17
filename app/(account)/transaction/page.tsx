"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useState } from "react"
import { ReceiptText, RefreshCw, Search } from "lucide-react"
import BuyerPageShell from "../../../components/account/BuyerPageShell"
import SellerPageShell from "../../../components/account/SellerPageShell"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import Button, { buttonStyles } from "../../../components/ui/Button"
import EmptyState from "../../../components/ui/EmptyState"
import ResourceCard from "../../../components/ui/ResourceCard"
import { Skeleton } from "../../../components/ui/Skeleton"
import Toast from "../../../components/ui/Toast"
import {
  useGetPaymentsQuery,
  useLazyGetPaymentsQuery,
} from "../../../lib/account-data/rtk"
import type { TransactionSummary } from "../../../lib/account-data/types"
import TransactionFilters, {
  type DateRange,
  type TransactionType,
} from "./_components/TransactionFilters"
import TransactionList from "./_components/TransactionList"

function csvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`
}

function matchesSearch(
  transaction: TransactionSummary,
  query: string,
): boolean {
  if (!query) return true
  const searchable = [
    transaction.orderId,
    transaction.provider,
    transaction.providerReference,
    transaction.status,
  ]
  return searchable.some((value) => value?.toLowerCase().includes(query))
}

function TransactionPageContent() {
  const searchParams = useSearchParams()
  const isSellerView = searchParams.get("view") === "seller"
  const Shell = isSellerView ? SellerPageShell : BuyerPageShell

  const { data, error, isLoading, isFetching, refetch } =
    useGetPaymentsQuery(undefined)
  const [loadPage] = useLazyGetPaymentsQuery()
  const [transactions, setTransactions] = useState<TransactionSummary[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState<DateRange>("all")
  const [transactionType, setTransactionType] = useState<TransactionType>("all")
  const [search, setSearch] = useState("")
  const [loadingMore, setLoadingMore] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [pageError, setPageError] = useState("")
  const [exportError, setExportError] = useState("")

  useEffect(() => {
    setTransactions(data?.transactions ?? [])
    setNextCursor(data?.hasMore ? data.nextCursor : null)
    setPageError("")
  }, [data])

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase()
    const earliestDate =
      dateRange === "all"
        ? null
        : Date.now() - Number(dateRange) * 24 * 60 * 60 * 1000
    return transactions.filter((transaction) => {
      if (transactionType === "refunds" && transaction.status !== "refunded") {
        return false
      }
      if (transactionType === "payments" && transaction.status === "refunded") {
        return false
      }
      if (earliestDate !== null) {
        const createdAt = new Date(transaction.createdAt).getTime()
        if (!Number.isFinite(createdAt) || createdAt < earliestDate) {
          return false
        }
      }
      return matchesSearch(transaction, query)
    })
  }, [dateRange, search, transactionType, transactions])

  const loadMore = async () => {
    if (!nextCursor || loadingMore) return
    setPageError("")
    setLoadingMore(true)
    try {
      const page = await loadPage(nextCursor).unwrap()
      setTransactions((current) => [
        ...current,
        ...page.transactions.filter(
          (next) => !current.some((item) => item.id === next.id),
        ),
      ])
      setNextCursor(page.hasMore ? page.nextCursor : null)
    } catch {
      setPageError("We couldn’t load more transactions. Try again.")
    } finally {
      setLoadingMore(false)
    }
  }

  const exportTransactions = async () => {
    setExportError("")
    setExporting(true)
    try {
      const complete = [...transactions]
      const seenCursors = new Set<string>()
      let cursor = nextCursor
      while (cursor) {
        if (seenCursors.has(cursor)) {
          throw new Error("The transaction page cursor did not advance.")
        }
        seenCursors.add(cursor)
        const page = await loadPage(cursor).unwrap()
        complete.push(
          ...page.transactions.filter(
            (next) => !complete.some((item) => item.id === next.id),
          ),
        )
        cursor = page.hasMore ? page.nextCursor : null
      }

      const query = search.trim().toLowerCase()
      const earliestDate =
        dateRange === "all"
          ? null
          : Date.now() - Number(dateRange) * 24 * 60 * 60 * 1000
      const rows = complete.filter((transaction) => {
        if (
          transactionType === "refunds" &&
          transaction.status !== "refunded"
        ) {
          return false
        }
        if (
          transactionType === "payments" &&
          transaction.status === "refunded"
        ) {
          return false
        }
        if (earliestDate !== null) {
          const createdAt = new Date(transaction.createdAt).getTime()
          if (!Number.isFinite(createdAt) || createdAt < earliestDate) {
            return false
          }
        }
        return matchesSearch(transaction, query)
      })

      const csv = [
        ["Date", "Order", "Type", "Status", "Amount", "Provider", "Reference"]
          .map(csvCell)
          .join(","),
        ...rows.map((transaction) =>
          [
            transaction.createdAt,
            transaction.orderId,
            transaction.status === "refunded" ? "Refund" : "Payment",
            transaction.status,
            `${transaction.currency} ${transaction.amount.toFixed(2)}`,
            transaction.provider,
            transaction.providerReference ?? transaction.id,
          ]
            .map(csvCell)
            .join(","),
        ),
      ].join("\r\n")
      const url = URL.createObjectURL(
        new Blob([csv], { type: "text/csv;charset=utf-8" }),
      )
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = "restub-transactions.csv"
      anchor.click()
      URL.revokeObjectURL(url)
    } catch {
      setExportError("We couldn’t export transactions. Please try again.")
    } finally {
      setExporting(false)
    }
  }

  return (
    <Shell eyebrow="Money" title="Transactions">
      <p className="mb-4 max-w-3xl text-sm leading-relaxed text-ink-secondary">
        Payments and refunds recorded against your orders.{" "}
        <Link
          href="/payout-account"
          className="font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet"
        >
          Manage payout settings
        </Link>
        .
      </p>

      <TransactionFilters
        dateRange={dateRange}
        transactionType={transactionType}
        search={search}
        exporting={exporting}
        isLoading={isLoading}
        onDateRangeChange={setDateRange}
        onTransactionTypeChange={setTransactionType}
        onSearchChange={setSearch}
        onExport={() => void exportTransactions()}
      />

      {exportError ? (
        <div className="mb-4">
          <Toast variant="danger" message={exportError} />
        </div>
      ) : null}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono-data text-xs text-ink-muted">
          {filteredTransactions.length} transaction
          {filteredTransactions.length === 1 ? "" : "s"}
          {isFetching && !isLoading ? " · Updating…" : ""}
          {nextCursor ? " (loaded pages)" : ""}
        </p>
        {data && !isLoading ? (
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline decoration-border-strong underline-offset-4 hover:text-violet disabled:opacity-60"
          >
            <RefreshCw
              className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </button>
        ) : null}
      </div>

      {isLoading ? (
        <ResourceCard>
          <div className="space-y-4" aria-label="Loading transactions">
            {[0, 1, 2].map((row) => (
              <div
                key={row}
                className="flex items-center justify-between gap-6 border-b border-border pb-4 last:border-0 last:pb-0"
              >
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-64 max-w-full" />
                </div>
                <Skeleton className="h-5 w-24" />
              </div>
            ))}
          </div>
          <span className="sr-only" role="status">
            Loading transactions…
          </span>
        </ResourceCard>
      ) : error ? (
        <ApiErrorNotice
          error={error}
          fallback="We couldn’t load your transactions."
          onRetry={() => void refetch()}
        />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No transactions yet"
          description="Payments and refunds will appear here when you buy or sell tickets."
          action={
            <div className="flex flex-wrap gap-3">
              <Link
                href="/events"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                Find events
              </Link>
              <Link
                href="/sell"
                className={buttonStyles({ variant: "secondary", size: "md" })}
              >
                Sell a ticket
              </Link>
            </div>
          }
        />
      ) : filteredTransactions.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No transactions match these filters"
          description="Try clearing your filters or loading older records."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setDateRange("all")
                setTransactionType("all")
                setSearch("")
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <ResourceCard>
          <TransactionList
            transactions={filteredTransactions}
            sellerView={isSellerView}
          />
        </ResourceCard>
      )}

      {pageError ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p role="alert" className="text-sm font-medium text-danger">
            {pageError}
          </p>
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loadingMore}
            className="text-sm font-semibold text-ink underline underline-offset-4 disabled:opacity-60"
          >
            Retry
          </button>
        </div>
      ) : null}

      {nextCursor ? (
        <div className="mt-5">
          <Button
            variant="primary"
            size="md"
            disabled={loadingMore}
            onClick={() => void loadMore()}
          >
            {loadingMore ? "Loading…" : "Load more"}
          </Button>
        </div>
      ) : null}
    </Shell>
  )
}

export default function TransactionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <TransactionPageContent />
    </Suspense>
  )
}
