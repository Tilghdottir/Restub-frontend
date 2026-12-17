import { ExternalLink, RefreshCw } from "lucide-react"
import Button, { buttonStyles } from "../../../../../components/ui/Button"
import type {
  DisputeDetail,
  DisputeEvidence,
} from "../../../../../lib/disputes/types"

function formatDetailKey(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
}

function formatDetailValue(value: unknown): string {
  if (value === null || value === undefined) return "—"
  if (typeof value === "string" || typeof value === "number") {
    return String(value)
  }
  if (typeof value === "boolean") return value ? "Yes" : "No"
  if (Array.isArray(value)) {
    return value.length
      ? value.map((item) => formatDetailValue(item)).join(", ")
      : "None"
  }
  if (typeof value === "object") {
    const pairs = Object.entries(value as Record<string, unknown>)
    return pairs.length
      ? pairs
          .map(([k, v]) => `${formatDetailKey(k)}: ${formatDetailValue(v)}`)
          .join(" · ")
      : "—"
  }
  return String(value)
}

export default function DisputeEvidenceHistory({
  detail,
  evidence,
  evidenceLoading,
  hasEvidenceError,
  onRefreshEvidence,
}: {
  detail: DisputeDetail
  evidence: DisputeEvidence[]
  evidenceLoading: boolean
  hasEvidenceError: boolean
  onRefreshEvidence: () => void
}) {
  return (
    <>
      <section className="border-b border-border p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
              Private evidence
            </h3>
            <p className="mt-1 text-xs text-ink-secondary">
              Evidence URLs are short-lived. Refresh before opening an expired
              link.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={onRefreshEvidence}
            disabled={evidenceLoading}
          >
            <RefreshCw
              className={`size-3.5 ${evidenceLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{evidenceLoading ? "Refreshing…" : "Refresh evidence"}</span>
          </Button>
        </div>

        {evidenceLoading && evidence.length === 0 ? (
          <p className="mt-4 text-sm text-ink-secondary">Loading evidence…</p>
        ) : evidence.length === 0 && !hasEvidenceError ? (
          <p className="mt-4 text-sm text-ink-secondary">
            No evidence was attached to this dispute.
          </p>
        ) : evidence.length > 0 ? (
          <ul className="mt-4 space-y-2.5">
            {evidence.map((file) => (
              <li
                key={file.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-canvas px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Evidence {file.slotIndex} ·{" "}
                    <span className="font-mono-data text-xs font-normal text-ink-secondary">
                      {file.mimeType}
                    </span>
                  </p>
                  <p className="mt-0.5 font-mono-data text-[11px] text-ink-muted">
                    Expires {formatDate(file.expiresAt)}
                  </p>
                </div>
                <a
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonStyles({ variant: "secondary", size: "sm" })}
                >
                  <span>Open evidence</span>
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="border-b border-border p-5 sm:p-6">
        <h3 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
          Case history
        </h3>
        {detail.events.length ? (
          <ol className="mt-4 space-y-4">
            {detail.events.map((event) => {
              const entries = Object.entries(event.details)
              return (
                <li
                  key={event.id}
                  className="border-l-2 border-border-strong pl-4"
                >
                  <p className="text-sm font-semibold capitalize text-ink">
                    {labelStatus(event.type)}
                  </p>
                  <p className="mt-0.5 font-mono-data text-[11px] text-ink-muted">
                    {formatDate(event.createdAt)} · {event.actorUserId}
                  </p>
                  {entries.length > 0 ? (
                    <dl className="mt-2 grid gap-x-4 gap-y-2 rounded-xl border border-border bg-canvas p-3 sm:grid-cols-2">
                      {entries.map(([key, value]) => (
                        <div key={key} className="min-w-0">
                          <dt className="font-mono-data text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                            {formatDetailKey(key)}
                          </dt>
                          <dd className="mt-0.5 break-words text-xs text-ink-secondary">
                            {formatDetailValue(value)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="mt-3 text-sm text-ink-secondary">
            No case history was returned.
          </p>
        )}
      </section>
    </>
  )
}

function labelStatus(value: string): string {
  return value.replace(/_/g, " ")
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}
