import Link from "next/link"
import BrandLogo from "../../../components/ui/BrandLogo"
import { getSupportMailto } from "../../../lib/support"

export default function MarketplaceFooter() {
  return (
    <footer className="mt-16 border-t border-stage-border bg-stage text-stage-ink">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm">
            <BrandLogo variant="dark" height={28} />
            <p className="mt-3 text-sm leading-relaxed text-stage-muted">
              Verified primary and fan-to-fan resale tickets across Nigeria with
              escrow-protected NGN checkout.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm sm:grid-cols-3"
          >
            <Link
              href="/"
              className="text-stage-muted transition-colors hover:text-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              Browse Resale
            </Link>
            <Link
              href="/events"
              className="text-stage-muted transition-colors hover:text-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              Live Events
            </Link>
            <Link
              href="/sell"
              className="text-stage-muted transition-colors hover:text-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              Sell Tickets
            </Link>
            <Link
              href="/refund"
              className="text-stage-muted transition-colors hover:text-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              Refunds & Disputes
            </Link>
            <Link
              href="/privacy-policy"
              className="text-stage-muted transition-colors hover:text-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              Privacy Policy
            </Link>
            <a
              href={getSupportMailto()}
              className="text-stage-muted transition-colors hover:text-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              Support
            </a>
          </nav>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-stage-border pt-6 text-xs text-stage-muted sm:flex-row sm:items-center">
          <p>© 2026 ReStub. All rights reserved.</p>
          <p className="font-mono-data">NGN ESCROW · VERIFIED TICKETING</p>
        </div>
      </div>
    </footer>
  )
}
