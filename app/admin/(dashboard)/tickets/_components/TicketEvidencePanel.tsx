import { ExternalLink, RefreshCw } from "lucide-react"
import Badge from "../../../../../components/ui/Badge"
import Button, { buttonStyles } from "../../../../../components/ui/Button"
import type { ManualReviewEvidenceRecord } from "../../../../../lib/listings/types"

export default function TicketEvidencePanel({
  evidence,
  isLoading,
  onRefresh,
  formatDate,
}: {
  evidence: ManualReviewEvidenceRecord[]
  isLoading: boolean
  onRefresh: () => void
  formatDate: (value: string) => string
}) {
  return (
    <div className="border-t border-border p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
            Private seller evidence
          </h3>
          <p className="mt-1 text-xs text-ink-secondary">
            Evidence links expire; refresh them if they no longer open.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={onRefresh}
          disabled={isLoading}
        >
          <RefreshCw
            className={`size-3.5 ${isLoading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{isLoading ? "Loading…" : "Refresh evidence"}</span>
        </Button>
      </div>

      {isLoading && evidence.length === 0 ? (
        <p className="mt-4 text-sm text-ink-secondary">
          Loading private evidence…
        </p>
      ) : evidence.length === 0 ? (
        <p className="mt-4 text-sm text-ink-secondary">
          No evidence files were returned for this listing.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {evidence.map((item) => (
            <li
              key={item.uploadId}
              className="rounded-xl border border-border bg-canvas p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-ink">
                    Ticket {item.slotIndex} ·{" "}
                    <span className="font-mono-data text-xs font-normal text-ink-secondary">
                      {item.mimeType}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.ocr.status === "screened" ? (
                      <>
                        <Badge
                          variant={
                            item.ocr.confidence >= 70 ? "success" : "warning"
                          }
                          mono
                        >
                          OCR {Math.round(item.ocr.confidence)}%
                        </Badge>
                        <Badge variant="neutral" mono>
                          {item.ocr.characterCount} chars
                        </Badge>
                        <Badge
                          variant={
                            item.ocr.eventNameMatch === "matched"
                              ? "success"
                              : item.ocr.eventNameMatch === "mismatch"
                                ? "danger"
                                : "neutral"
                          }
                        >
                          Match: {item.ocr.eventNameMatch ?? "unknown"}
                        </Badge>
                      </>
                    ) : item.ocr.status === "disabled" ? (
                      <Badge variant="neutral">OCR screening disabled</Badge>
                    ) : (
                      <Badge variant="warning">
                        Manual visual inspection needed
                      </Badge>
                    )}
                  </div>
                  <p className="font-mono-data text-[11px] text-ink-muted">
                    Link expires {formatDate(item.expiresAt)}
                  </p>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonStyles({
                    variant: "secondary",
                    size: "sm",
                    className: "shrink-0",
                  })}
                >
                  <span>Open evidence</span>
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
