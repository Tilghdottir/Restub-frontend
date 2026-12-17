import { Download } from "lucide-react"
import Button from "../../../../components/ui/Button"
import Input from "../../../../components/ui/Input"
import Select from "../../../../components/ui/Select"

export type DateRange = "all" | "30" | "90"
export type TransactionType = "all" | "payments" | "refunds"

export default function TransactionFilters({
  dateRange,
  transactionType,
  search,
  exporting,
  isLoading,
  onDateRangeChange,
  onTransactionTypeChange,
  onSearchChange,
  onExport,
}: {
  dateRange: DateRange
  transactionType: TransactionType
  search: string
  exporting: boolean
  isLoading: boolean
  onDateRangeChange: (value: DateRange) => void
  onTransactionTypeChange: (value: TransactionType) => void
  onSearchChange: (value: string) => void
  onExport: () => void
}) {
  return (
    <section
      aria-label="Transaction filters"
      className="mb-6 grid items-end gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr_auto]"
    >
      <Select
        id="tx-date-range"
        label="Date range"
        value={dateRange}
        onChange={(event) =>
          onDateRangeChange(event.target.value as DateRange)
        }
      >
        <option value="all">All time</option>
        <option value="30">Last 30 days</option>
        <option value="90">Last 90 days</option>
      </Select>

      <Select
        id="tx-type"
        label="Type"
        value={transactionType}
        onChange={(event) =>
          onTransactionTypeChange(event.target.value as TransactionType)
        }
      >
        <option value="all">Payments and refunds</option>
        <option value="payments">Payments</option>
        <option value="refunds">Refunds</option>
      </Select>

      <Input
        id="tx-search"
        label="Search"
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Order, provider, reference, or status"
      />

      <Button
        variant="secondary"
        size="md"
        onClick={onExport}
        disabled={exporting || isLoading}
      >
        <Download className="size-4" aria-hidden="true" />
        {exporting ? "Preparing…" : "Export CSV"}
      </Button>
    </section>
  )
}
