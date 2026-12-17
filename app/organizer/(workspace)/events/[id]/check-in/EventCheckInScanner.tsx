"use client"

import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  KeyRound,
  LogOut,
  ShieldCheck,
  VideoOff,
} from "lucide-react"
import jsQR from "jsqr"
import OrganizerPageShell from "../../../../../../components/organizer/OrganizerPageShell"
import Badge from "../../../../../../components/ui/Badge"
import BrandLogo from "../../../../../../components/ui/BrandLogo"
import Button, { buttonStyles } from "../../../../../../components/ui/Button"
import { useSignOut } from "../../../../../../lib/auth/useSignOut"
import { getApiErrorMessage } from "../../../../../../lib/rtk-api"
import { useCheckInEventTicketMutation } from "../../../../../../lib/organizers/rtk"

type QrDetection = { rawValue: string }
type NativeQrDetector = {
  detect: (video: HTMLVideoElement) => Promise<QrDetection[]>
}
type BrowserWithQrDetector = Window & {
  BarcodeDetector?: new (options: { formats: string[] }) => NativeQrDetector
}

interface CheckInSuccessFeedback {
  kind: "success"
  message: string
}

type CheckInFeedback =
  | CheckInSuccessFeedback
  | {
      kind:
        | "already-used"
        | "invalid"
        | "wrong-event"
        | "unauthorized"
        | "time"
        | "error"
      message: string
    }
  | null

function classifyCheckInError(error: unknown): CheckInFeedback {
  const message = getApiErrorMessage(
    error,
    "The ticket could not be checked in.",
  )
  const status =
    error && typeof error === "object" && "status" in error
      ? error.status
      : undefined
  const normalized = message.toLowerCase()
  if (
    status === 401 ||
    status === 403 ||
    normalized.includes("not assigned to check in")
  ) {
    return {
      kind: "unauthorized",
      message: "You are not authorized to check in tickets for this event.",
    }
  }
  if (normalized.includes("already been checked in")) {
    return {
      kind: "already-used",
      message: "This ticket has already been used or is no longer valid.",
    }
  }
  if (normalized.includes("invalid ticket check-in token")) {
    return {
      kind: "invalid",
      message: "This is not a valid event ticket token.",
    }
  }
  if (normalized.includes("not found for this event")) {
    return {
      kind: "wrong-event",
      message: "This ticket belongs to a different event.",
    }
  }
  if (normalized.includes("only available during the event")) {
    return {
      kind: "time",
      message: "Check-in is only available during the event time window.",
    }
  }
  if (status === "CUSTOM_ERROR") {
    return {
      kind: "error",
      message: "Could not reach check-in. Check your connection and try again.",
    }
  }
  return { kind: "error", message }
}

