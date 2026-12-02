import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import { createApi } from "@reduxjs/toolkit/query/react";
import { API_BASE_URL } from "@/shared/configs/api";

export const hotelAPI = createApi({
  reducerPath: "hotelAPI",
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers) => {
      const token = sessionStorage.getItem("authToken");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),

  tagTypes: [
    "hotels",
    "rooms",
    "hotel",
    "room",
    "reserves",
    "amenities",
    "geometry",
  ],

  endpoints: (builder) => ({
    addHotel: builder.mutation({
      query: (paylaod) => ({
        url: "/hotel",
        method: "POST",
        body: paylaod,
      }),
      invalidatesTags: ["hotels"],
    }),
    getAllHotels: builder.query({
      query: () => "/hotel",
      providesTags: ["hotels"],
    }),
    removeHotel: builder.mutation({
      query: (slug) => ({
        url: `/hotel/${slug}`,
        method: "DELETE",
      }),
      invalidatesTags: ["hotels"],
    }),
    updateHotel: builder.mutation({
      query: ({ slug, payload }) => ({
        url: `/hotel/${slug}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["hotels", "hotel"],
    }),
    getOneHotel: builder.query({
      query: (slug) => `/hotel/${slug}`,
      providesTags: ["hotel"],
    }),
    getRooms: builder.query({
      query: (id) => `/hotel/${id}/rooms`,
      providesTags: ["rooms"],
    }),
    createRoom: builder.mutation({
      query: (payload) => ({
        url: "/room",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["rooms"],
    }),
    deleteRoom: builder.mutation({
      query: (slug) => ({
        url: `/room/${slug}`,
        method: "DELETE",
      }),
      invalidatesTags: ["rooms"],
    }),
    getOneRoom: builder.query({
      query: (slug) => `/room/${slug}`,
      providesTags: ["room"],
    }),
    updateRoom: builder.mutation({
      query: ({ slug, payload }) => ({
        url: `/room/${slug}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["room", "rooms"],
    }),
    uploadCover: builder.mutation({
      query: ({ slug, file }) => {
        const formData = new FormData();
        formData.append("cover", file);
        return {
          url: `/hotel/${slug}/cover`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["hotels"],
    }),
    uploadImages: builder.mutation({
      query: ({ slug, file }) => {
        const formData = new FormData();
        formData.append("images", file);
        return {
          url: `/hotel/${slug}/images`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["hotels"],
    }),
    createReserve: builder.mutation({
      query: (payload) => ({
        url: `/reserve`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["reserves", "rooms"],
    }),
    getReserves: builder.query({
      query: (hotelId) => ({
        url: `/reserve/${hotelId}`,
      }),
      providesTags: ["reserves"],
    }),
    getPanelHotelReservations: builder.query({
      query: params => ({ url: "/reserve/panel", params }),
      providesTags: ["reserves"],
    }),
    getMyReservations: builder.query({
      query: () => "/reserve/me",
      providesTags: ["reserves"],
    }),
    cancelMyReservation: builder.mutation({
      query: (reservationId) => ({
        url: `/reserve/me/${reservationId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["reserves", "rooms"],
    }),
    cancelReserve: builder.mutation({
      query: (reservationId) => ({
        url: `/reserve/${reservationId}/cancel`,
        method: "PATCH",
      }),
      invalidatesTags: ["rooms", "reserves"],
    }),
    getHotelAmenities: builder.query({
      query: (hotelId) => `/hotel/${hotelId}/amenity`,
      providesTags: ["amenities"],
    }),
    createHotelAmenities: builder.mutation({
      query: ({ hotelId, amenities }) => ({
        url: `/hotel/${hotelId}/amenity`,
        method: "POST",
        body: amenities,
      }),
      invalidatesTags: ["amenities"],
    }),
    deleteHotelAmenity: builder.mutation({
      query: ({ hotelId, amenityId }) => ({
        url: `/hotel/${hotelId}/amenity/${amenityId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["amenities"],
    }),

    createHotelGeometry: builder.mutation({
      query: ({ hotelId, payload }) => ({
        url: `/hotel/${hotelId}/geometry`,
        method: "POST",
        body: payload,
      }),
    }),
  }),
});

export const {
  useAddHotelMutation,
  useGetAllHotelsQuery,
  useGetOneHotelQuery,
  useGetRoomsQuery,
  useCreateRoomMutation,
  useRemoveHotelMutation,
  useUpdateHotelMutation,
  useDeleteRoomMutation,
  useGetOneRoomQuery,
  useUpdateRoomMutation,
  useUploadCoverMutation,
  useUploadImagesMutation,
  useGetReservesQuery,
  useGetMyReservationsQuery,
  useGetPanelHotelReservationsQuery,
  useCreateReserveMutation,
  useCancelMyReservationMutation,
  useCancelReserveMutation,
  useGetHotelAmenitiesQuery,
  useCreateHotelAmenitiesMutation,
  useDeleteHotelAmenityMutation,
  useCreateHotelGeometryMutation,
} = hotelAPI;
