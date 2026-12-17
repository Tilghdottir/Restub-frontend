import { rtkApi, runQuery, runVoidMutation } from "../rtk-api"
import {
  applyAsOrganizer,
  addOrganizerMember,
  acceptEventStaffInvitation,
  getEventStaffInvitations,
  inviteEventStaff,
  cancelOrganizerEvent,
  checkInEventTicket,
  createOrganizerEvent,
  createOrganizerTicketType,
  getEventSales,
  getEventStaff,
  getOrganizerMembers,
  getOrganizerPayoutSummary,
  getMyOrganizerEvents,
  getOrganizerProfile,
  getPendingOrganizerApplications,
  getPublicOrganizerEvent,
  getPublicOrganizerEvents,
  getVerifiedResales,
  getAssignedOrganizerEvents,
  publishOrganizerEvent,
  refreshOrganizerPayoutStatus,
  removeEventStaff,
  revokeEventStaffInvitation,
  reviewOrganizerApplication,
  removeOrganizerMember,
  startOrganizerPayoutOnboarding,
  transferOrganizerOwnership,
  updateOrganizerMemberRole,
  updateOrganizerEvent,
  updateOrganizerTicketType,
} from "./client"
import type {
  CreateEventTicketType,
  CreateOrganizerEvent,
  OrganizerMemberRole,
  OrganizerStatus,
  UpdateEventTicketType,
  UpdateOrganizerEvent,
} from "./types"