export default function EventCheckInScanner({
  eventId,
  staffMode = false,
}: {
  eventId: string
  staffMode?: boolean
}) {
  const [checkIn, checkInState] = useCheckInEventTicketMutation()
  const { signOut, isSigningOut } = useSignOut("/login")
  const [token, setToken] = useState("")
  const [feedback, setFeedback] = useState<CheckInFeedback>(null)
  const [cameraError, setCameraError] = useState("")
  const [cameraActive, setCameraActive] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const cameraRunningRef = useRef(false)
  const submittingRef = useRef(false)

  const stopCamera = useCallback(() => {
    cameraRunningRef.current = false
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraActive(false)
  }, [])

  useEffect(() => stopCamera, [stopCamera])

  const submitToken = useCallback(
    async (rawToken: string) => {
      const cleanToken = rawToken.trim()
      if (!cleanToken || submittingRef.current) return
      if (cleanToken.length < 30 || cleanToken.length > 200) {
        setFeedback({
          kind: "invalid",
          message: "Ticket tokens must contain between 30 and 200 characters.",
        })
        return
      }
      submittingRef.current = true
      setFeedback(null)
      setToken("")
      stopCamera()
      try {
        await checkIn({ eventId, token: cleanToken }).unwrap()
        setFeedback({
          kind: "success",
          message: "Ticket checked in successfully.",
        })
      } catch (error) {
        setFeedback(classifyCheckInError(error))
      } finally {
        submittingRef.current = false
      }
    },
    [checkIn, eventId, stopCamera],
  )

  const startCamera = async () => {
    setCameraError("")
    const Detector = (window as BrowserWithQrDetector).BarcodeDetector
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Camera access is unavailable. Enter the ticket token manually.",
      )
      return
    }
    try {
      const detector = Detector ? new Detector({ formats: ["qr_code"] }) : null
      let fallbackScanner:
        | {
            canvas: HTMLCanvasElement
            context: CanvasRenderingContext2D
          }
        | undefined
      if (!detector) {
        const canvas = document.createElement("canvas")
        const context = canvas.getContext("2d", {
          willReadFrequently: true,
        })
        if (!context) {
          setCameraError(
            "QR scanning is unavailable in this browser. Enter the ticket token manually.",
          )
          return
        }
        fallbackScanner = { canvas, context }
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      })
      streamRef.current = stream
      cameraRunningRef.current = true
      setCameraActive(true)
      if (!videoRef.current) {
        stopCamera()
        return
      }
      videoRef.current.srcObject = stream
      await videoRef.current.play()

      let lastFallbackScanAt = 0
      const scan = async (timestamp: number) => {
        if (!cameraRunningRef.current || !videoRef.current) return
        try {
          let value: string | undefined
          if (detector) {
            const detections = await detector.detect(videoRef.current)
            value = detections[0]?.rawValue
          } else if (
            timestamp - lastFallbackScanAt >= 150 &&
            videoRef.current.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
            videoRef.current.videoWidth > 0 &&
            fallbackScanner
          ) {
            lastFallbackScanAt = timestamp
            const video = videoRef.current
            const scale = Math.min(1, 640 / video.videoWidth)
            const width = Math.round(video.videoWidth * scale)
            const height = Math.round(video.videoHeight * scale)
            fallbackScanner.canvas.width = width
            fallbackScanner.canvas.height = height
            fallbackScanner.context.drawImage(video, 0, 0, width, height)
            const frame = fallbackScanner.context.getImageData(
              0,
              0,
              width,
              height,
            )
            value = jsQR(frame.data, frame.width, frame.height, {
              inversionAttempts: "dontInvert",
            })?.data
          }
          if (value) {
            cameraRunningRef.current = false
            await submitToken(value)
            return
          }
        } catch {
          setCameraError("The camera could not read this QR code.")
          stopCamera()
          return
        }
        if (cameraRunningRef.current)
          window.requestAnimationFrame(
            (nextTimestamp) => void scan(nextTimestamp),
          )
      }
      void scan(performance.now())
    } catch {
      setCameraError(
        "Camera access was denied or unavailable. You can enter the ticket token manually.",
      )
      stopCamera()
    }
  }

  const scannerPanel = (
    <div className="space-y-5">
      {feedback ? (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-5 shadow-sm ${
            feedback.kind === "success"
              ? "border-success-border bg-success-soft text-success"
              : "border-danger-border bg-danger-soft text-danger"
          }`}
        >
          {feedback.kind === "success" ? (
            <CheckCircle2
              className="mt-0.5 size-6 shrink-0"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              className="mt-0.5 size-6 shrink-0"
              aria-hidden="true"
            />
          )}
          <div className="min-w-0">
            <p className="font-mono-data text-[11px] font-bold tracking-widest uppercase">
              {feedback.kind === "success" ? "Gate verified" : "Entry denied"}
            </p>
            <p
              role={feedback.kind === "success" ? "status" : "alert"}
              className="mt-1 font-display text-base font-bold sm:text-lg"
            >
              {feedback.message}
            </p>
          </div>
        </div>
      ) : null}

      <div className="rounded-3xl border border-stage-border bg-stage p-5 text-stage-ink shadow-xl sm:p-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-stage-border pb-4">
          <div className="flex items-center gap-2.5">
            <Badge variant="lime" mono>
              Gate Live
            </Badge>
            <span className="font-mono-data text-xs text-stage-muted">
              Event-scoped validator
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono-data text-xs text-stage-muted">
            <ShieldCheck className="size-3.5 text-lime" aria-hidden="true" />
            <span>Single-use HMAC verification</span>
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="flex flex-col rounded-2xl border border-stage-border bg-stage-elevated p-5">
            <div className="flex items-center gap-2">
              <Camera className="size-4 text-lime" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-stage-ink">
                Scan a ticket
              </h2>
            </div>
            <p className="mt-1.5 text-sm leading-6 text-stage-muted">
              Allow camera access to scan the buyer’s event-ticket QR code. The
              signed token is sent only to this event’s check-in endpoint.
            </p>

            <div className="relative mt-4 overflow-hidden rounded-xl border border-stage-border bg-black">
              <video
                ref={videoRef}
                aria-label="Camera view for scanning an event ticket"
                playsInline
                muted
                className={
                  cameraActive ? "aspect-square w-full object-cover" : "sr-only"
                }
              />
              {!cameraActive ? (
                <div className="flex aspect-square flex-col items-center justify-center gap-2 px-6 text-center">
                  <div className="flex size-12 items-center justify-center rounded-2xl border border-stage-border bg-stage text-lime">
                    <Camera className="size-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-medium text-stage-ink">
                    Camera preview appears here when scanning starts.
                  </p>
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-4/5 max-w-[208px] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-lime/40"
                />
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Button
                variant="stage"
                onClick={() => void startCamera()}
                disabled={cameraActive || checkInState.isLoading}
              >
                <Camera className="size-4" aria-hidden="true" />
                <span>{cameraActive ? "Scanning…" : "Start camera scan"}</span>
              </Button>
              {cameraActive ? (
                <Button
                  variant="secondary"
                  onClick={stopCamera}
                  className="border-stage-border bg-stage text-stage-ink hover:bg-stage/80"
                >
                  <VideoOff className="size-4" aria-hidden="true" />
                  <span>Stop camera</span>
                </Button>
              ) : null}
            </div>
            {cameraError ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
              >
                {cameraError}
              </p>
            ) : null}
          </section>

          <section className="flex flex-col rounded-2xl border border-stage-border bg-stage-elevated p-5">
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-lime" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-stage-ink">
                Enter token manually
              </h2>
            </div>
            <p className="mt-1.5 text-sm leading-6 text-stage-muted">
              Use this option when the camera or QR code is unavailable. Tokens
              are cleared after each attempt and are not saved.
            </p>
            <form
              className="mt-4 flex flex-1 flex-col gap-3"
              onSubmit={(formEvent) => {
                formEvent.preventDefault()
                void submitToken(token)
              }}
            >
              <label
                htmlFor="event-check-in-token"
                className="block text-xs font-semibold text-stage-ink"
              >
                Signed ticket token
              </label>
              <textarea
                id="event-check-in-token"
                required
                minLength={30}
                maxLength={200}
                rows={4}
                autoComplete="off"
                spellCheck={false}
                placeholder="Paste signed ticket token…"
                value={token}
                onChange={(input) => setToken(input.target.value)}
                className="block w-full flex-1 rounded-xl border border-stage-border bg-stage p-3.5 font-mono-data text-sm text-stage-ink placeholder:text-stage-muted/60 focus:border-lime focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-lime sm:text-xs"
              />
              <Button
                type="submit"
                variant="stage"
                size="lg"
                fullWidth
                disabled={checkInState.isLoading}
              >
                {checkInState.isLoading ? "Checking…" : "Validate and check in"}
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  )

  if (staffMode) {
    return (
      <div className="min-h-screen bg-canvas">
        <header className="border-b border-stage-border bg-stage text-stage-ink">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <BrandLogo variant="dark" height={24} />
              <Badge variant="lime" mono>
                Event Gate
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/event-staff"
                className="rounded-lg border border-stage-border bg-stage-elevated px-3 py-1.5 text-xs font-semibold text-stage-ink transition-colors hover:border-stage-muted"
              >
                Staff access
              </Link>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={() => void signOut()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stage-border px-3 py-1.5 text-xs font-semibold text-stage-muted transition-colors hover:text-stage-ink disabled:opacity-50"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <div className="mb-6">
            <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
              Event staff · Check-in
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Check in tickets
            </h1>
          </div>
          {scannerPanel}
          <p className="mt-5 text-xs leading-5 text-ink-muted">
            Event tickets are checked in only through this event-scoped access.
          </p>
        </main>
      </div>
    )
  }

  return (
    <OrganizerPageShell
      eyebrow="Organizer · Event check-in"
      title="Check in tickets"
      headerAction={
        <Link
          href={`/organizer/events/${encodeURIComponent(eventId)}`}
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          Event management
        </Link>
      }
    >
      {scannerPanel}
      <p className="mt-5 text-xs leading-5 text-ink-muted">
        Event tickets are checked in only through this API. Resale ticket
        redemption controls are not used here.
      </p>
    </OrganizerPageShell>
  )
}
