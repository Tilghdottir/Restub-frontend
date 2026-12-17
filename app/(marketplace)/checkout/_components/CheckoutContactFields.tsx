import Input from "../../../../components/ui/Input"

export default function CheckoutContactFields({
  firstName,
  lastName,
  email,
  phone,
  errors,
  onFirstNameChange,
  onLastNameChange,
  onEmailChange,
  onPhoneChange,
}: {
  firstName: string
  lastName: string
  email: string
  phone: string
  errors: Record<string, string>
  onFirstNameChange: (value: string) => void
  onLastNameChange: (value: string) => void
  onEmailChange: (value: string) => void
  onPhoneChange: (value: string) => void
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="mb-4 font-display text-sm font-bold tracking-wider text-ink uppercase">
        Contact details
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          id="checkout-first-name"
          name="firstName"
          label="First name"
          autoComplete="given-name"
          enterKeyHint="next"
          required
          value={firstName}
          error={errors.firstName}
          onChange={(e) => onFirstNameChange(e.target.value)}
        />
        <Input
          id="checkout-last-name"
          name="lastName"
          label="Last name"
          autoComplete="family-name"
          enterKeyHint="next"
          required
          value={lastName}
          error={errors.lastName}
          onChange={(e) => onLastNameChange(e.target.value)}
        />
        <Input
          id="checkout-email"
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          required
          value={email}
          error={errors.customerEmail}
          onChange={(e) => onEmailChange(e.target.value)}
          containerClassName="md:col-span-2"
        />
        <Input
          id="checkout-phone"
          name="phone"
          label="Phone number"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          enterKeyHint="done"
          placeholder="0801 234 5678"
          hint="Nigerian mobile number for ticket delivery & order updates."
          required
          value={phone}
          error={errors.phone}
          onChange={(e) => onPhoneChange(e.target.value)}
          containerClassName="md:col-span-2"
        />
      </div>
    </section>
  )
}
