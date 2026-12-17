import type { CursorPaginatedResult } from "../api/pagination";
import { endpoint } from "../http/endpoint";
import { HttpMethods } from "../http/types";
import type { NotificationItem, NotificationListRequest } from "./types";

/**
 * Endpoints of the signed-in user's notifications
 */
export const NotificationEndpoints = {
    list: endpoint<
        NotificationListRequest,
        CursorPaginatedResult<NotificationItem>
    >({ method: HttpMethods.Get, path: "/me/notifications" }),
    unreadCount: endpoint<void, number>({
        method: HttpMethods.Get,
        path: "/me/notifications/unread-count",
    }),
    markRead: endpoint<{ id: string }, string>({
        method: HttpMethods.Post,
        path: "/me/notifications/:id/read",
    }),
    markAllRead: endpoint<void, boolean>({
        method: HttpMethods.Post,
        path: "/me/notifications/read-all",
    }),
    archive: endpoint<{ id: string }, string>({
        method: HttpMethods.Post,
        path: "/me/notifications/:id/archive",
    }),
} as const;
