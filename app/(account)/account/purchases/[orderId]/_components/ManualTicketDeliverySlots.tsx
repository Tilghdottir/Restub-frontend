import Badge from "../../../../../../components/ui/Badge"
import Button from "../../../../../../components/ui/Button"
import type { OrderDetailResponse } from "../../../../../../lib/orders/models"

export default function ManualTicketDeliverySlots({
  quantity,
  ticketDeliveries,
  files,
  uploadingSlot,
  onFileChange,
  onUpload,
}: {
  quantity: number
  ticketDeliveries: OrderDetailResponse["ticketDeliveries"]
  files: Record<number, File>
  uploadingSlot: number | null
  onFileChange: (slot: number, file?: File) => void
  onUpload: (slot: number) => void
}) {
  return (
    <div className="mt-5 border-t border-border pt-5">
      <h3 className="font-display text-sm font-bold text-ink">
        Deliver tickets
      </h3>
      <p className="mt-1 text-xs text-ink-secondary">
        Upload a PDF, JPEG, or PNG for each ticket (up to 5 MB each). The buyer
        can download them once every ticket is delivered.
      </p>
      <div className="mt-4 space-y-3">
        {Array.from({ length: quantity }, (_, index) => index + 1).map(
          (slot) => {
            const delivered = ticketDeliveries.some(
              (item) => item.slotIndex === slot && item.deliveredAt,
            )
            return (
              <div
                key={slot}
                className="flex flex-col gap-3 rounded-xl border border-border bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-display text-sm font-bold text-ink">
                      Ticket {slot}
                    </p>
                    {delivered ? (
                      <Badge variant="success">Delivered</Badge>
                    ) : null}
                  </div>
                  {!delivered ? (
                    <input
                      type="file"
                      accept="application/pdf,image/jpeg,image/png"
                      aria-label={`Choose ticket ${slot} file`}
                      onChange={(event) =>
                        onFileChange(slot, event.currentTarget.files?.[0])
                      }
                      className="mt-2 block max-w-full text-xs text-ink-secondary file:mr-3 file:rounded-lg file:border file:border-border-strong file:bg-card file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink"
                    />
                  ) : null}
                </div>
                {!delivered ? (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!files[slot] || uploadingSlot !== null}
                    onClick={() => onUpload(slot)}
                  >
                    {uploadingSlot === slot ? "Uploading…" : "Upload ticket"}
                  </Button>
                ) : null}
              </div>
            )
          },
        )}
      </div>
    </div>
  )
}
