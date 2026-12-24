import {
  addPending,
  createTimeline,
  failPending,
  findGaps,
  insertMessage,
  insertMessages,
  noteLatest,
  patchMessage,
  oldestSequence,
  recallMessage,
  retryPending,
  setHasOlder,
  setReaction,
} from "./chat-timeline";
import type {
  ChatMessage,
  ChatReactionType,
  ChatTimeline,
} from "./chat.types";

export const PAGE_SIZE = 40;

/** What the store needs from the server; implemented per app over REST */
export interface ChatGateway {
  listMessages(query: {
    conversationId: string;
    beforeSequence?: number;
    afterSequence?: number;
    limit: number;
  }): Promise<ChatMessage[]>;
  sendMessage(input: {
    conversationId: string;
    clientMessageId: string;
    content: string;
  }): Promise<ChatMessage>;
  recallMessage(messageId: string): Promise<void>;
  react(messageId: string, type: ChatReactionType | null): Promise<void>;
}

export interface ChatStoreOptions {
  gateway: ChatGateway;
  /** Participant id of the person using this store; used for optimistic reactions */
  selfParticipantId: () => string | null;
  blockSize?: number;
  newClientId?: () => string;
}

export interface ChatStoreState {
  timelines: Record<string, ChatTimeline>;
  /** Conversations with a request running; stops the same load from starting twice */
  busy: Record<string, boolean>;
  /** Live events: all go through the same insert path */
  receive: (message: ChatMessage) => void;
  receiveMany: (conversationId: string, messages: ChatMessage[]) => void;
  /** The server sent the new state of a message (recall, reactions) */
  applyChange: (message: ChatMessage) => void;
  applyRecall: (
    conversationId: string,
    messageId: string,
    recalledAt: string,
  ) => void;
  applyReaction: (
    conversationId: string,
    messageId: string,
    participantId: string,
    type: ChatReactionType | null,
  ) => void;
  /** The server says the conversation reached this sequence */
  noteLatest: (conversationId: string, sequence: number) => void;
  open: (conversationId: string) => Promise<void>;
  loadOlder: (conversationId: string) => Promise<void>;
  fillGaps: (conversationId: string) => Promise<void>;
  /** Fetches what arrived while the connection was down */
  resync: (conversationId: string) => Promise<void>;
  send: (conversationId: string, content: string) => Promise<void>;
  resend: (conversationId: string, clientMessageId: string) => Promise<void>;
  react: (
    conversationId: string,
    messageId: string,
    type: ChatReactionType | null,
  ) => Promise<void>;
  recall: (conversationId: string, messageId: string) => Promise<void>;
}

type Set = (
  fn: (state: ChatStoreState) => Partial<ChatStoreState>,
) => void;
type Get = () => ChatStoreState;

/**
 * Initializer for a zustand store: `create(chatStoreInitializer(options))`. Kept free of the
 * zustand import so the platform layer carries no state-library dependency.
 */
