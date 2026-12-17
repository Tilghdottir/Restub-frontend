"use client"

import { useState } from "react"
import Link from "next/link"
import { Check, CheckCircle2, QrCode, ShieldCheck, Ticket } from "lucide-react"
import BrandLogo from "../../../components/ui/BrandLogo"
import { buttonStyles } from "../../../components/ui/Button"
import { getApiErrorMessage } from "../../../lib/rtk-api"
import { useRegisterMutation } from "../../../lib/auth/rtk"
import RegistrationAccountStep from "./_components/RegistrationAccountStep"
import RegistrationProfileStep from "./_components/RegistrationProfileStep"

const STEPS = ["Account", "Profile"] as const

export default function RegisterPage() {
  const [register, { isLoading: loading }] = useRegisterMutation()
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phone, setPhone] = useState("")
  const [marketingOptIn, setMarketingOptIn] = useState(true)

  const validateAccount = () => {
    const nextErrors: Record<string, string> = {}
    if (!email) nextErrors.email = "Email is required"
    else if (!/\S+@\S+\.\S+/.test(email))
      nextErrors.email = "Enter a valid email address"
    if (!password) nextErrors.password = "Password is required"
    else if (password.length < 8)
      nextErrors.password = "Password must be at least 8 characters"
    if (password !== confirmPassword)
      nextErrors.confirmPassword = "Passwords do not match"
    return nextErrors
  }

  const validateProfile = () => {
    const nextErrors: Record<string, string> = {}
    if (!firstName.trim()) nextErrors.firstName = "First name is required"
    if (!lastName.trim()) nextErrors.lastName = "Last name is required"
    if (!phone.trim()) nextErrors.phone = "Phone number is required"
    else if (!/^\+?[0-9\s()\-.]{7,}$/.test(phone.trim()))
      nextErrors.phone = "Enter a valid phone number"
    return nextErrors
  }

  const handleNext = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (step === 0) {
      const nextErrors = validateAccount()
      setErrors(nextErrors)
      if (Object.keys(nextErrors).length) return
      setStep(1)
      return
    }

    const nextErrors = validateProfile()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    try {
      await register({
        email,
        password,
        profile: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phoneNumber: phone.trim(),
          eventAlerts: marketingOptIn,
          exclusivePresaleOffers: marketingOptIn,
        },
      }).unwrap()
      window.localStorage.setItem("restub_email", email)
      window.localStorage.setItem("restub_first_name", firstName.trim())
      window.localStorage.setItem("restub_last_name", lastName.trim())
      window.localStorage.setItem("restub_phone_number", phone.trim())
      setStep(2)
    } catch (error) {
      setErrors({
        form: getApiErrorMessage(error, "Unable to create account."),
      })
    }
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="relative hidden w-[430px] shrink-0 flex-col justify-between overflow-hidden border-r border-stage-border bg-stage p-10 text-stage-ink lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 size-80 rounded-full bg-violet/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -bottom-24 size-72 rounded-full bg-lime/15 blur-3xl"
        />

        <div className="relative z-10">
          <BrandLogo variant="dark" height={30} />
        </div>

        <div className="relative z-10 space-y-6">
          <p className="inline-flex items-center rounded-full border border-stage-border bg-stage-elevated px-3 py-1 font-mono-data text-[11px] font-semibold tracking-wider text-lime uppercase">
            Join ReStub · Nigeria
          </p>
          <h2 className="font-display text-3xl leading-tight font-bold tracking-tight text-stage-ink">
            Buy, sell, and check in without friction.
          </h2>

          <div className="space-y-4 pt-2">
            {[
              {
                icon: ShieldCheck,
                title: "Transparent NGN pricing",
                desc: "See the exact ticket price and any service fees before paying.",
              },
              {
                icon: Ticket,
                title: "Screened resale listings",
                desc: "Seller uploads go through verification before going live.",
              },
              {
                icon: QrCode,
                title: "Tickets & orders in one place",
                desc: "Track primary QR passes, resale deliveries, and payouts easily.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3.5">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-stage-border bg-stage-elevated text-lime">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-stage-ink">
                    {title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-stage-muted">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 font-mono-data text-xs text-stage-muted">
          © 2026 ReStub. All rights reserved.
        </p>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <BrandLogo height={28} className="mb-8 lg:hidden" />

        <div className="w-full max-w-sm">
          {step < 2 ? (
            <nav aria-label="Registration progress" className="mb-7">
              <ol className="flex items-center gap-3">
                {STEPS.map((label, index) => {
                  const completed = index < step
                  const current = index === step
                  return (
                    <li
                      key={label}
                      aria-current={current ? "step" : undefined}
                      className="flex items-center gap-2"
                    >
                      <span
                        className={[
                          "flex size-6 shrink-0 items-center justify-center rounded-full font-mono-data text-[11px] font-bold transition-colors",
                          completed
                            ? "bg-success text-white"
                            : current
                              ? "bg-ink text-lime"
                              : "border border-border bg-subtle text-ink-muted",
                        ].join(" ")}
                      >
                        {completed ? (
                          <Check className="size-3.5" aria-hidden="true" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span
                        className={[
                          "text-xs font-semibold",
                          current || completed ? "text-ink" : "text-ink-muted",
                        ].join(" ")}
                      >
                        {label}
                      </span>
                      {index === 0 ? (
                        <span
                          aria-hidden="true"
                          className="mx-1 h-px w-8 bg-border-strong"
                        />
                      ) : null}
                    </li>
                  )
                })}
              </ol>
            </nav>
          ) : null}

          {step === 0 ? (
            <RegistrationAccountStep
              email={email}
              password={password}
              confirmPassword={confirmPassword}
              showPassword={showPassword}
              errors={errors}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onConfirmPasswordChange={setConfirmPassword}
              onTogglePassword={() => setShowPassword((visible) => !visible)}
              onSubmit={handleNext}
            />
          ) : null}

          {step === 1 ? (
            <RegistrationProfileStep
              firstName={firstName}
              lastName={lastName}
              phone={phone}
              marketingOptIn={marketingOptIn}
              errors={errors}
              loading={loading}
              onFirstNameChange={setFirstName}
              onLastNameChange={setLastName}
              onPhoneChange={setPhone}
              onMarketingOptInChange={setMarketingOptIn}
              onBack={() => {
                setErrors({})
                setStep(0)
              }}
              onSubmit={handleNext}
            />
          ) : null}

          {step === 2 ? (
            <div className="rounded-2xl border border-border bg-card p-7 text-center">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl border border-success-border bg-success-soft text-success">
                <CheckCircle2 className="size-7" aria-hidden="true" />
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                You&apos;re in.
              </h1>
              <p className="mt-2 mb-6 text-sm leading-relaxed text-ink-secondary">
                Your account has been created. Start browsing verified tickets
                and upcoming live events.
              </p>
              <Link
                href="/"
                className={buttonStyles({
                  variant: "primary",
                  size: "lg",
                  fullWidth: true,
                })}
              >
                Browse Events
              </Link>
              <p className="mt-4 text-xs text-ink-muted">
                Check your email for a confirmation link.
              </p>
            </div>
          ) : null}

          {step < 2 ? (
            <p className="mt-6 text-center text-xs leading-relaxed text-ink-muted">
              By creating an account, you agree to ReStub&apos;s marketplace
              terms and{" "}
              <Link
                href="/privacy-policy"
                className="font-medium text-ink underline decoration-border-strong underline-offset-2 hover:text-violet"
              >
                Privacy Policy
              </Link>
              .
            </p>
          ) : null}
        </div>
      </main>
    </div>
  )
}
