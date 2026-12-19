import { describe, expect, it, vi } from "vitest";
import { createBootstrapLoader, EMPTY_BOOTSTRAP } from "../../src/bootstrap";

const document = (version: string) => ({
    version,
    language: "vi",
    settings: {},
    configuration: {},
    dictionary: { hello: version },
});
const ok = (version: string) =>
    new Response(JSON.stringify({ success: true, data: document(version) }));

function setup(...responses: (Response | Error)[]) {
    let time = 0;
    const fetcher = vi.fn(async () => {
        const next = responses.shift();
        if (!next || next instanceof Error) throw next ?? new Error("none");
        return next;
    });
    const loader = createBootstrapLoader({
        baseUrl: "http://gw/api/tenancy/",
        clientKey: "key",
        revalidateSeconds: 60,
        fetch: fetcher as unknown as typeof fetch,
        now: () => time,
    });
    const advance = () => (time += 61_000);
    const headersOf = (call: number) =>
        (fetcher.mock.calls[call] as unknown as [string, RequestInit])[1]
            .headers as Record<string, string>;
    return { loader, fetcher, advance, headersOf };
}

describe("createBootstrapLoader", () => {
    it("requests the language with the client key and unwraps the envelope", async () => {
        const { loader, fetcher, headersOf } = setup(ok("1"));
        expect(await loader.load("vi")).toEqual(document("1"));
        expect(fetcher).toHaveBeenCalledWith(
            "http://gw/api/tenancy/bootstrap",
            expect.anything(),
        );
        expect(headersOf(0)["X-Tenant-Client-Key"]).toBe("key");
        expect(headersOf(0)["Accept-Language"]).toBe("vi");
    });

    it("serves the cache inside the window", async () => {
        const { loader, fetcher } = setup(ok("1"));
        await loader.load("vi");
        await loader.load("vi");
        expect(fetcher).toHaveBeenCalledTimes(1);
    });

    it("revalidates with the ETag and keeps the data on 304", async () => {
        const { loader, advance, headersOf } = setup(
            ok("1"),
            new Response(null, { status: 304 }),
        );
        await loader.load("vi");
        advance();
        expect(await loader.load("vi")).toEqual(document("1"));
        expect(headersOf(1)["If-None-Match"]).toBe('"1"');
    });

    it("never sends the ETag of one language for another", async () => {
        const { loader, headersOf } = setup(ok("1"), ok("1"));
        await loader.load("vi");
        await loader.load("en");
        expect(headersOf(1)["If-None-Match"]).toBeUndefined();
    });

    it("shares one request between concurrent loads", async () => {
        const { loader, fetcher } = setup(ok("1"));
        await Promise.all([loader.load("vi"), loader.load("vi")]);
        expect(fetcher).toHaveBeenCalledTimes(1);
    });

    it("serves the stale document when revalidation fails", async () => {
        const { loader, advance } = setup(ok("1"), new Error("down"));
        await loader.load("vi");
        advance();
        expect(await loader.load("vi")).toEqual(document("1"));
    });

    it("serves the empty document when the first load fails", async () => {
        const { loader } = setup(new Response(null, { status: 500 }));
        expect(await loader.load("vi")).toEqual(EMPTY_BOOTSTRAP);
    });
});
