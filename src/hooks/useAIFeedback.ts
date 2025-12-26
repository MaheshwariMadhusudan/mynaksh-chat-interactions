import {useCallback, useMemo, useState} from 'react';

import type {AIFeedback, MessageId} from '../types/chat';

type FeedbackByMessage = Record<MessageId, AIFeedback>;

export const useAIFeedback = () => {
  const [feedbackByMessage, setFeedbackByMessage] = useState<FeedbackByMessage>(
    {},
  );

  const likeMessage = useCallback((messageId: MessageId) => {
    setFeedbackByMessage(prev => ({
      ...prev,
      [messageId]: {
        sentiment: 'like',
        reason: '',
      },
    }));
  }, []);

  const dislikeMessage = useCallback((messageId: MessageId) => {
    setFeedbackByMessage(prev => ({
      ...prev,
      [messageId]: {
        sentiment: 'dislike',
        reason: '',
      },
    }));
  }, []);

  const setDislikeReason = useCallback(
    (messageId: MessageId, reason: string) => {
      setFeedbackByMessage(prev => ({
        ...prev,
        [messageId]: {
          sentiment: 'dislike',
          reason,
        },
      }));
    },
    [],
  );

  const clearFeedback = useCallback((messageId: MessageId) => {
    setFeedbackByMessage(prev => {
      if (!prev[messageId]) {
        return prev;
      }
      const next = {...prev};
      delete next[messageId];
      return next;
    });
  }, []);

  const api = useMemo(
    () => ({
      feedbackByMessage,
      likeMessage,
      dislikeMessage,
      setDislikeReason,
      clearFeedback,
    }),
    [
      feedbackByMessage,
      likeMessage,
      dislikeMessage,
      setDislikeReason,
      clearFeedback,
    ],
  );

  return api;
};
