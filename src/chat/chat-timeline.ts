import type {
  ChatBlock,
  ChatGap,
  ChatMessage,
  ChatTimeline,
  PendingChatMessage,
} from "./chat.types";

export const DEFAULT_BLOCK_SIZE = 30;

let _blockCounter = 0;

function newBlockId(): string {
  _blockCounter += 1;
  return `b${_blockCounter}`;
}

export function createTimeline(
  blockSize: number = DEFAULT_BLOCK_SIZE,
): ChatTimeline {
  return {
    blocks: [],
    blockOf: {},
    pending: [],
    latestSequence: 0,
    hasOlder: true,
    blockSize,
  };
}

/**
 * Index of the block a sequence belongs to: the last block that starts at or before it.
 * Walks from the newest block because live messages almost always land there.
 */
function findBlockIndex(blocks: ChatBlock[], sequence: number): number {
  for (let i = blocks.length - 1; i >= 0; i--) {
    if (blocks[i]!.firstSequence <= sequence) return i;
  }

  return -1;
}

function toBlock(message: ChatMessage): ChatBlock {
  return {
    id: newBlockId(),
    firstSequence: message.sequence,
    lastSequence: message.sequence,
    messages: [message],
  };
}

function withMessage(
  block: ChatBlock,
  message: ChatMessage,
): { block: ChatBlock; replaced: boolean } {
  const list = block.messages;
  let at = list.length;
  while (at > 0 && list[at - 1]!.sequence > message.sequence) at--;

  const isSame = at > 0 && list[at - 1]!.sequence === message.sequence;
  const messages = isSame
    ? [...list.slice(0, at - 1), message, ...list.slice(at)]
    : [...list.slice(0, at), message, ...list.slice(at)];

  return {
    replaced: isSame,
    block: {
      ...block,
      messages,
      firstSequence: Math.min(block.firstSequence, message.sequence),
      lastSequence: Math.max(block.lastSequence, message.sequence),
    },
  };
}

/**
 * Puts one message in place. Live messages, resent messages after a gap and older history use
 * the same path: find the block from the newest one backwards, insert, cut a new block only
 * when the message lands after the end of a block that is already full.
 */
export function insertMessage(
  timeline: ChatTimeline,
  message: ChatMessage,
): ChatTimeline {
  const blocks = [...timeline.blocks];
  const blockOf = { ...timeline.blockOf };
  const index = findBlockIndex(blocks, message.sequence);

  // Older than everything loaded
  if (index < 0) {
    const first = blocks[0];
    const isNextToFirst = first && message.sequence >= first.firstSequence - 1;
    if (isNextToFirst) {
      const merged = withMessage(first, message);
      blocks[0] = merged.block;
      blockOf[message.id] = merged.block.id;
    } else {
      const block = toBlock(message);
      blocks.unshift(block);
      blockOf[message.id] = block.id;
    }
  } else {
    const target = blocks[index]!;
    const isAfterEnd = message.sequence > target.lastSequence;
    const isLast = index === blocks.length - 1;
    const isFull = target.messages.length >= timeline.blockSize;
    const hasHole = message.sequence > target.lastSequence + 1;
    const startsBlock = hasHole || (isAfterEnd && isLast && isFull);

    if (startsBlock) {
      const block = toBlock(message);
      blocks.splice(index + 1, 0, block);
      blockOf[message.id] = block.id;
    } else {
      const merged = withMessage(target, message);
      blocks[index] = merged.block;
      blockOf[message.id] = merged.block.id;
    }
  }

  const pending = removePending(timeline.pending, message.clientMessageId);

  return {
    ...timeline,
    blocks,
    blockOf,
    pending,
    latestSequence: Math.max(timeline.latestSequence, message.sequence),
  };
}

export function insertMessages(
  timeline: ChatTimeline,
  messages: ChatMessage[],
): ChatTimeline {
  const sorted = [...messages].sort((a, b) => a.sequence - b.sequence);

  return sorted.reduce(insertMessage, timeline);
}

