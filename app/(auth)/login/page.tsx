"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { QRCodeSVG } from "qrcode.react"
import {
  AlertCircle,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  QrCode,
  ShieldCheck,
} from "lucide-react"
import BrandLogo from "../../../components/ui/BrandLogo"
import Button from "../../../components/ui/Button"
import Input from "../../../components/ui/Input"
import { getApiErrorMessage } from "../../../lib/rtk-api"
import {
  useGetCurrentUserQuery,
  useBeginStaffMfaSetupMutation,
  useLoginMutation,
  useLogoutMutation,
  useSetOrganizerContextMutation,
  useVerifyStaffMfaMutation,
} from "../../../lib/auth/rtk"
import { getCurrentUser } from "../../../lib/auth/client"
import { getSafeReturnPath } from "../../../lib/auth/redirects"
import { getSupportMailto } from "../../../lib/support"

export default function LoginPage() {
  const router = useRouter()
  const pathname = usePathname()
  const normalizedPathname = pathname.replace(/\/+$/, "") || "/"
  const adminLogin = normalizedPathname === "/admin/login"
  const organizerLogin = normalizedPathname === "/organizer/login"
  const [login, { isLoading: loading }] = useLoginMutation()
  const [logout] = useLogoutMutation()
  const [setOrganizerContext] = useSetOrganizerContextMutation()
  const [beginMfaSetup, { isLoading: isBeginningMfaSetup }] =
    useBeginStaffMfaSetupMutation()
  const [verifyMfa, { isLoading: verifyingMfa }] = useVerifyStaffMfaMutation()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [nextPath, setNextPath] = useState<string | null>(null)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [mfaChallengeToken, setMfaChallengeToken] = useState<string | null>(
    null,
  )
  const [mfaSetupRequired, setMfaSetupRequired] = useState(false)
  const [mfaSetup, setMfaSetup] = useState<{
    secret: string
    otpauthUri: string
  } | null>(null)
  const [mfaCode, setMfaCode] = useState("")
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([])
  const [copiedSecret, setCopiedSecret] = useState(false)
  const [copiedRecoveryCodes, setCopiedRecoveryCodes] = useState(false)

  const {
    data: currentUser,
    error: sessionError,
    isLoading: checkingSession,
    isFetching: fetchingSession,
    refetch: refetchSession,
  } = useGetCurrentUserQuery()

  const hasPortalAccess = currentUser
    ? adminLogin
      ? Boolean(currentUser.staffRoles?.length)
      : organizerLogin
        ? currentUser.userType === "customer" ||
          currentUser.userType === "organizer"
        : currentUser.userType === "customer" ||
          currentUser.userType === "organizer" ||
          currentUser.userType === "event_staff"
    : false

  useEffect(() => {
    const nextPath = getSafeReturnPath(
      new URLSearchParams(window.location.search).get("next"),
    )
    setNextPath(nextPath)
  }, [pathname])

  useEffect(() => {
    if (
      hasSubmitted ||
      checkingSession ||
      fetchingSession ||
      sessionError ||
      !currentUser ||
      !hasPortalAccess
    ) {
      return
    }

    const destination = adminLogin
      ? nextPath === "/admin" || nextPath?.startsWith("/admin/")
        ? nextPath
        : "/admin"
      : organizerLogin
        ? null
        : currentUser.userType === "event_staff"
          ? nextPath?.startsWith("/event-staff/invitation")
            ? nextPath
            : "/event-staff"
          : nextPath?.startsWith("/event-staff/invitation")
            ? nextPath
            : nextPath?.startsWith("/admin/") ||
                nextPath?.startsWith("/organizer/") ||
                nextPath?.startsWith("/event-staff")
              ? "/account"
              : (nextPath ?? "/account")

    if (organizerLogin) {
      const membership =
        currentUser.organizerMemberships.find(
          (item) => item.status === "approved",
        ) ?? currentUser.organizerMemberships[0]
      const destination =
        nextPath === "/organizer" || nextPath?.startsWith("/organizer/")
          ? nextPath
          : "/organizer"
      if (
        membership &&
        currentUser.activeOrganizerProfileId !== membership.organizerProfileId
      ) {
        void setOrganizerContext(membership.organizerProfileId)
          .unwrap()
          .then(() => router.replace(destination))
          .catch((contextError) =>
            setError(
              getApiErrorMessage(
                contextError,
                "Unable to open your organizer workspace.",
              ),
            ),
          )
        return
      }
      router.replace(destination)
      return
    }

    if (destination) router.replace(destination)
  }, [
    checkingSession,
    currentUser,
    fetchingSession,
    hasSubmitted,
    adminLogin,
    organizerLogin,
    hasPortalAccess,
    nextPath,
    sessionError,
    setOrganizerContext,
    router,
  ])

  const signOutCurrentSession = async () => {
    setError("")
    try {
      await logout().unwrap()
      window.localStorage.removeItem("restub_email")
    } catch (logoutError) {
      setError(
        getApiErrorMessage(
          logoutError,
          "Unable to sign out. Please try again.",
        ),
      )
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setHasSubmitted(true)
    setError("")
    if (!email || !password) {
      setError("Please fill in all fields.")
      return
    }
    try {
      const loginResult = await login({ email, password }).unwrap()
      if (loginResult.mfaRequired) {
        if (!adminLogin || !loginResult.challengeToken) {
          throw new Error("Staff MFA is required. Use staff sign in.")
        }
        setMfaChallengeToken(loginResult.challengeToken)
        const setupRequired = loginResult.setupRequired === true
        setMfaSetupRequired(setupRequired)
        if (setupRequired) {
          const setup = await beginMfaSetup(loginResult.challengeToken).unwrap()
          setMfaSetup(setup)
        }
        return
      }
      const profile = await getCurrentUser()
      if (!profile) {
        throw new Error("Unable to load your account after signing in.")
      }
      const nextPath = getSafeReturnPath(
        new URLSearchParams(window.location.search).get("next"),
      )
      const rejectAccountType = async (message: string) => {
        try {
          await logout().unwrap()
        } catch (logoutError) {
          console.error(
            "Could not clear the session after sign-in.",
            logoutError,
          )
        }
        window.localStorage.removeItem("restub_email")
        setError(message)
      }

      if (adminLogin) {
        if (!profile.staffRoles?.length) {
          await rejectAccountType(
            "This account does not have permission to access staff tools. Use an admin account.",
          )
          return
        }
        window.localStorage.setItem("restub_email", email)
        router.push(
          nextPath?.startsWith("/admin/") && nextPath !== "/admin/login"
            ? nextPath
            : "/admin",
        )
        return
      }

      if (organizerLogin) {
        if (profile.userType === "platform") {
          await rejectAccountType(
            "This is a staff account. Please use Admin sign in.",
          )
          return
        }
        if (profile.userType === "event_staff") {
          await rejectAccountType(
            "Event staff accounts do not have organizer portal access.",
          )
          return
        }
        window.localStorage.setItem("restub_email", email)
        const membership =
          profile.organizerMemberships.find(
            (item) => item.status === "approved",
          ) ?? profile.organizerMemberships[0]
        if (
          membership &&
          profile.activeOrganizerProfileId !== membership.organizerProfileId
        ) {
          await setOrganizerContext(membership.organizerProfileId).unwrap()
        }
        router.push(
          nextPath?.startsWith("/organizer/") && nextPath !== "/organizer/login"
            ? nextPath
            : "/organizer",
        )
        return
      }

      if (profile.userType === "platform") {
        await rejectAccountType(
          "This is a staff account. Please use Admin sign in.",
        )
        return
      }

      window.localStorage.setItem("restub_email", email)
      if (nextPath?.startsWith("/event-staff/invitation")) {
        router.push(nextPath)
        return
      }
      const customerNextPath =
        nextPath &&
        !nextPath.startsWith("/admin/") &&
        !nextPath.startsWith("/organizer/") &&
        !nextPath.startsWith("/event-staff")
          ? nextPath
          : null
      router.push(
        profile.userType === "event_staff"
          ? "/event-staff"
          : (customerNextPath ?? "/account"),
      )
    } catch (error) {
      setError(getApiErrorMessage(error, "Unable to sign in."))
    }
  }

  const handleMfaSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!mfaChallengeToken || !mfaCode.trim()) {
      setError("Enter the code from your authenticator app or a recovery code.")
      return
    }
    setError("")
    try {
      const codes = await verifyMfa({
        challengeToken: mfaChallengeToken,
        code: mfaCode.trim(),
      }).unwrap()
      const profile = await getCurrentUser()
      if (!profile?.staffRoles?.length) {
        throw new Error("Staff access could not be verified after MFA.")
      }
      window.localStorage.setItem("restub_email", profile.email)
      if (codes.length) {
        setRecoveryCodes(codes)
        return
      }
      const nextPath = getSafeReturnPath(
        new URLSearchParams(window.location.search).get("next"),
      )
      router.replace(
        nextPath?.startsWith("/admin/") || nextPath === "/admin"
          ? nextPath
          : "/admin",
      )
    } catch (mfaError) {
      setError(getApiErrorMessage(mfaError, "Staff MFA verification failed."))
    }
  }

  const retryMfaSetup = async () => {
    if (!mfaChallengeToken) return
    setError("")
    try {
      setMfaSetup(await beginMfaSetup(mfaChallengeToken).unwrap())
    } catch (setupError) {
      setError(
        getApiErrorMessage(setupError, "Staff MFA setup could not be loaded."),
      )
    }
  }

  const continueAfterRecoveryCodes = () => {
    const nextPath = getSafeReturnPath(
      new URLSearchParams(window.location.search).get("next"),
    )
    router.replace(
      nextPath?.startsWith("/admin/") || nextPath === "/admin"
        ? nextPath
        : "/admin",
    )
  }

  const copySecret = async () => {
    if (!mfaSetup?.secret) return
    try {
      await navigator.clipboard.writeText(mfaSetup.secret)
      setCopiedSecret(true)
      setTimeout(() => setCopiedSecret(false), 2000)
    } catch {
      // Clipboard write unavailable
    }
  }

  const copyRecoveryCodes = async () => {
    if (!recoveryCodes.length) return
    try {
      await navigator.clipboard.writeText(recoveryCodes.join("\n"))
      setCopiedRecoveryCodes(true)
      setTimeout(() => setCopiedRecoveryCodes(false), 2000)
    } catch {
      // Clipboard write unavailable
    }
  }

  const portalBadge = adminLogin
    ? "Staff Portal"
    : organizerLogin
      ? "Organizer Portal"
      : "Verified Ticketing · Nigeria"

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
            {portalBadge}
          </p>
          <h2 className="font-display text-3xl leading-tight font-bold tracking-tight text-stage-ink">
            {adminLogin
              ? "Operations & trust control center."
              : organizerLogin
                ? "Manage primary events, payouts & gate staff."
                : "Your live event passes, protected in Naira."}
          </h2>

          <div className="space-y-4 pt-2">
            {[
              {
                icon: ShieldCheck,
                title: "Escrow-protected NGN checkout",
                desc: "Funds stay protected until ticket delivery or venue check-in completes.",
              },
              {
                icon: QrCode,
                title: "Signed QR passes & screened uploads",
                desc: "Organizer QR passes and screened fan resale tickets in one account.",
              },
              {
                icon: Lock,
                title: "Verified session security",
                desc: "Protected accounts with role-scoped access and staff MFA.",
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
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {adminLogin
              ? "Staff sign in"
              : organizerLogin
                ? "Organizer sign in"
                : "Customer sign in"}
          </h1>

          {adminLogin ? (
            <p className="mt-2 mb-6 text-sm text-ink-secondary">
              Use your staff account. Admin tools depend on the roles assigned
              to your account.
            </p>
          ) : organizerLogin ? (
            <p className="mt-2 mb-8 text-sm text-ink-secondary">
              Use your existing ReStub account to access your organizer
              workspaces.
            </p>
          ) : (
            <p className="mt-2 mb-8 text-sm text-ink-secondary">
              New here?{" "}
              <Link
                href="/register"
                className="font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              >
                Create an account
              </Link>
            </p>
          )}

          {checkingSession ? (
            <p
              role="status"
              className="mb-5 rounded-xl border border-border bg-card px-4 py-3 text-sm text-ink-secondary"
            >
              Checking your current sign-in…
            </p>
          ) : sessionError ? (
            <div className="mb-5 rounded-2xl border border-danger-border bg-danger-soft p-4 text-sm text-danger">
              <p role="alert" className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {getApiErrorMessage(
                    sessionError,
                    "Unable to verify your current sign-in.",
                  )}
                </span>
              </p>
              <button
                type="button"
                onClick={() => void refetchSession()}
                className="mt-3 text-xs font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              >
                Try again
              </button>
            </div>
          ) : currentUser && !recoveryCodes.length ? (
            <section className="mb-5 rounded-2xl border border-border bg-card p-4 text-sm text-ink-secondary">
              {hasPortalAccess ? (
                <p role="status">Opening your workspace…</p>
              ) : (
                <>
                  <p>
                    You are signed in with a different account. Sign out before
                    using this sign-in page.
                  </p>
                  <button
                    type="button"
                    onClick={() => void signOutCurrentSession()}
                    disabled={loading}
                    className="mt-3 font-semibold text-ink underline decoration-violet underline-offset-4 disabled:opacity-60"
                  >
                    Sign out
                  </button>
                </>
              )}
              {error ? (
                <p
                  role="alert"
                  className="mt-3 flex items-start gap-1.5 text-xs font-medium text-danger"
                >
                  <AlertCircle
                    className="mt-0.5 size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </p>
              ) : null}
            </section>
          ) : null}

          {mfaChallengeToken && !recoveryCodes.length ? (
            <section className="mb-5 rounded-2xl border border-border bg-card p-5 text-sm text-ink-secondary">
              <h2 className="font-display text-base font-bold text-ink">
                {mfaSetupRequired
                  ? "Set up staff two-factor authentication"
                  : "Verify your staff sign in"}
              </h2>

              {mfaSetupRequired && mfaSetup ? (
                <div className="mt-3 space-y-3">
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    Scan this QR code in your authenticator app or enter the
                    setup key manually, then enter the 6-digit code below.
                  </p>
                  <div className="flex justify-center rounded-xl border border-border bg-white p-4">
                    <QRCodeSVG
                      value={mfaSetup.otpauthUri}
                      size={172}
                      level="M"
                      aria-label="Authenticator setup QR code"
                    />
                  </div>
                  <div className="rounded-xl border border-border bg-canvas p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-ink-muted uppercase">
                        Manual key
                      </span>
                      <button
                        type="button"
                        onClick={() => void copySecret()}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                      >
                        {copiedSecret ? (
                          <>
                            <Check className="size-3.5 text-success" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" />
                            Copy key
                          </>
                        )}
                      </button>
                    </div>
                    <code className="mt-1.5 block break-all font-mono-data text-xs text-ink">
                      {mfaSetup.secret}
                    </code>
                  </div>
                </div>
              ) : null}

              {error ? (
                <p
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-xl border border-danger-border bg-danger-soft px-3 py-2.5 text-xs font-medium text-danger"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </p>
              ) : null}

              {mfaSetupRequired && !mfaSetup ? (
                <button
                  type="button"
                  onClick={() => void retryMfaSetup()}
                  disabled={isBeginningMfaSetup}
                  className="mt-4 font-semibold text-ink underline underline-offset-2 disabled:opacity-60"
                >
                  {isBeginningMfaSetup ? "Loading setup…" : "Retry MFA setup"}
                </button>
              ) : null}

              <form onSubmit={handleMfaSubmit} className="mt-4 space-y-4">
                <Input
                  id="staff-mfa-code"
                  label="Authenticator or recovery code"
                  value={mfaCode}
                  onChange={(input) => setMfaCode(input.target.value)}
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  maxLength={32}
                  required
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={verifyingMfa || (mfaSetupRequired && !mfaSetup)}
                >
                  {verifyingMfa ? "Verifying…" : "Verify and continue"}
                </Button>
              </form>
            </section>
          ) : null}

          {recoveryCodes.length ? (
            <section className="mb-5 rounded-2xl border border-border bg-card p-5 text-sm text-ink-secondary">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-base font-bold text-ink">
                  Save your recovery codes
                </h2>
                <button
                  type="button"
                  onClick={() => void copyRecoveryCodes()}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-ink hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                >
                  {copiedRecoveryCodes ? (
                    <>
                      <Check className="size-3.5 text-success" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      Copy all
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                Each code works once. Store them securely; they will not be
                shown again.
              </p>
              <ul className="mt-3 grid grid-cols-2 gap-2 font-mono-data text-xs text-ink">
                {recoveryCodes.map((code) => (
                  <li
                    key={code}
                    className="rounded-lg border border-border bg-canvas px-2.5 py-2 text-center"
                  >
                    {code}
                  </li>
                ))}
              </ul>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                className="mt-4"
                onClick={continueAfterRecoveryCodes}
              >
                I saved these codes
              </Button>
            </section>
          ) : null}

          {!mfaChallengeToken &&
          !checkingSession &&
          !sessionError &&
          !currentUser ? (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger"
                  >
                    <AlertCircle
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{error}</span>
                  </div>
                ) : null}

                <Input
                  id="login-email"
                  name="email"
                  label="Email address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                />

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="login-password"
                      className="text-xs font-semibold text-ink"
                    >
                      Password
                    </label>
                    <a
                      href={getSupportMailto()}
                      className="text-xs font-medium text-ink-secondary underline decoration-border-strong underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                    >
                      Need help signing in?
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      enterKeyHint="done"
                      className="min-h-11 w-full rounded-xl border border-border-strong bg-card py-2.5 pr-12 pl-3.5 text-base text-ink placeholder:text-ink-muted transition-colors hover:border-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-pressed={showPassword}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={loading}
                  className="mt-2"
                >
                  {loading ? "Signing in…" : "Sign in"}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs leading-relaxed text-ink-muted">
                By signing in, you agree to ReStub&apos;s marketplace terms and{" "}
                <Link
                  href="/privacy-policy"
                  className="font-medium text-ink underline decoration-border-strong underline-offset-2 hover:text-violet"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </>
          ) : null}
        </div>
      </main>
    </div>
  )
}
