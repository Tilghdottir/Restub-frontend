import type { FormEvent } from "react"
import Link from "next/link"
import { AlertCircle, Eye, EyeOff } from "lucide-react"
import Button from "../../../../components/ui/Button"
import Input from "../../../../components/ui/Input"

function getPasswordStrength(password: string): {
  score: number
  label: string
  barClass: string
  textClass: string
} {
  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1

  const clamped = Math.max(1, score)
  if (clamped === 1) {
    return {
      score: 1,
      label: "Weak — use 8+ characters with mixed case or numbers",
      barClass: "bg-danger",
      textClass: "text-danger",
    }
  }
  if (clamped === 2) {
    return {
      score: 2,
      label: "Fair — add uppercase, numbers, or symbols",
      barClass: "bg-warning",
      textClass: "text-warning",
    }
  }
  if (clamped === 3) {
    return {
      score: 3,
      label: "Good",
      barClass: "bg-violet",
      textClass: "text-violet",
    }
  }
  return {
    score: 4,
    label: "Strong",
    barClass: "bg-success",
    textClass: "text-success",
  }
}

export default function RegistrationAccountStep({
  email,
  password,
  confirmPassword,
  showPassword,
  errors,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onTogglePassword,
  onSubmit,
}: {
  email: string
  password: string
  confirmPassword: string
  showPassword: boolean
  errors: Record<string, string>
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onConfirmPasswordChange: (value: string) => void
  onTogglePassword: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  const strength = getPasswordStrength(password)

  return (
    <>
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Create account
      </h1>
      <p className="mt-2 mb-8 text-sm text-ink-secondary">
        Already have one?{" "}
        <Link
          href="/login"
          className="font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
        >
          Sign in
        </Link>
      </p>

      <form onSubmit={onSubmit} className="space-y-4">
        {errors.form ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{errors.form}</span>
          </div>
        ) : null}

        <Input
          id="register-email"
          name="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          error={errors.email}
        />

        <div className="space-y-1.5">
          <label
            htmlFor="register-password"
            className="block text-xs font-semibold text-ink"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => onPasswordChange(event.target.value)}
              placeholder="Min. 8 characters"
              autoComplete="new-password"
              enterKeyHint="next"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={
                errors.password ? "register-password-error" : undefined
              }
              className={[
                "min-h-11 w-full rounded-xl border bg-card py-2.5 pr-12 pl-3.5 text-base text-ink placeholder:text-ink-muted transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 sm:text-sm",
                errors.password
                  ? "border-danger bg-danger-soft/30 focus-visible:outline-danger"
                  : "border-border-strong hover:border-ink-muted focus:border-ink focus-visible:outline-violet",
              ].join(" ")}
            />
            <button
              type="button"
              onClick={onTogglePassword}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p
              id="register-password-error"
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-danger"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.password}</span>
            </p>
          ) : null}
        </div>

        <Input
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          type={showPassword ? "text" : "password"}
          value={confirmPassword}
          onChange={(event) => onConfirmPasswordChange(event.target.value)}
          placeholder="Repeat your password"
          autoComplete="new-password"
          enterKeyHint="done"
          error={errors.confirmPassword}
        />

        {password.length > 0 ? (
          <div className="space-y-1.5 pt-0.5">
            <div className="flex gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    strength.score >= level ? strength.barClass : "bg-subtle"
                  }`}
                />
              ))}
            </div>
            <p className={`text-xs font-medium ${strength.textClass}`}>
              {strength.label}
            </p>
          </div>
        ) : null}

        <Button type="submit" variant="primary" size="lg" fullWidth>
          Continue
        </Button>
      </form>
    </>
  )
}
