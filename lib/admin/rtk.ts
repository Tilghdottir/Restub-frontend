import { rtkApi, runQuery } from "../rtk-api"
import {
  expirePendingCheckout,
  getAdminDeadLetters,
  getExpiredPendingCheckouts,
  getFinancialReport,
  getPlatformSummary,
  redriveAdminDeadLetter,
} from "./client"
import type {
  AdminDeadLetterEvent,
  AdminDeadLetterPage,
  ExpiredPendingCheckoutPage,
  ExpirePendingCheckoutResult,
} from "./types"

const adminApi = rtkApi.injectEndpoints({
  endpoints: (builder) => ({
    getPlatformSummary:
      builder.query<Awaited<ReturnType<typeof getPlatformSummary>>, void>({
        queryFn: () => runQuery(() => getPlatformSummary()),
        providesTags: ["AdminSummary"],
      }),
    getFinancialReport:
      builder.query<Awaited<ReturnType<typeof getFinancialReport>>, {
        from?: string
        to?: string
      } | void>({
        queryFn: (range) => runQuery(() => getFinancialReport(range ?? {})),
        providesTags: ["FinancialReport"],
      }),
    getExpiredPendingCheckouts: builder.query<ExpiredPendingCheckoutPage, {
      limit?: number
      cursor?: string
    } | void>({
      queryFn: (pagination) =>
        runQuery(() => getExpiredPendingCheckouts(pagination ?? {})),
      providesTags: ["PendingCheckouts"],
    }),
    expirePendingCheckout: builder.mutation<ExpirePendingCheckoutResult, {
      orderId: string
      reason: string
      idempotencyKey: string
    }>({
      queryFn: ({ orderId, reason, idempotencyKey }) =>
        runQuery(() => expirePendingCheckout(orderId, reason, idempotencyKey)),
      invalidatesTags: ["PendingCheckouts", "Order"],
    }),
    getAdminDeadLetters: builder.query<AdminDeadLetterPage, {
      limit?: number
      cursor?: string
    } | void>({
      queryFn: (pagination) =>
        runQuery(() => getAdminDeadLetters(pagination ?? {})),
      providesTags: ["AdminDeadLetters"],
    }),
    redriveAdminDeadLetter: builder.mutation<AdminDeadLetterEvent, {
      id: string
      reason: string
      idempotencyKey: string
    }>({
      queryFn: ({ id, reason, idempotencyKey }) =>
        runQuery(() => redriveAdminDeadLetter(id, reason, idempotencyKey)),
      invalidatesTags: ["AdminDeadLetters", "AdminSummary"],
    }),
  }),
})

export const {
  useGetPlatformSummaryQuery,
  useGetFinancialReportQuery,
  useGetExpiredPendingCheckoutsQuery,
  useExpirePendingCheckoutMutation,
  useGetAdminDeadLettersQuery,
  useRedriveAdminDeadLetterMutation,
} = adminApi
