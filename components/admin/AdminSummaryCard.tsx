import { Skeleton } from "../ui/Skeleton"

export default function AdminSummaryCard({
  label,
  value,
  loading = false,
  unavailable = false,
  large = false,
}: {
  label: string
  value: number | string | undefined
  loading?: boolean
  unavailable?: boolean
  large?: boolean
}) {
  return (
    <div
      className={`rounded-2xl border border-border bg-card shadow-xs ${
        large ? "p-5" : "p-4"
      }`}
    >
      <p className="font-mono-data text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
        {label}
      </p>
      {loading ? (
        <div className={large ? "mt-3" : "mt-2"}>
          <span role="status" className="sr-only">
            Loading…
          </span>
          <Skeleton className={large ? "h-9 w-24" : "h-8 w-20"} />
        </div>
      ) : (
        <p
          className={`font-mono-data font-bold text-ink ${
            large ? "mt-3 text-3xl" : "mt-2 text-2xl"
          } ${unavailable || value === undefined ? "text-base font-medium text-ink-muted" : ""}`}
        >
          {unavailable || value === undefined ? "Unavailable" : value}
        </p>
      )}
    </div>
  )
}