const organizersApi = rtkApi.injectEndpoints({
  endpoints: (builder) => ({
    getAssignedOrganizerEvents:
      builder.query<Awaited<ReturnType<typeof getAssignedOrganizerEvents>>, void>({
        queryFn: () => runQuery(getAssignedOrganizerEvents),
        providesTags: ["OrganizerEvents"],
      }),
    getPublicOrganizerEvents:
      builder.query<Awaited<ReturnType<typeof getPublicOrganizerEvents>>, void>(
        {
          queryFn: () => runQuery(getPublicOrganizerEvents),
          providesTags: ["OrganizerEvents"],
        },
      ),
    getPublicOrganizerEvent:
      builder.query<Awaited<ReturnType<typeof getPublicOrganizerEvent>>, string>(
        {
          queryFn: (id) => runQuery(() => getPublicOrganizerEvent(id)),
          providesTags: (_result, _error, id) => [
            { type: "OrganizerEvents", id },
          ],
        },
      ),
    getVerifiedResales:
      builder.query<Awaited<ReturnType<typeof getVerifiedResales>>, string>({
        queryFn: (eventId) => runQuery(() => getVerifiedResales(eventId)),
        providesTags: (_result, _error, eventId) => [
          { type: "Listings", id: `${eventId}-verified-resales` },
        ],
      }),
    getOrganizerProfile:
      builder.query<Awaited<ReturnType<typeof getOrganizerProfile>>, void>({
        queryFn: () => runQuery(getOrganizerProfile),
        providesTags: ["OrganizerProfile"],
      }),
    applyAsOrganizer:
      builder.mutation<Awaited<ReturnType<typeof applyAsOrganizer>>, string>({
        queryFn: (displayName) => runQuery(() => applyAsOrganizer(displayName)),
        invalidatesTags: ["OrganizerProfile", "AuthUser"],
      }),
    getPendingOrganizerApplications:
      builder.query<Awaited<ReturnType<typeof getPendingOrganizerApplications>>, void>(
        {
          queryFn: () => runQuery(getPendingOrganizerApplications),
          providesTags: ["OrganizerProfile"],
        },
      ),
    reviewOrganizerApplication:
      builder.mutation<Awaited<ReturnType<typeof reviewOrganizerApplication>>, {
        profileId: string
        status: Exclude<OrganizerStatus, "pending">
        note?: string
      }>({
        queryFn: ({ profileId, status, note }) =>
          runQuery(() => reviewOrganizerApplication(profileId, status, note)),
        invalidatesTags: ["OrganizerProfile"],
      }),
    getOrganizerMembers:
      builder.query<Awaited<ReturnType<typeof getOrganizerMembers>>, string>({
        queryFn: (profileId) => runQuery(() => getOrganizerMembers(profileId)),
        providesTags: (_result, _error, profileId) => [
          { type: "OrganizerMembers", id: profileId },
        ],
      }),
    addOrganizerMember:
      builder.mutation<Awaited<ReturnType<typeof addOrganizerMember>>, {
        organizerProfileId: string
        email: string
        role: Exclude<OrganizerMemberRole, "owner">
      }>({
        queryFn: (input) => runQuery(() => addOrganizerMember(input)),
        invalidatesTags: (_result, _error, { organizerProfileId }) => [
          { type: "OrganizerMembers", id: organizerProfileId },
          "AuthUser",
        ],
      }),
    updateOrganizerMemberRole: builder.mutation<null, {
      organizerProfileId: string
      userId: string
      role: Exclude<OrganizerMemberRole, "owner">
    }>({
      queryFn: (input) =>
        runVoidMutation(() => updateOrganizerMemberRole(input)),
      invalidatesTags: (_result, _error, { organizerProfileId }) => [
        { type: "OrganizerMembers", id: organizerProfileId },
        "AuthUser",
      ],
    }),
    removeOrganizerMember: builder.mutation<null, {
      organizerProfileId: string
      userId: string
    }>({
      queryFn: (input) => runVoidMutation(() => removeOrganizerMember(input)),
      invalidatesTags: (_result, _error, { organizerProfileId }) => [
        { type: "OrganizerMembers", id: organizerProfileId },
        "AuthUser",
      ],
    }),
    transferOrganizerOwnership: builder.mutation<null, {
      organizerProfileId: string
      newOwnerId: string
    }>({
      queryFn: (input) =>
        runVoidMutation(() => transferOrganizerOwnership(input)),
      invalidatesTags: (_result, _error, { organizerProfileId }) => [
        { type: "OrganizerMembers", id: organizerProfileId },
        "AuthUser",
      ],
    }),
    getMyOrganizerEvents:
      builder.query<Awaited<ReturnType<typeof getMyOrganizerEvents>>, void>({
        queryFn: () => runQuery(getMyOrganizerEvents),
        providesTags: ["OrganizerEvents"],
      }),
    createOrganizerEvent:
      builder.mutation<Awaited<ReturnType<typeof createOrganizerEvent>>, CreateOrganizerEvent>(
        {
          queryFn: (input) => runQuery(() => createOrganizerEvent(input)),
          invalidatesTags: ["OrganizerEvents"],
        },
      ),
    updateOrganizerEvent:
      builder.mutation<Awaited<ReturnType<typeof updateOrganizerEvent>>, {
        eventId: string
        input: UpdateOrganizerEvent
      }>({
        queryFn: ({ eventId, input }) =>
          runQuery(() => updateOrganizerEvent(eventId, input)),
        invalidatesTags: (_result, _error, { eventId }) => [
          "OrganizerEvents",
          { type: "OrganizerEvents", id: eventId },
        ],
      }),
    publishOrganizerEvent:
      builder.mutation<Awaited<ReturnType<typeof publishOrganizerEvent>>, string>(
        {
          queryFn: (eventId) => runQuery(() => publishOrganizerEvent(eventId)),
          invalidatesTags: ["OrganizerEvents"],
        },
      ),
    cancelOrganizerEvent:
      builder.mutation<Awaited<ReturnType<typeof cancelOrganizerEvent>>, {
        eventId: string
        reason: string
      }>({
        queryFn: ({ eventId, reason }) =>
          runQuery(() => cancelOrganizerEvent(eventId, reason)),
        invalidatesTags: ["OrganizerEvents"],
      }),
    createOrganizerTicketType:
      builder.mutation<Awaited<ReturnType<typeof createOrganizerTicketType>>, {
        eventId: string
        input: CreateEventTicketType
      }>({
        queryFn: ({ eventId, input }) =>
          runQuery(() => createOrganizerTicketType(eventId, input)),
        invalidatesTags: ["OrganizerEvents"],
      }),
    updateOrganizerTicketType:
      builder.mutation<Awaited<ReturnType<typeof updateOrganizerTicketType>>, {
        eventId: string
        ticketTypeId: string
        input: UpdateEventTicketType
      }>({
        queryFn: ({ eventId, ticketTypeId, input }) =>
          runQuery(() =>
            updateOrganizerTicketType(eventId, ticketTypeId, input),
          ),
        invalidatesTags: ["OrganizerEvents"],
      }),
    getEventSales:
      builder.query<Awaited<ReturnType<typeof getEventSales>>, string>({
        queryFn: (eventId) => runQuery(() => getEventSales(eventId)),
        providesTags: (_result, _error, eventId) => [
          { type: "OrganizerEvents", id: `${eventId}-sales` },
        ],
      }),
    getEventStaff:
      builder.query<Awaited<ReturnType<typeof getEventStaff>>, string>({
        queryFn: (eventId) => runQuery(() => getEventStaff(eventId)),
        providesTags: (_result, _error, eventId) => [
          { type: "OrganizerEvents", id: `${eventId}-staff` },
        ],
      }),
    getEventStaffInvitations:
      builder.query<Awaited<ReturnType<typeof getEventStaffInvitations>>, string>(
        {
          queryFn: (eventId) =>
            runQuery(() => getEventStaffInvitations(eventId)),
          providesTags: (_result, _error, eventId) => [
            { type: "OrganizerEvents", id: `${eventId}-staff-invitations` },
          ],
        },
      ),
    inviteEventStaff: builder.mutation<null, {
      eventId: string
      email: string
    }>({
      queryFn: ({ eventId, email }) =>
        runVoidMutation(() => inviteEventStaff(eventId, email)),
      invalidatesTags: (_result, _error, { eventId }) => [
        { type: "OrganizerEvents", id: `${eventId}-staff-invitations` },
      ],
    }),
    revokeEventStaffInvitation: builder.mutation<null, {
      eventId: string
      invitationId: string
    }>({
      queryFn: ({ eventId, invitationId }) =>
        runVoidMutation(() =>
          revokeEventStaffInvitation(eventId, invitationId),
        ),
      invalidatesTags: (_result, _error, { eventId }) => [
        { type: "OrganizerEvents", id: `${eventId}-staff-invitations` },
      ],
    }),
    acceptEventStaffInvitation:
      builder.mutation<Awaited<ReturnType<typeof acceptEventStaffInvitation>>, string>(
        {
          queryFn: (token) => runQuery(() => acceptEventStaffInvitation(token)),
          invalidatesTags: ["AuthUser", "OrganizerEvents"],
        },
      ),
    removeEventStaff: builder.mutation<null, {
      eventId: string
      staffUserId: string
    }>({
      queryFn: ({ eventId, staffUserId }) =>
        runVoidMutation(() => removeEventStaff(eventId, staffUserId)),
      invalidatesTags: (_result, _error, { eventId }) => [
        { type: "OrganizerEvents", id: `${eventId}-staff` },
      ],
    }),
    checkInEventTicket:
      builder.mutation<Awaited<ReturnType<typeof checkInEventTicket>>, {
        eventId: string
        token: string
      }>({
        queryFn: ({ eventId, token }) =>
          runQuery(() => checkInEventTicket(eventId, token)),
      }),
    getOrganizerPayoutSummary:
      builder.query<Awaited<ReturnType<typeof getOrganizerPayoutSummary>>, void>(
        {
          queryFn: () => runQuery(getOrganizerPayoutSummary),
          providesTags: ["OrganizerPayouts"],
        },
      ),
    startOrganizerPayoutOnboarding:
      builder.mutation<Awaited<ReturnType<typeof startOrganizerPayoutOnboarding>>, void>(
        {
          queryFn: () => runQuery(() => startOrganizerPayoutOnboarding()),
          invalidatesTags: ["OrganizerPayouts"],
        },
      ),
    refreshOrganizerPayoutStatus:
      builder.mutation<Awaited<ReturnType<typeof refreshOrganizerPayoutStatus>>, void>(
        {
          queryFn: () => runQuery(refreshOrganizerPayoutStatus),
          invalidatesTags: ["OrganizerPayouts"],
        },
      ),
  }),
})

