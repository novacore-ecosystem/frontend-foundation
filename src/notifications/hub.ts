import { hub } from "../realtime/hub";
import type { NotificationPush } from "./types";

export interface NotificationHubEvents extends Record<string, unknown> {
    ReceiveNotification: NotificationPush;
}

export const NotificationHub = hub<NotificationHubEvents>({
    name: "notifications",
});