function removePending(
  pending: PendingChatMessage[],
  clientMessageId: string,
): PendingChatMessage[] {
  const has = pending.some(x => x.clientMessageId === clientMessageId);

  return has
    ? pending.filter(x => x.clientMessageId !== clientMessageId)
    : pending;
}

/**
 * Changes one message through the id index, so only the block that holds it is replaced
 */
export function patchMessage(
  timeline: ChatTimeline,
  messageId: string,
  patch: (message: ChatMessage) => ChatMessage,
): ChatTimeline {
  const blockId = timeline.blockOf[messageId];
  if (!blockId) return timeline;

  const blockIndex = timeline.blocks.findIndex(x => x.id === blockId);
  const block = timeline.blocks[blockIndex]!;
  const at = block.messages.findIndex(x => x.id === messageId);
  if (at < 0) return timeline;

  const messages = [...block.messages];
  messages[at] = patch(messages[at]!);
  const blocks = [...timeline.blocks];
  blocks[blockIndex] = { ...block, messages };

  return { ...timeline, blocks };
}

export function recallMessage(
  timeline: ChatTimeline,
  messageId: string,
  recalledAt: string,
): ChatTimeline {
  return patchMessage(timeline, messageId, x => ({
    ...x,
    status: "Recalled",
    recalledAt,
    content: "",
    attachments: [],
    reactions: [],
  }));
}

/**
 * Sets or clears the reaction of one participant; a participant has at most one
 */
export function setReaction(
  timeline: ChatTimeline,
  messageId: string,
  participantId: string,
  type: ChatMessage["reactions"][number]["type"] | null,
): ChatTimeline {
  return patchMessage(timeline, messageId, message => {
    const others = message.reactions.filter(
      x => x.participantId !== participantId,
    );

    return {
      ...message,
      reactions: type ? [...others, { participantId, type }] : others,
    };
  });
}

export function addPending(
  timeline: ChatTimeline,
  pending: PendingChatMessage,
): ChatTimeline {
  return { ...timeline, pending: [...timeline.pending, pending] };
}

export function failPending(
  timeline: ChatTimeline,
  clientMessageId: string,
): ChatTimeline {
  return {
    ...timeline,
    pending: timeline.pending.map(x => x.clientMessageId === clientMessageId
      ? { ...x, state: "failed" }
      : x),
  };
}

export function retryPending(
  timeline: ChatTimeline,
  clientMessageId: string,
): ChatTimeline {
  return {
    ...timeline,
    pending: timeline.pending.map(x => x.clientMessageId === clientMessageId
      ? { ...x, state: "sending" }
      : x),
  };
}

/**
 * Sequences the server holds that the loaded blocks do not: between two blocks and between the
 * newest block and the latest known sequence. Older history before the first block is not a gap.
 */
export function findGaps(timeline: ChatTimeline): ChatGap[] {
  const gaps: ChatGap[] = [];
  const { blocks } = timeline;

  for (let i = 1; i < blocks.length; i++) {
    const from = blocks[i - 1]!.lastSequence + 1;
    const to = blocks[i]!.firstSequence - 1;
    if (to >= from) gaps.push({ from, to });
  }

  const last = blocks[blocks.length - 1];
  if (last && timeline.latestSequence > last.lastSequence) {
    gaps.push({ from: last.lastSequence + 1, to: timeline.latestSequence });
  }

  return gaps;
}

/**
 * Records that the server reached a sequence (from an event or a conversation list), so a message
 * that arrives later can reveal what was skipped
 */
export function noteLatest(
  timeline: ChatTimeline,
  sequence: number,
): ChatTimeline {
  return sequence > timeline.latestSequence
    ? { ...timeline, latestSequence: sequence }
    : timeline;
}

/**
 * Marks the end of history when a page of older messages came back short
 */
export function setHasOlder(
  timeline: ChatTimeline,
  hasOlder: boolean,
): ChatTimeline {
  return { ...timeline, hasOlder };
}

export function oldestSequence(timeline: ChatTimeline): number | null {
  return timeline.blocks[0]?.firstSequence ?? null;
}

export function flattenMessages(timeline: ChatTimeline): ChatMessage[] {
  return timeline.blocks.flatMap(x => x.messages);
}
