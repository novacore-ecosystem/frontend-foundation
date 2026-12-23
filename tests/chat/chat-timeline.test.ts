import { describe, expect, it } from "vitest";
import {
  addPending,
  createTimeline,
  failPending,
  findGaps,
  flattenMessages,
  insertMessage,
  insertMessages,
  noteLatest,
  patchMessage,
  recallMessage,
  setReaction,
} from "../../src/chat";
import type { ChatMessage } from "../../src/chat";

function msg(sequence: number, extra: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: `m${sequence}`,
    conversationId: "c1",
    sequence,
    senderId: "u1",
    senderType: "User",
    clientMessageId: `cl${sequence}`,
    type: "Text",
    content: `text ${sequence}`,
    status: "Active",
    createdAt: "2026-12-23T10:00:00Z",
    attachments: [],
    reactions: [],
    ...extra,
  };
}

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => msg(from + i));

describe("insertMessage", () => {
  it("cuts a new block only when the newest block is full", () => {
    const t = insertMessages(createTimeline(3), range(1, 7));

    expect(t.blocks.map(x => x.messages.length)).toEqual([3, 3, 1]);
    expect(findGaps(t)).toEqual([]);
  });

  it("ignores order of arrival and keeps messages sorted", () => {
    const t = insertMessages(createTimeline(50), [msg(3), msg(1), msg(2)]);

    expect(flattenMessages(t).map(x => x.sequence)).toEqual([1, 2, 3]);
  });

  it("replaces a message that arrives twice", () => {
    let t = insertMessages(createTimeline(50), range(1, 3));
    t = insertMessage(t, msg(2, { content: "edited" }));

    expect(flattenMessages(t)).toHaveLength(3);
    expect(flattenMessages(t)[1].content).toBe("edited");
  });

  it("reveals a gap when a message skips ahead and fills it from the same path", () => {
    let t = insertMessages(createTimeline(50), range(1, 5));
    t = insertMessage(t, msg(9));

    expect(findGaps(t)).toEqual([{ from: 6, to: 8 }]);

    t = insertMessages(t, range(6, 8));

    expect(findGaps(t)).toEqual([]);
    expect(flattenMessages(t).map(x => x.sequence)).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("lets a block grow past its size while filling a gap", () => {
    let t = insertMessages(createTimeline(3), range(1, 3));
    t = insertMessage(t, msg(6));
    t = insertMessages(t, [msg(4), msg(5)]);

    expect(findGaps(t)).toEqual([]);
    expect(flattenMessages(t)).toHaveLength(6);
  });

  it("sees the tail gap once the server latest is known", () => {
    let t = insertMessages(createTimeline(50), range(1, 5));
    t = noteLatest(t, 8);

    expect(findGaps(t)).toEqual([{ from: 6, to: 8 }]);
  });

  it("puts older history in front without a gap", () => {
    let t = insertMessages(createTimeline(50), range(11, 15));
    t = insertMessages(t, range(1, 10));

    expect(flattenMessages(t)).toHaveLength(15);
    expect(findGaps(t)).toEqual([]);
  });

  it("clears the pending draft when the server echoes its client id", () => {
    let t = addPending(createTimeline(), {
      clientMessageId: "cl1",
      content: "hi",
      createdAt: "",
      state: "sending",
    });
    t = insertMessage(t, msg(1));

    expect(t.pending).toEqual([]);
  });
});

describe("message updates", () => {
  it("replaces only the block that holds the changed message", () => {
    const t = insertMessages(createTimeline(2), range(1, 6));
    const next = recallMessage(t, "m5", "2026-12-23T11:00:00Z");

    expect(next.blocks[0]).toBe(t.blocks[0]);
    expect(next.blocks[1]).toBe(t.blocks[1]);
    expect(next.blocks[2]).not.toBe(t.blocks[2]);
    expect(flattenMessages(next)[4].status).toBe("Recalled");
  });

  it("keeps one reaction per participant", () => {
    let t = insertMessages(createTimeline(), range(1, 1));
    t = setReaction(t, "m1", "p1", "Like");
    t = setReaction(t, "m1", "p1", "Love");
    t = setReaction(t, "m1", "p2", "Haha");

    expect(flattenMessages(t)[0].reactions).toEqual([
      { participantId: "p1", type: "Love" },
      { participantId: "p2", type: "Haha" },
    ]);

    t = setReaction(t, "m1", "p1", null);

    expect(flattenMessages(t)[0].reactions).toEqual(
      [{ participantId: "p2", type: "Haha" }]);
  });

  it("ignores an unknown message id", () => {
    const t = insertMessages(createTimeline(), range(1, 2));

    expect(patchMessage(t, "nope", x => x)).toBe(t);
  });

  it("marks a pending draft as failed", () => {
    let t = addPending(createTimeline(), {
      clientMessageId: "x",
      content: "a",
      createdAt: "",
      state: "sending",
    });
    t = failPending(t, "x");

    expect(t.pending[0].state).toBe("failed");
  });
});
