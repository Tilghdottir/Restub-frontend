import { rtkApi, runQuery } from "../rtk-api"
import {
  createTicketResale,
  createTicketResaleBatch,
  createEventTicketSwap,
  acceptEventTicketSwap,
  cancelEventTicketSwap,
  delistTicketResale,
  getEventTicketSwaps,
  getMyTicketDashboard,
  getMyTickets,
  getTicket,
} from "./client"

const ticketsApi = rtkApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyTickets:
      builder.query<Awaited<ReturnType<typeof getMyTickets>>, string | undefined>(
        {
          queryFn: (cursor) => runQuery(() => getMyTickets(cursor)),
          providesTags: ["Tickets"],
        },
      ),
    getMyTicketDashboard:
      builder.query<Awaited<ReturnType<typeof getMyTicketDashboard>>, string | undefined>(
        {
          queryFn: (cursor) => runQuery(() => getMyTicketDashboard(cursor)),
          providesTags: ["Tickets"],
        },
      ),
    getTicket: builder.query<Awaited<ReturnType<typeof getTicket>>, string>({
      queryFn: (ticketId) => runQuery(() => getTicket(ticketId)),
      providesTags: (_result, _error, ticketId) => [
        { type: "Tickets", id: ticketId },
      ],
    }),
    createTicketResale:
      builder.mutation<Awaited<ReturnType<typeof createTicketResale>>, {
        ticketId: string
        price: number
      }>({
        queryFn: ({ ticketId, price }) =>
          runQuery(() => createTicketResale(ticketId, price)),
        invalidatesTags: (_result, _error, { ticketId }) => [
          { type: "Tickets", id: ticketId },
          "Listings",
          "OrganizerEvents",
        ],
      }),
    createTicketResaleBatch:
      builder.mutation<Awaited<ReturnType<typeof createTicketResaleBatch>>, {
        ticketIds: string[]
        pricePerAdmit: number
      }>({
        queryFn: ({ ticketIds, pricePerAdmit }) =>
          runQuery(() => createTicketResaleBatch(ticketIds, pricePerAdmit)),
        invalidatesTags: ["Tickets", "Listings", "OrganizerEvents"],
      }),
    delistTicketResale:
      builder.mutation<Awaited<ReturnType<typeof delistTicketResale>>, string>({
        queryFn: (ticketId) => runQuery(() => delistTicketResale(ticketId)),
        invalidatesTags: (_result, _error, ticketId) => [
          { type: "Tickets", id: ticketId },
          "Listings",
          "OrganizerEvents",
        ],
      }),
    getEventTicketSwaps:
      builder.query<Awaited<ReturnType<typeof getEventTicketSwaps>>, string>({
        queryFn: (eventId) => runQuery(() => getEventTicketSwaps(eventId)),
        providesTags: ["Tickets"],
      }),
    createEventTicketSwap:
      builder.mutation<Awaited<ReturnType<typeof createEventTicketSwap>>, {
        ticketId: string
        desiredTicketTypeId?: string
        targetUserId?: string
      }>({
        queryFn: ({ ticketId, ...input }) =>
          runQuery(() => createEventTicketSwap(ticketId, input)),
        invalidatesTags: ["Tickets"],
      }),
    acceptEventTicketSwap:
      builder.mutation<Awaited<ReturnType<typeof acceptEventTicketSwap>>, {
        offerId: string
        ticketId: string
      }>({
        queryFn: ({ offerId, ticketId }) =>
          runQuery(() => acceptEventTicketSwap(offerId, ticketId)),
        invalidatesTags: ["Tickets"],
      }),
    cancelEventTicketSwap:
      builder.mutation<Awaited<ReturnType<typeof cancelEventTicketSwap>>, string>(
        {
          queryFn: (offerId) => runQuery(() => cancelEventTicketSwap(offerId)),
          invalidatesTags: ["Tickets"],
        },
      ),
  }),
})

export const {
  useGetMyTicketsQuery,
  useGetMyTicketDashboardQuery,
  useGetTicketQuery,
  useCreateTicketResaleMutation,
  useCreateTicketResaleBatchMutation,
  useDelistTicketResaleMutation,
  useGetEventTicketSwapsQuery,
  useCreateEventTicketSwapMutation,
  useAcceptEventTicketSwapMutation,
  useCancelEventTicketSwapMutation,
} = ticketsApi
