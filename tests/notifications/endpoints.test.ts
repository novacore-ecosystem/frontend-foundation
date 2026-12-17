import { describe, expect, it } from "vitest";
import { NotificationEndpoints } from "../../src/notifications";

describe("NotificationEndpoints", () => {
    it.each([
        ["list", "GET", "/me/notifications"],
        ["unreadCount", "GET", "/me/notifications/unread-count"],
        ["markRead", "POST", "/me/notifications/:id/read"],
        ["markAllRead", "POST", "/me/notifications/read-all"],
        ["archive", "POST", "/me/notifications/:id/archive"],
    ] as const)("%s is %s %s", (name, method, path) => {
        expect(NotificationEndpoints[name]).toEqual({ method, path });
    });
});
