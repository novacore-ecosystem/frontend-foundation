export interface NotificationItem {
    /** Notification id */
    id: string;
    /** Business category */
    category: string;
    /** Type inside the category */
    type: string;
    /** Headline */
    title: string;
    /** Message text */
    body: string;
    /** Extra data as JSON text */
    metadata: string | null;
    /** Delivery priority */
    priority: string | number;
    /** Read or archive state */
    status: string | number;
    /** ISO creation time */
    createdAt: string;
    /** ISO time it was read, null while unread */
    readAt: string | null;
}

/** Live push; a dispatch without a stored entry has no id */
export type NotificationPush = Partial<NotificationItem> & {
    id?: string | null;
};

export interface NotificationListRequest {
    cursor?: string;
    pageSize?: number;
}
