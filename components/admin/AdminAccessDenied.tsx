import Link from "next/link"
import { ShieldAlert } from "lucide-react"
import { buttonStyles } from "../ui/Button"

export default function AdminAccessDenied() {
  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xs">
        <div className="mb-4 flex size-11 items-center justify-center rounded-xl border border-danger-border bg-danger-soft text-danger">
          <ShieldAlert className="size-5" aria-hidden="true" />
        </div>
        <p className="font-mono-data text-xs font-semibold tracking-wider text-danger uppercase">
          Admin permissions
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-ink">
          Access restricted
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-secondary">
          You don’t have permission to view this page.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link href="/admin" className={buttonStyles({ variant: "primary" })}>
            Admin overview
          </Link>
          <Link href="/" className={buttonStyles({ variant: "secondary" })}>
            Marketplace
          </Link>
        </div>
      </section>
    </main>
  )
}
