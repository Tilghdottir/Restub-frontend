import { AlertCircle, ShieldCheck } from "lucide-react"
import Input from "../../../../components/ui/Input"
import Select from "../../../../components/ui/Select"

export type CheckoutIdType = "bvn" | "nin"
interface CheckoutIdOption {
  value: CheckoutIdType
  label: string
}

const ID_TYPES: CheckoutIdOption[] = [
  { value: "nin", label: "National Identity Number (NIN)" },
  { value: "bvn", label: "Bank Verification Number (BVN)" },
]

export default function CheckoutIdentityDetails({
  authChecked,
  isAuthenticated,
  identityRequired,
  idType,
  dateOfBirth,
  idNumber,
  identityConsent,
  errors,
  onIdTypeChange,
  onDateOfBirthChange,
  onIdNumberChange,
  onIdentityConsentChange,
}: {
  authChecked: boolean
  isAuthenticated: boolean
  identityRequired: boolean
  idType: CheckoutIdType | ""
  dateOfBirth: string
  idNumber: string
  identityConsent: boolean
  errors: Record<string, string>
  onIdTypeChange: (value: CheckoutIdType) => void
  onDateOfBirthChange: (value: string) => void
  onIdNumberChange: (value: string) => void
  onIdentityConsentChange: (value: boolean) => void
}) {
  if (!authChecked) {
    return <p className="text-sm text-ink-secondary">Checking account…</p>
  }

  if (isAuthenticated) return null

  return (
    <details
      open={identityRequired || undefined}
      className="rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <summary className="flex cursor-pointer items-center gap-2 font-display text-xs font-bold tracking-wider text-ink uppercase">
        <ShieldCheck className="size-4 text-violet" aria-hidden="true" />
        <span>
          Guest identity verification{" "}
          {identityRequired ? "(required to continue)" : "(optional unless requested)"}
        </span>
      </summary>
      <p className="mt-3 mb-4 text-sm leading-relaxed text-ink-secondary">
        To protect escrow payouts against fraud, some guest checkouts require a
        one-time BVN or NIN verification check.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Select
          id="id_type"
          label="ID Type"
          value={idType}
          error={errors.id_type}
          containerClassName="md:col-span-2"
          onChange={(event) => {
            if (
              event.target.value === "bvn" ||
              event.target.value === "nin"
            ) {
              onIdTypeChange(event.target.value)
            }
          }}
        >
          <option value="" disabled>
            Select ID type
          </option>
          {ID_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </Select>

        <Input
          id="date_of_birth"
          label="Date of birth"
          type="date"
          autoComplete="bday"
          value={dateOfBirth}
          hint="Enter the date of birth registered to your BVN or NIN."
          error={errors.dateOfBirth}
          onChange={(event) => onDateOfBirthChange(event.target.value)}
          containerClassName="md:col-span-2"
        />

        <Input
          id="id_number"
          label="ID Number"
          type="text"
          autoComplete="off"
          inputMode="numeric"
          maxLength={11}
          placeholder="11-digit number"
          value={idNumber}
          error={errors.id_number}
          onChange={(event) => onIdNumberChange(event.target.value)}
          containerClassName="md:col-span-2"
        />

        <div className="md:col-span-2">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-ink-secondary">
            <input
              type="checkbox"
              checked={identityConsent}
              onChange={(event) => onIdentityConsentChange(event.target.checked)}
              aria-invalid={errors.identityConsent ? true : undefined}
              className="mt-0.5 size-4 accent-violet"
            />
            <span>
              I consent to identity verification using these details as part of
              this guest checkout.
            </span>
          </label>
          {errors.identityConsent ? (
            <p
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.identityConsent}</span>
            </p>
          ) : null}
        </div>
      </div>
    </details>
  )
}
