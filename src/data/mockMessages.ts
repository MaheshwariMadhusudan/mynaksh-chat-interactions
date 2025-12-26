import {MessageType, Sender, type ChatMessage} from '../types/chat';

const now = Date.now();

export const mockMessages = [
  {
    id: 'm1',
    sender: Sender.AiAstrologer,
    messageType: MessageType.AI,
    text: "Hi! I'm here to capture your feedback on today's session.",
    createdAt: now - 1000 * 60 * 10,
  },
  {
    id: 'm2',
    sender: Sender.User,
    messageType: MessageType.Text,
    text: 'Sure. The recommendations were helpful, but I want faster follow-ups.',
    createdAt: now - 1000 * 60 * 8,
    reactions: [{type: 'like', byUserId: 'user-1'}],
  },
  {
    id: 'm3',
    sender: Sender.AiAstrologer,
    messageType: MessageType.AI,
    text: 'Noted. Would you like a summary sent to your email?',
    createdAt: now - 1000 * 60 * 6,
    replyTo: 'm2',
    aiFeedback: {
      sentiment: 'like',
      reason: 'Clear request for next steps and delivery channel.',
    },
  },
  {
    id: 'm4',
    sender: Sender.System,
    messageType: MessageType.Event,
    createdAt: now - 1000 * 60 * 2,
    event: {
      kind: 'rating_prompt',
      description: 'Prompted the user to rate the session.',
    },
  },
] satisfies ChatMessage[];
