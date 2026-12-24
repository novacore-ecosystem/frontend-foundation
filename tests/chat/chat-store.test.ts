import { describe, expect, it } from "vitest";
import { chatStoreInitializer, flattenMessages } from "../../src/chat";
import type {
  ChatGateway,
  ChatMessage,
  ChatStoreState,
} from "../../src/chat";

function msg(sequence: number, extra: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: `m${sequence}`,
    conversationId: "c1",
    sequence,
    senderId: "u1",
    senderType: "User",
    clientMessageId: `cl${sequence}`,
    type: "Text",
    content: `t${sequence}`,
    status: "Active",
    createdAt: "2026-12-23T10:00:00Z",
    attachments: [],
    reactions: [],
    ...extra,
  };
}

function makeStore(all: ChatMessage[], overrides: Partial<ChatGateway> = {}) {
  const calls: Parameters<ChatGateway["listMessages"]>[0][] = [];
  const gateway: ChatGateway = {
    listMessages: async q => {
      calls.push(q);
      let list = all;
      if (q.beforeSequence) list = list.filter(x => x.sequence < q.beforeSequence!);
      if (q.afterSequence !== undefined) list = list.filter(x => x.sequence > q.afterSequence!);
      return q.afterSequence !== undefined
        ? list.slice(0, q.limit)
        : list.slice(-q.limit);
    },
    sendMessage: async i => msg(all.length + 1, {
      clientMessageId: i.clientMessageId,
      content: i.content,
    }),
    recallMessage: async () => undefined,
    react: async () => undefined,
    ...overrides,
  };
  let state = {} as ChatStoreState;
  const set = (fn: (s: ChatStoreState) => Partial<ChatStoreState>) => {
    state = { ...state, ...fn(state) };
  };
  state = chatStoreInitializer({
    gateway,
    selfParticipantId: () => "p1",
    blockSize: 10,
    newClientId: () => "client-1",
  })(set, () => state);

  return { get: () => state, calls };
}

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => msg(from + i));

describe("chat store", () => {
  it("opens with the newest page and loads older history on demand", async () => {
    const { get } = makeStore(range(1, 100));

    await get().open("c1");
    expect(flattenMessages(get().timelines.c1)).toHaveLength(40);
    expect(get().timelines.c1.hasOlder).toBe(true);

    await get().loadOlder("c1");
    expect(flattenMessages(get().timelines.c1)).toHaveLength(80);
  });

  it("asks the server for the skipped range when a live message jumps ahead", async () => {
    const all = range(1, 10);
    const { get, calls } = makeStore(all);
    await get().open("c1");

    all.push(...range(11, 14));
    get().receive(msg(15));
    await new Promise(r => setTimeout(r, 0));

    expect(calls.at(-1)).toMatchObject({ afterSequence: 10, limit: 4 });
    expect(flattenMessages(get().timelines.c1).map(x => x.sequence))
      .toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });

  it("shows a draft at once and swaps it for the server message", async () => {
    const { get } = makeStore(range(1, 3));
    await get().open("c1");

    const sending = get().send("c1", "hello");
    expect(get().timelines.c1.pending).toHaveLength(1);
    await sending;

    expect(get().timelines.c1.pending).toHaveLength(0);
  });

  it("keeps a failed draft so it can be sent again", async () => {
    let fail = true;
    const { get } = makeStore(range(1, 3), {
      sendMessage: async i => {
        if (fail) throw new Error("offline");
        return msg(4, { clientMessageId: i.clientMessageId, content: i.content });
      },
    });
    await get().open("c1");

    await get().send("c1", "hello");
    expect(get().timelines.c1.pending[0].state).toBe("failed");

    fail = false;
    await get().resend("c1", "client-1");
    expect(get().timelines.c1.pending).toHaveLength(0);
    expect(flattenMessages(get().timelines.c1).at(-1)?.content).toBe("hello");
  });

  it("applies a reaction before the server answers", async () => {
    const { get } = makeStore(range(1, 3));
    await get().open("c1");

    await get().react("c1", "m2", "Love");

    expect(flattenMessages(get().timelines.c1)[1].reactions)
      .toEqual([{ participantId: "p1", type: "Love" }]);
  });

  it("replaces recall and reactions with the state the server sent", async () => {
    const { get } = makeStore(range(1, 3));
    await get().open("c1");

    get().applyChange(msg(2, {
      status: "Recalled",
      recalledAt: "2026-12-23T11:00:00Z",
      reactions: [{ participantId: "p9", type: "Haha" }],
    }));

    const changed = flattenMessages(get().timelines.c1)[1];
    expect(changed.status).toBe("Recalled");
    expect(changed.reactions).toEqual([{ participantId: "p9", type: "Haha" }]);
  });

  it("fetches everything after the last known message on resync", async () => {
    const all = range(1, 5);
    const { get } = makeStore(all);
    await get().open("c1");
    all.push(msg(6), msg(7));

    await get().resync("c1");

    expect(flattenMessages(get().timelines.c1).length).toBe(7);
  });
});
