export default function AdminDetail({
  label,
  value,
  compact = false,
  mono = false,
}: {
  label: string
  value: string
  compact?: boolean
  mono?: boolean
}) {
  return (
    <div className="min-w-0">
      <dt
        className={`font-mono-data font-semibold tracking-wide text-ink-muted uppercase ${
          compact ? "text-[10px]" : "text-[11px]"
        }`}
      >
        {label}
      </dt>
      <dd
        className={`mt-1 break-all text-ink ${
          compact ? "text-xs" : "text-sm"
        } ${mono ? "font-mono-data" : ""}`.trim()}
      >
        {value}
      </dd>
    </div>
  )
}
