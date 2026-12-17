import { rtkApi, runQuery } from "../rtk-api"
import { getRefundableAdmissions, refundAdmissions } from "./client"

const refundsApi = rtkApi.injectEndpoints({
  endpoints: (builder) => ({
    getRefundableAdmissions: builder.query<
      Awaited<ReturnType<typeof getRefundableAdmissions>>,
      string
    >({
      queryFn: (orderId) => runQuery(() => getRefundableAdmissions(orderId)),
      providesTags: (_result, _error, orderId) => [
        { type: "Refunds", id: orderId },
      ],
    }),
    refundAdmissions: builder.mutation<
      Awaited<ReturnType<typeof refundAdmissions>>,
      { orderId: string; admissionIds: string[]; idempotencyKey: string }
    >({
      queryFn: ({ orderId, admissionIds, idempotencyKey }) =>
        runQuery(() =>
          refundAdmissions(orderId, admissionIds, idempotencyKey),
        ),
      invalidatesTags: (_result, _error, { orderId }) => [
        { type: "Refunds", id: orderId },
        { type: "Order", id: orderId },
        { type: "Escrow", id: orderId },
        "AccountSummary",
        "Tickets",
      ],
    }),
  }),
})

export const {
  useGetRefundableAdmissionsQuery,
  useRefundAdmissionsMutation,
} = refundsApi
