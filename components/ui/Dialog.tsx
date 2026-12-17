"use client"

import { useEffect, useId, useRef, type ReactNode } from "react"
import { X } from "lucide-react"

export default function Dialog({
  open,
  onClose,
  title,
  description,
  dismissible = true,
  children,
  maxWidthClass = "max-w-lg",
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  dismissible?: boolean
  children: ReactNode
  maxWidthClass?: string
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedOutsideRef = useRef(false)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current
    if (!dialog) return false
    const rect = dialog.getBoundingClientRect()
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      {...({ closedby: dismissible ? "any" : "none" } as Record<string, string>)}
      onCancel={(e) => {
        if (!dismissible) {
          e.preventDefault()
          return
        }
        onClose()
      }}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = ""
        onClose()
      }}
      onPointerDown={(e) => {
        if (!dismissible) return
        pressedOutsideRef.current = isOutside(e)
      }}
      onPointerUp={(e) => {
        if (!dismissible) return
        if (pressedOutsideRef.current && isOutside(e)) {
          onClose()
        }
        pressedOutsideRef.current = false
      }}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidthClass} rounded-2xl border border-border bg-card p-6 text-ink shadow-2xl backdrop:bg-stage/70 backdrop:backdrop-blur-xs`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 id={titleId} className="font-display text-lg font-bold text-ink">
            {title}
          </h1>
          {description ? (
            <p id={descId} className="mt-1 text-sm text-ink-secondary">
              {description}
            </p>
          ) : null}
        </div>
        {dismissible ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-ink-secondary hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <div className="mt-5">{children}</div>
    </dialog>
  )
}
