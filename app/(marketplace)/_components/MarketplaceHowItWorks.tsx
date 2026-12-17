import { QrCode, ShieldCheck, Ticket } from "lucide-react"

const steps = [
  {
    step: "01",
    icon: Ticket,
    title: "Pick verified tickets",
    description:
      "Browse organizer-issued events or fan resale listings that have passed ticket upload screening.",
  },
  {
    step: "02",
    icon: ShieldCheck,
    title: "Pay safely in Naira",
    description:
      "Complete checkout in NGN with clear pricing. Funds remain protected in escrow for resale orders.",
  },
  {
    step: "03",
    icon: QrCode,
    title: "Check in with confidence",
    description:
      "Access your signed QR pass for primary events or confirm verified delivery on your order page.",
  },
]

export default function MarketplaceHowItWorks() {
  return (
    <section className="mt-16" aria-labelledby="how-it-works-heading">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <div>
          <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
            Buyer & Seller Protection
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-1 font-display text-2xl font-bold tracking-tight text-ink"
          >
            How ReStub works
          </h2>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {steps.map(({ step, icon: Icon, title, description }) => (
          <div
            key={step}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-stage text-lime">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="font-mono-data text-xs font-semibold text-ink-muted">
                {step}
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-ink">
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
