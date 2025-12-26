export enum Sender {
  User = 'user',
  AiAstrologer = 'ai_astrologer',
  HumanAstrologer = 'human_astrologer',
  System = 'system',
}

export enum MessageType {
  Text = 'text',
  AI = 'ai',
  Human = 'human',
  Event = 'event',
}

export type MessageId = string;
export type TimestampMs = number;

export type ReactionType = 'like' | 'laugh' | 'confused' | 'dislike';

export type Reaction = {
  type: ReactionType;
  byUserId: string;
};

export type AIFeedback = {
  sentiment: 'like' | 'dislike';
  reason: string;
};

type WithReply = {
  replyTo: MessageId;
};

type WithoutReply = {
  replyTo?: never;
};

type WithReactions = {
  reactions: Reaction[];
};

type WithoutReactions = {
  reactions?: never;
};

type WithAIFeedback = {
  aiFeedback: AIFeedback;
};

type WithoutAIFeedback = {
  aiFeedback?: never;
};

type MessageCapabilities = (WithReply | WithoutReply) &
  (WithReactions | WithoutReactions) &
  (WithAIFeedback | WithoutAIFeedback);

type BaseMessage = {
  id: MessageId;
  sender: Sender;
  messageType: MessageType;
  createdAt: TimestampMs;
};

export type UserTextMessage = BaseMessage &
  MessageCapabilities & {
    sender: Sender.User;
    messageType: MessageType.Text;
    text: string;
  };

export type AIMessage = BaseMessage &
  MessageCapabilities & {
    sender: Sender.AiAstrologer;
    messageType: MessageType.AI;
    text: string;
  };

export type HumanMessage = BaseMessage &
  MessageCapabilities & {
    sender: Sender.HumanAstrologer;
    messageType: MessageType.Human;
    text: string;
  };

export type EventMessage = BaseMessage &
  MessageCapabilities & {
    sender: Sender.System;
    messageType: MessageType.Event;
    event: {
      kind: 'session_end' | 'rating_prompt' | 'system_notice';
      description: string;
    };
  };

export type ChatMessage =
  | UserTextMessage
  | AIMessage
  | HumanMessage
  | EventMessage;

export const isUserMessage = (
  message: ChatMessage,
): message is UserTextMessage => message.sender === Sender.User;

export const isAIMessage = (message: ChatMessage): message is AIMessage =>
  message.sender === Sender.AiAstrologer;

export const isSystemMessage = (
  message: ChatMessage,
): message is EventMessage => message.sender === Sender.System;
