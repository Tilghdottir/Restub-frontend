import { useId, type InputHTMLAttributes } from "react"
import { AlertCircle } from "lucide-react"

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
  error?: string
  containerClassName?: string
}

export default function Input({
  id,
  label,
  hint,
  error,
  containerClassName = "",
  className = "",
  required,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy =
    [errorId, hintId].filter(Boolean).join(" ") || undefined

  return (
    <div className={`space-y-1.5 ${containerClassName}`.trim()}>
      <label
        htmlFor={inputId}
        className="block text-xs font-semibold text-ink"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-danger">
            *
          </span>
        ) : null}
      </label>
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={[
          "min-h-11 w-full rounded-xl border bg-card px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-muted transition-colors",
          "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet",
          error
            ? "border-danger bg-danger-soft/30 focus-visible:outline-danger"
            : "border-border-strong hover:border-ink-muted focus:border-ink",
          "disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      />
      {hint && !error ? (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-danger"
        >
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
