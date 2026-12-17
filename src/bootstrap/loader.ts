import { HttpError, HttpErrorKinds } from "../http/error";
import { EMPTY_BOOTSTRAP, type AppBootstrap } from "./types";

export interface BootstrapLoaderOptions {
    /** Absolute base URL of the tenancy service */
    baseUrl: string;
    /** Public key identifying the app client */
    clientKey: string;
    /** Seconds a loaded document is served before it is revalidated */
    revalidateSeconds?: number;
    /** Milliseconds before a request is abandoned */
    timeoutMs?: number;
    /** Fetch implementation */
    fetch?: typeof fetch;
    /** Clock in milliseconds */
    now?: () => number;
    /** Called when a request fails and a stale or empty document is served */
    onError?: (error: unknown) => void;
}

interface Entry {
    data: AppBootstrap;
    checkedAt: number;
}

export interface BootstrapLoader {
    /** Returns the document of a language; never rejects */
    load(language: string): Promise<AppBootstrap>;
    /** Forgets every cached document */
    clear(): void;
}

/**
 * Creates a per-language cache over the bootstrap endpoint
 *
 * @remarks
 * Concurrent loads of one language share a request. A failure serves the last good document, or the empty one, and is retried after the revalidation window.
 */
export function createBootstrapLoader(
    options: BootstrapLoaderOptions,
): BootstrapLoader {
    const fetcher = options.fetch ?? fetch;
    const now = options.now ?? Date.now;
    const maxAge = (options.revalidateSeconds ?? 60) * 1000;
    const entries = new Map<string, Entry>();
    const pending = new Map<string, Promise<AppBootstrap>>();

    const request = async (language: string): Promise<AppBootstrap> => {
        const cached = entries.get(language)?.data;
        const query = new URLSearchParams({ language });
        const headers: Record<string, string> = {
            "X-Tenant-Client-Key": options.clientKey,
        };
        if (cached?.version) headers["If-None-Match"] = `"${cached.version}"`;

        const url = `${options.baseUrl.replace(/\/+$/, "")}/bootstrap?${query}`;
        const response = await fetcher(
            url,
            {
                headers,
                cache: "no-store",
                signal: AbortSignal.timeout(options.timeoutMs ?? 5000),
            });
        if (response.status === 304 && cached) return cached;
        if (!response.ok)
            throw new HttpError({
                kind: HttpErrorKinds.Api,
                status: response.status,
                message: `Bootstrap request failed with ${response.status}`,
            });

        const body = (await response.json()) as { data: AppBootstrap };
        return { ...EMPTY_BOOTSTRAP, ...body.data };
    };

    const refresh = async (language: string): Promise<AppBootstrap> => {
        try {
            const data = await request(language);
            entries.set(language, { data, checkedAt: now() });
            return data;
        } catch (error) {
            options.onError?.(error);
            const data = entries.get(language)?.data ?? EMPTY_BOOTSTRAP;
            entries.set(language, { data, checkedAt: now() });
            return data;
        } finally {
            pending.delete(language);
        }
    };

    return {
        load: async language => {
            const entry = entries.get(language);
            if (entry && now() - entry.checkedAt < maxAge) return entry.data;

            const running = pending.get(language) ?? refresh(language);
            pending.set(language, running);
            return await running;
        },
        clear: () => entries.clear(),
    };
}
