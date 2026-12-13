import {
  AppNotification,
  GetNotificationsParams,
  NotificationPreferences,
} from "@/types/notifications.types";
import { BASE_PATHS } from "@/utilities";

import { baseSlice } from "./apiSlice";

const BASE = BASE_PATHS.NOTIFICATION_SERVICE;

export const notificationsApi = baseSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    /** Feed, newest first. No live socket — refetch on open/focus/poll. */
    getNotifications: builder.query<AppNotification[], GetNotificationsParams>({
      query: ({ unread_only: unreadOnly = false, limit = 50 }) => ({
        url: BASE,
        method: "GET",
        params: { unread_only: unreadOnly, limit },
      }),
      providesTags: ["Notifications"],
    }),

    markNotificationRead: builder.mutation<void, string>({
      query: (id) => ({ url: `${BASE}/${id}/read`, method: "POST" }),
      invalidatesTags: ["Notifications"],
    }),

    markAllNotificationsRead: builder.mutation<void, void>({
      query: () => ({ url: `${BASE}/read-all`, method: "POST" }),
      invalidatesTags: ["Notifications"],
    }),

    /** Upsert this device's push token. Re-register on every app start. */
    registerPushDevice: builder.mutation<
      { status: string },
      { token: string; platform: "ios" | "android" | "web" }
    >({
      query: (body) => ({ url: `${BASE}/devices`, method: "POST", body }),
    }),

    /** Call on logout BEFORE clearing the access token. */
    unregisterPushDevice: builder.mutation<void, string>({
      query: (token) => ({
        url: `${BASE}/devices/${encodeURIComponent(token)}`,
        method: "DELETE",
      }),
    }),

    getNotificationPreferences: builder.query<NotificationPreferences, void>({
      query: () => `${BASE}/preferences`,
      providesTags: ["NotificationPrefs"],
    }),

    /** Replaces everything — always send the full object. */
    updateNotificationPreferences: builder.mutation<
      NotificationPreferences,
      NotificationPreferences
    >({
      query: (body) => ({ url: `${BASE}/preferences`, method: "PUT", body }),
      invalidatesTags: ["NotificationPrefs"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useRegisterPushDeviceMutation,
  useUnregisterPushDeviceMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} = notificationsApi;
