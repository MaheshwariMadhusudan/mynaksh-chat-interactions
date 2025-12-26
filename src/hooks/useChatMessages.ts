import {useCallback, useMemo, useState} from 'react';

import {mockMessages} from '../data/mockMessages';
import type {ChatMessage, MessageId, Reaction} from '../types/chat';

type UpdateMessage = (message: ChatMessage) => ChatMessage;

type UseChatMessagesOptions = {
  initialMessages?: ChatMessage[];
};

export const useChatMessages = (options: UseChatMessagesOptions = {}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(
    () => options.initialMessages ?? mockMessages,
  );

  const addMessage = useCallback((message: ChatMessage) => {
    setMessages(prev => [message, ...prev]);
  }, []);

  const updateMessageById = useCallback(
    (id: MessageId, update: UpdateMessage) => {
      setMessages(prev =>
        prev.map(message => (message.id === id ? update(message) : message)),
      );
    },
    [],
  );

  const setReaction = useCallback((id: MessageId, reaction: Reaction) => {
    setMessages(prev =>
      prev.map(message => {
        if (message.id !== id) {
          return message;
        }
        const existing = message.reactions ?? [];
        const alreadySet = existing.some(
          item =>
            item.type === reaction.type && item.byUserId === reaction.byUserId,
        );
        const next = alreadySet
          ? existing.filter(
              item =>
                !(
                  item.type === reaction.type &&
                  item.byUserId === reaction.byUserId
                ),
            )
          : [...existing, reaction];

        return {
          ...message,
          reactions: next,
        };
      }),
    );
  }, []);

  const api = useMemo(
    () => ({
      messages,
      addMessage,
      updateMessageById,
      setReaction,
    }),
    [messages, addMessage, updateMessageById, setReaction],
  );

  return api;
};
