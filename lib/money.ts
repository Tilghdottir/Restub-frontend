const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

export function formatNaira(amount: number): string {
  return nairaFormatter.format(amount)
}

export function formatMinorCurrencyAmount(
  amount: string,
  currency: string,
): string {
  const value = Number(amount)
  if (!Number.isFinite(value)) return "—"
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value / 100)
  } catch {
    return `${currency} ${(value / 100).toLocaleString("en-NG")}`
  }
}

export interface PrimaryOrderFeeBreakdown {
  subtotal: number
  serviceFee: number
  buyerTotal: number
  feeBps: number
  feeBearer: "buyer" | "organizer"
}

export function computePrimaryOrderFeeBreakdown(
  unitPrice: number,
  quantity: number,
  feeBps = 500,
  feeBearer: "buyer" | "organizer" = "buyer",
): PrimaryOrderFeeBreakdown {
  const safeQuantity = Number.isInteger(quantity) && quantity > 0 ? quantity : 1
  const safePrice =
    Number.isFinite(unitPrice) && unitPrice > 0 ? Math.floor(unitPrice) : 0
  const safeFeeBps =
    Number.isInteger(feeBps) && feeBps >= 0 && feeBps <= 2500 ? feeBps : 500
  const unitFee =
    safePrice > 0 && safeFeeBps > 0
      ? Math.floor((safePrice * safeFeeBps + 5000) / 10000)
      : 0
  const subtotal = safePrice * safeQuantity
  const serviceFee = unitFee * safeQuantity
  const buyerTotal = feeBearer === "buyer" ? subtotal + serviceFee : subtotal
  return {
    subtotal,
    serviceFee,
    buyerTotal,
    feeBps: safeFeeBps,
    feeBearer,
  }
}
