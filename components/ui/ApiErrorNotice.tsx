import { AlertCircle, RefreshCw } from "lucide-react"
import { getApiErrorMessage } from "../../lib/rtk-api"

export default function ApiErrorNotice({
  error,
  fallback,
  onRetry,
  className = "",
}: {
  error: unknown
  fallback: string
  onRetry?: () => void
  className?: string
}) {
  if (!error) return null

  return (
    <div
      role="alert"
      className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger ${className}`.trim()}
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>{getApiErrorMessage(error, fallback)}</span>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-danger-border bg-card px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Retry
        </button>
      ) : null}
    </div>
  )
}