export function chatStoreInitializer(options: ChatStoreOptions) {
  const { gateway } = options;
  const blockSize = options.blockSize;
  const newClientId = options.newClientId ?? (() => crypto.randomUUID());

  return (set: Set, get: Get): ChatStoreState => {
    const timelineOf = (conversationId: string): ChatTimeline =>
      get().timelines[conversationId] ?? createTimeline(blockSize);

    const update = (
      conversationId: string,
      change: (timeline: ChatTimeline) => ChatTimeline,
    ) => {
      set(state => ({
        timelines: {
          ...state.timelines,
          [conversationId]: change(
            state.timelines[conversationId] ?? createTimeline(blockSize)),
        },
      }));
    };

    const setBusy = (key: string, value: boolean) => {
      set(state => ({ busy: { ...state.busy, [key]: value } }));
    };

    // One request of a kind per conversation at a time
    const exclusive = async (key: string, run: () => Promise<void>) => {
      if (get().busy[key]) return;

      setBusy(key, true);
      try {
        await run();
      } finally {
        setBusy(key, false);
      }
    };

    const store: ChatStoreState = {
      timelines: {},
      busy: {},

      receive: message => {
        update(message.conversationId, t => insertMessage(t, message));
        void store.fillGaps(message.conversationId);
      },

      receiveMany: (conversationId, messages) => {
        update(conversationId, t => insertMessages(t, messages));
      },

      applyChange: message => {
        update(message.conversationId, t =>
          patchMessage(t, message.id, old => ({
            ...old,
            status: message.status,
            recalledAt: message.recalledAt,
            reactions: message.reactions,
          })));
      },

      applyRecall: (conversationId, messageId, recalledAt) => {
        update(conversationId, t => recallMessage(t, messageId, recalledAt));
      },

      applyReaction: (conversationId, messageId, participantId, type) => {
        update(conversationId, t =>
          setReaction(t, messageId, participantId, type));
      },

      noteLatest: (conversationId, sequence) => {
        update(conversationId, t => noteLatest(t, sequence));
        void store.fillGaps(conversationId);
      },

      open: async conversationId => {
        const has = timelineOf(conversationId).blocks.length > 0;
        if (has) return;

        await exclusive(`open:${conversationId}`, async () => {
          const page = await gateway.listMessages({
            conversationId,
            limit: PAGE_SIZE,
          });
          update(conversationId, t => setHasOlder(
            insertMessages(t, page),
            page.length >= PAGE_SIZE));
        });
      },

      loadOlder: async conversationId => {
        const timeline = timelineOf(conversationId);
        const before = oldestSequence(timeline);
        const canLoad = timeline.hasOlder && before !== null;
        if (!canLoad) return;

        await exclusive(`older:${conversationId}`, async () => {
          const page = await gateway.listMessages({
            conversationId,
            beforeSequence: before,
            limit: PAGE_SIZE,
          });
          update(conversationId, t => setHasOlder(
            insertMessages(t, page),
            page.length >= PAGE_SIZE));
        });
      },

      fillGaps: async conversationId => {
        const gaps = findGaps(timelineOf(conversationId));
        if (gaps.length === 0) return;

        await exclusive(`gaps:${conversationId}`, async () => {
          for (const gap of gaps) {
            const page = await gateway.listMessages({
              conversationId,
              afterSequence: gap.from - 1,
              limit: gap.to - gap.from + 1,
            });
            update(conversationId, t => insertMessages(t, page));
          }
        });
      },

      resync: async conversationId => {
        if (timelineOf(conversationId).blocks.length === 0) return;

        await exclusive(`resync:${conversationId}`, async () => {
          let page: ChatMessage[];
          do {
            page = await gateway.listMessages({
              conversationId,
              afterSequence: timelineOf(conversationId).latestSequence,
              limit: PAGE_SIZE,
            });
            update(conversationId, t => insertMessages(t, page));
          } while (page.length >= PAGE_SIZE);
        });
        await store.fillGaps(conversationId);
      },

      send: async (conversationId, content) => {
        const clientMessageId = newClientId();
        update(conversationId, t => addPending(t, {
          clientMessageId,
          content,
          createdAt: new Date().toISOString(),
          state: "sending",
        }));

        await deliver(conversationId, clientMessageId, content);
      },

      resend: async (conversationId, clientMessageId) => {
        const draft = timelineOf(conversationId).pending
          .find(x => x.clientMessageId === clientMessageId);
        if (!draft) return;

        update(conversationId, t => retryPending(t, clientMessageId));
        await deliver(conversationId, clientMessageId, draft.content);
      },

      react: async (conversationId, messageId, type) => {
        const self = options.selfParticipantId();
        if (self) store.applyReaction(conversationId, messageId, self, type);

        await gateway.react(messageId, type);
      },

      recall: async (conversationId, messageId) => {
        await gateway.recallMessage(messageId);
        store.applyRecall(conversationId, messageId, new Date().toISOString());
      },
    };

    async function deliver(
      conversationId: string,
      clientMessageId: string,
      content: string,
    ) {
      try {
        const sent = await gateway.sendMessage({
          conversationId,
          clientMessageId,
          content,
        });
        store.receive(sent);
      } catch {
        update(conversationId, t => failPending(t, clientMessageId));
      }
    }

    return store;
  };
}