export const {
  useGetAssignedOrganizerEventsQuery,
  useGetPublicOrganizerEventsQuery,
  useGetPublicOrganizerEventQuery,
  useGetVerifiedResalesQuery,
  useGetOrganizerProfileQuery,
  useApplyAsOrganizerMutation,
  useGetPendingOrganizerApplicationsQuery,
  useReviewOrganizerApplicationMutation,
  useGetOrganizerMembersQuery,
  useAddOrganizerMemberMutation,
  useUpdateOrganizerMemberRoleMutation,
  useRemoveOrganizerMemberMutation,
  useTransferOrganizerOwnershipMutation,
  useGetMyOrganizerEventsQuery,
  useCreateOrganizerEventMutation,
  useUpdateOrganizerEventMutation,
  usePublishOrganizerEventMutation,
  useCancelOrganizerEventMutation,
  useCreateOrganizerTicketTypeMutation,
  useUpdateOrganizerTicketTypeMutation,
  useGetEventSalesQuery,
  useGetEventStaffQuery,
  useGetEventStaffInvitationsQuery,
  useInviteEventStaffMutation,
  useRevokeEventStaffInvitationMutation,
  useAcceptEventStaffInvitationMutation,
  useRemoveEventStaffMutation,
  useCheckInEventTicketMutation,
  useGetOrganizerPayoutSummaryQuery,
  useStartOrganizerPayoutOnboardingMutation,
  useRefreshOrganizerPayoutStatusMutation,
} = organizersApi
