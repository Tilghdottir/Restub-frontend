import { AlertCircle, CheckCircle2, Info } from "lucide-react"

export type ToastVariant = "success" | "danger" | "info"

const styles: Record<ToastVariant, string> = {
  success: "border-success-border bg-success-soft text-success",
  danger: "border-danger-border bg-danger-soft text-danger",
  info: "border-stage-border bg-stage text-stage-ink",
}

export default function Toast({
  variant = "info",
  message,
  className = "",
}: {
  variant?: ToastVariant
  message: string
  className?: string
}) {
  const Icon =
    variant === "success"
      ? CheckCircle2
      : variant === "danger"
        ? AlertCircle
        : Info

  return (
    <div
      role={variant === "danger" ? "alert" : "status"}
      className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${styles[variant]} ${className}`.trim()}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}
