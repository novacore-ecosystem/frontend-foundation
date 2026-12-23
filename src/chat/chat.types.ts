export type ChatSenderType = "User" | "Guest" | "System" | "Agent";
export type ChatMessageType = "Text" | "Image" | "File" | "System";
export type ChatMessageStatus = "Active" | "Recalled";
export type ChatReactionType =
  | "Like"
  | "Love"
  | "Care"
  | "Haha"
  | "Wow"
  | "Sad"
  | "Angry";

export interface ChatReaction {
  participantId: string;
  type: ChatReactionType;
}

export interface ChatAttachment {
  id: string;
  type: "Image" | "File" | "Video" | "Audio";
  fileName: string;
  contentType: string;
  size: number;
  url: string;
  width?: number | null;
  height?: number | null;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  /** Position in the conversation; 0 while the message is only a local draft */
  sequence: number;
  senderId: string | null;
  senderType: ChatSenderType;
  clientMessageId: string;
  type: ChatMessageType;
  content: string;
  status: ChatMessageStatus;
  createdAt: string;
  recalledAt?: string | null;
  referenceMessageId?: string | null;
  attachments: ChatAttachment[];
  reactions: ChatReaction[];
}

/** A message the user sent that the server has not confirmed yet */
export interface PendingChatMessage {
  clientMessageId: string;
  content: string;
  createdAt: string;
  state: "sending" | "failed";
}

/** A run of consecutive messages that is rendered and measured as one unit */
export interface ChatBlock {
  id: string;
  firstSequence: number;
  lastSequence: number;
  messages: ChatMessage[];
}

export interface ChatGap {
  /** First missing sequence */
  from: number;
  /** Last missing sequence */
  to: number;
}

export interface ChatTimeline {
  blocks: ChatBlock[];
  /** Message id to the block that holds it */
  blockOf: Record<string, string>;
  pending: PendingChatMessage[];
  /** Highest sequence the server is known to have */
  latestSequence: number;
  hasOlder: boolean;
  /** Blocks are cut when the newest block holds at least this many messages */
  blockSize: number;
}
