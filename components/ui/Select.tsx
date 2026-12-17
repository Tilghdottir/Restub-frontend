import { useId, type SelectHTMLAttributes } from "react"
import { AlertCircle, ChevronDown } from "lucide-react"

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  hint?: string
  error?: string
  containerClassName?: string
}

export default function Select({
  id,
  label,
  hint,
  error,
  containerClassName = "",
  className = "",
  required,
  children,
  ...props
}: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const hintId = hint ? `${selectId}-hint` : undefined
  const errorId = error ? `${selectId}-error` : undefined
  const describedBy =
    [errorId, hintId].filter(Boolean).join(" ") || undefined

  return (
    <div className={`space-y-1.5 ${containerClassName}`.trim()}>
      <label
        htmlFor={selectId}
        className="block text-xs font-semibold text-ink"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-danger">
            *
          </span>
        ) : null}
      </label>
      <div className="relative">
        <select
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={[
            "min-h-11 w-full appearance-none rounded-xl border bg-card py-2.5 pr-10 pl-3.5 text-base sm:text-sm text-ink transition-colors",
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
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-secondary"
          aria-hidden="true"
        />
      </div>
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
