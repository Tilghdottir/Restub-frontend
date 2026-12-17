import type { ButtonHTMLAttributes } from "react"

export type ButtonVariant =
  | "primary"
  | "stage"
  | "secondary"
  | "ghost"
  | "danger"

export type ButtonSize = "sm" | "md" | "lg"

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-ink text-stage-ink hover:bg-stage-elevated active:bg-ink disabled:bg-ink/50",
  stage:
    "bg-lime text-ink hover:bg-lime-hover active:bg-lime disabled:opacity-50",
  secondary:
    "border border-border-strong bg-card text-ink hover:bg-subtle active:bg-subtle disabled:opacity-50",
  ghost:
    "bg-transparent text-ink-secondary hover:bg-subtle hover:text-ink disabled:opacity-50",
  danger:
    "bg-danger text-white hover:bg-danger/90 active:bg-danger disabled:opacity-50",
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-2 text-xs rounded-lg gap-1.5",
  md: "min-h-11 px-4 py-2.5 text-sm rounded-xl gap-2",
  lg: "min-h-12 px-5 py-3 text-sm rounded-xl gap-2",
}

export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  className?: string
} = {}): string {
  return [
    "inline-flex items-center justify-center font-semibold transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
    variantClasses[variant],
    sizeClasses[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ")
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

export default function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, fullWidth, className })}
      {...props}
    />
  )
}
