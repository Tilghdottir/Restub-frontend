import { authenticatedRequest } from "../auth/request"
import { createIdempotencyKey } from "../api/device"
import {
  expectArray,
  expectRecord,
  requireNumber,
  requireOneOf,
  requireString,
} from "../api/parse"
import type {
  AdmissionRefundResponse,
  RefundableAdmissionsResponse,
} from "./types"

function parseMinorAmount(value: unknown, label: string): string {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new Error(
      `Invalid API response: ${label} must be a non-negative integer string.`,
    )
  }
  return value
}

export async function getRefundableAdmissions(
  orderId: string,
): Promise<RefundableAdmissionsResponse> {
  const response = expectRecord(
    await authenticatedRequest<unknown>(
      `/refunds/${encodeURIComponent(orderId)}/admissions`,
    ),
    "refundable admissions",
  )
  return {
    orderId: requireString(response, "orderId", "refundable admissions"),
    admissions: expectArray(
      response.admissions,
      "refundable admissions.admissions",
    ).map((value) => {
      const admission = expectRecord(value, "refundable admission")
      const sequence = requireNumber(
        admission,
        "sequence",
        "refundable admission",
      )
      if (!Number.isInteger(sequence) || sequence < 1) {
        throw new Error(
          "Invalid API response: refundable admission.sequence must be a positive integer.",
        )
      }
      return {
        admissionId: requireString(
          admission,
          "admissionId",
          "refundable admission",
        ),
        sequence,
        paidPriceMinor: parseMinorAmount(
          admission.paidPriceMinor,
          "refundable admission.paidPriceMinor",
        ),
      }
    }),
  }
}

export async function refundAdmissions(
  orderId: string,
  admissionIds: string[],
  idempotencyKey = createIdempotencyKey(),
): Promise<AdmissionRefundResponse> {
  const response = expectRecord(
    await authenticatedRequest<unknown>(
      `/refunds/${encodeURIComponent(orderId)}/admissions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({ admissionIds }),
      },
    ),
    "admission refund",
  )
  return {
    orderId: requireString(response, "orderId", "admission refund"),
    operationId: requireString(response, "operationId", "admission refund"),
    admissionIds: expectArray(
      response.admissionIds,
      "admission refund.admissionIds",
    ).map((value) =>
      requireString({ value }, "value", "admission refund.admissionIds"),
    ),
    amountMinor: parseMinorAmount(
      response.amountMinor,
      "admission refund.amountMinor",
    ),
    status: requireOneOf(
      response,
      "status",
      ["refund_pending", "refunded", "refund_failed"] as const,
      "admission refund",
    ),
  }
}
