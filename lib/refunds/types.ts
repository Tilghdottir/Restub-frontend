export type RefundableAdmission = {
  admissionId: string
  sequence: number
  paidPriceMinor: string
}

export type RefundableAdmissionsResponse = {
  orderId: string
  admissions: RefundableAdmission[]
}

export type AdmissionRefundResponse = {
  orderId: string
  operationId: string
  admissionIds: string[]
  amountMinor: string
  status: "refund_pending" | "refunded" | "refund_failed"
}
