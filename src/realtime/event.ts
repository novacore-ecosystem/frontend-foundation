export type RealtimeEventHandler<TPayload = unknown> = (
    payload: TPayload,
) => void;

/**
 * Returned by `subscribe`
 */
export type RealtimeUnsubscribe = () => void;
