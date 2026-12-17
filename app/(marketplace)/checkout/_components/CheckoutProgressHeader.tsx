import { Check, ChevronRight, Lock } from "lucide-react"
import BrandLogo from "../../../../components/ui/BrandLogo"

export default function CheckoutProgressHeader({
  step,
  steps,
}: {
  step: number
  steps: readonly string[]
}) {
  const visibleSteps = steps.slice(0, 2)

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <BrandLogo height={26} />
          {step < 2 ? (
            <>
              <span aria-hidden="true" className="h-5 w-px bg-border" />
              <nav aria-label="Checkout progress">
                <ol className="flex items-center gap-2 sm:gap-3">
                  {visibleSteps.map((label, index) => {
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
                            "hidden text-xs font-semibold sm:inline",
                            current || completed
                              ? "text-ink"
                              : "text-ink-muted",
                          ].join(" ")}
                        >
                          {label}
                        </span>
                        {index < visibleSteps.length - 1 ? (
                          <ChevronRight
                            className="hidden size-3.5 text-ink-muted sm:inline"
                            aria-hidden="true"
                          />
                        ) : null}
                      </li>
                    )
                  })}
                </ol>
              </nav>
            </>
          ) : null}
        </div>

        <div className="inline-flex items-center gap-1.5 font-mono-data text-[11px] font-medium text-ink-secondary">
          <Lock className="size-3.5 text-success" aria-hidden="true" />
          <span className="hidden sm:inline">Secure checkout</span>
        </div>
      </div>
    </header>
  )
}
