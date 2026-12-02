import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_BASE_URL } from "@/shared/configs/api";
import type { Ticket, TicketBooking, TicketSearch, CreateTicketBooking } from "../types/ticket.types";

export const ticketAPI = createApi({
  reducerPath: "ticketAPI",
  baseQuery: fetchBaseQuery({ baseUrl: `${API_BASE_URL}/tickets`, prepareHeaders: headers => {
    const token = typeof window !== "undefined" ? sessionStorage.getItem("authToken") : null;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  } }),
  tagTypes: ["TicketInventory", "TicketBookings"],
  endpoints: builder => ({
    searchTickets: builder.query<{ data: { tickets: Ticket[] } }, TicketSearch>({
      query: params => ({ url: "", params: Object.fromEntries(Object.entries(params).filter(([, value]) => value !== "")) }),
      providesTags: ["TicketInventory"],
    }),
    ticketDetails: builder.query<{ data: { ticket: Ticket } }, { id: number; demo: boolean }>({
      query: ({ id, demo }) => ({ url: `/${id}`, params: { demo } }), providesTags: ["TicketInventory"],
    }),
    createTicketBooking: builder.mutation<{ data: { booking: TicketBooking } }, CreateTicketBooking>({
      query: body => ({ url: "/bookings", method: "POST", body }),
      invalidatesTags: ["TicketInventory", "TicketBookings"],
    }),
    panelTicketBookings: builder.query<{ data: { reservations: TicketBooking[]; total: number } }, { demo: boolean; page: number; status: string }>({
      query: params => ({ url: "/bookings/panel", params }), providesTags: ["TicketBookings"],
    }),
    myTicketBookings: builder.query<{ data: { bookings: TicketBooking[] } }, boolean>({
      query: demo => ({ url: "/bookings/me", params: { demo } }), providesTags: ["TicketBookings"],
    }),
    cancelTicketBooking: builder.mutation<{ data: { booking: TicketBooking } }, number>({
      query: id => ({ url: `/bookings/${id}/cancel`, method: "PATCH" }), invalidatesTags: ["TicketInventory", "TicketBookings"],
    }),
  }),
});
export const { useSearchTicketsQuery, useTicketDetailsQuery, usePanelTicketBookingsQuery, useCreateTicketBookingMutation, useMyTicketBookingsQuery, useCancelTicketBookingMutation } = ticketAPI;
