import type { FormEvent } from "react"
import { AlertCircle } from "lucide-react"
import Button from "../../../../components/ui/Button"
import Input from "../../../../components/ui/Input"

export default function RegistrationProfileStep({
  firstName,
  lastName,
  phone,
  marketingOptIn,
  errors,
  loading,
  onFirstNameChange,
  onLastNameChange,
  onPhoneChange,
  onMarketingOptInChange,
  onBack,
  onSubmit,
}: {
  firstName: string
  lastName: string
  phone: string
  marketingOptIn: boolean
  errors: Record<string, string>
  loading: boolean
  onFirstNameChange: (value: string) => void
  onLastNameChange: (value: string) => void
  onPhoneChange: (value: string) => void
  onMarketingOptInChange: (checked: boolean) => void
  onBack: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <>
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Your details
      </h1>
      <p className="mt-2 mb-8 text-sm text-ink-secondary">
        Tell us who you are so we can issue tickets and order updates.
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="register-first-name"
            name="firstName"
            label="First name"
            type="text"
            value={firstName}
            onChange={(event) => onFirstNameChange(event.target.value)}
            placeholder="Ada"
            autoComplete="given-name"
            enterKeyHint="next"
            required
            error={errors.firstName}
          />
          <Input
            id="register-last-name"
            name="lastName"
            label="Last name"
            type="text"
            value={lastName}
            onChange={(event) => onLastNameChange(event.target.value)}
            placeholder="Okafor"
            autoComplete="family-name"
            enterKeyHint="next"
            required
            error={errors.lastName}
          />
        </div>

        <Input
          id="register-phone"
          name="phone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(event) => onPhoneChange(event.target.value)}
          placeholder="+234 801 234 5678"
          hint="Used for ticket delivery notifications and account security."
          autoComplete="tel"
          enterKeyHint="done"
          required
          error={errors.phone}
        />

        <div className="rounded-2xl border border-border bg-card p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(event) => onMarketingOptInChange(event.target.checked)}
              className="mt-0.5 size-4 shrink-0 accent-violet"
            />
            <span className="text-xs leading-relaxed text-ink-secondary">
              Send me alerts for upcoming events and presale drops.
            </span>
          </label>
        </div>

        <div className="flex gap-3 pt-1">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={onBack}
          >
            Back
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="flex-1"
            disabled={loading}
          >
            {loading ? "Creating account…" : "Create account"}
          </Button>
        </div>
      </form>
    </>
  )
}
