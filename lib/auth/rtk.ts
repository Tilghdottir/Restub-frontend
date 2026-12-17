import {
  getCurrentUser,
  getStaffDeviceStatus,
  beginStaffMfaSetup,
  login,
  logout,
  register,
  setOrganizerContext,
  revokeStaffDevice,
  trustStaffDevice,
  verifyStaffStepUp,
  verifyStaffMfa,
} from "./client"
import { rtkApi, runQuery, runVoidMutation } from "../rtk-api"

const authApi = rtkApi.injectEndpoints({
  endpoints: (builder) => ({
    getCurrentUser:
      builder.query<Awaited<ReturnType<typeof getCurrentUser>>, void>({
        queryFn: () => runQuery(() => getCurrentUser()),
        providesTags: ["AuthUser"],
      }),
    login: builder.mutation<Awaited<ReturnType<typeof login>>, {
      email: string
      password: string
    }>({
      queryFn: ({ email, password }) => runQuery(() => login(email, password)),
      invalidatesTags: [
        "AuthUser",
        "AccountSummary",
        "Order",
        "Escrow",
        "Listings",
        "KycProfile",
        "KycCases",
        "PayoutAccounts",
        "Tickets",
        "PaymentMethods",
        "Transactions",
        "SellerEarnings",
        "Notifications",
        "Refunds",
        "OrganizerProfile",
        "OrganizerEvents",
        "OrganizerMembers",
        "OrganizerPayouts",
        "AdminSummary",
        "FinancialReport",
        "PendingCheckouts",
        "AdminDeadLetters",
        "Disputes",
        "Partners",
      ],
    }),
    register: builder.mutation<null, {
      email: string
      password: string
      profile?: Parameters<typeof register>[2]
    }>({
      queryFn: ({ email, password, profile }) =>
        runVoidMutation(() => register(email, password, profile)),
    }),
    setOrganizerContext: builder.mutation<null, string | null>({
      queryFn: (organizerProfileId) =>
        runVoidMutation(() => setOrganizerContext(organizerProfileId)),
      invalidatesTags: [
        "AuthUser",
        "OrganizerProfile",
        "OrganizerEvents",
        "OrganizerMembers",
        "OrganizerPayouts",
      ],
    }),
    beginStaffMfaSetup:
      builder.mutation<Awaited<ReturnType<typeof beginStaffMfaSetup>>, string>({
        queryFn: (challengeToken) =>
          runQuery(() => beginStaffMfaSetup(challengeToken)),
      }),
    verifyStaffMfa: builder.mutation<string[], {
      challengeToken: string
      code: string
    }>({
      queryFn: ({ challengeToken, code }) =>
        runQuery(() => verifyStaffMfa(challengeToken, code)),
      invalidatesTags: [
        "AuthUser",
        "AccountSummary",
        "Order",
        "Escrow",
        "Listings",
        "KycProfile",
        "KycCases",
        "PayoutAccounts",
        "Tickets",
        "PaymentMethods",
        "Transactions",
        "SellerEarnings",
        "Notifications",
        "Refunds",
        "OrganizerProfile",
        "OrganizerEvents",
        "OrganizerMembers",
        "OrganizerPayouts",
        "AdminSummary",
        "FinancialReport",
        "PendingCheckouts",
        "AdminDeadLetters",
        "Disputes",
        "Partners",
      ],
    }),
    getStaffDeviceStatus:
      builder.query<Awaited<ReturnType<typeof getStaffDeviceStatus>>, void>({
        queryFn: () => runQuery(getStaffDeviceStatus),
        providesTags: ["AuthUser"],
      }),
    verifyStaffStepUp: builder.mutation<null, string>({
      queryFn: (code) => runVoidMutation(() => verifyStaffStepUp(code)),
    }),
    trustStaffDevice: builder.mutation<null, void>({
      queryFn: () => runVoidMutation(trustStaffDevice),
      invalidatesTags: ["AuthUser"],
    }),
    revokeStaffDevice: builder.mutation<null, void>({
      queryFn: () => runVoidMutation(revokeStaffDevice),
      invalidatesTags: ["AuthUser"],
    }),
    logout: builder.mutation<null, void>({
      queryFn: () => runVoidMutation(() => logout()),
      onQueryStarted: (_, { dispatch, queryFulfilled }) => {
        void queryFulfilled.then(
          () => dispatch(rtkApi.util.resetApiState()),
          () => undefined,
        )
      },
    }),
  }),
})

export const {
  useGetCurrentUserQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useSetOrganizerContextMutation,
  useBeginStaffMfaSetupMutation,
  useVerifyStaffMfaMutation,
  useGetStaffDeviceStatusQuery,
  useVerifyStaffStepUpMutation,
  useTrustStaffDeviceMutation,
  useRevokeStaffDeviceMutation,
} = authApi
