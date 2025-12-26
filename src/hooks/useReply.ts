import {useCallback, useMemo, useState} from 'react';

import type {MessageId} from '../types/chat';

export type ReplyTarget = {
  messageId: MessageId;
};

export const useReply = () => {
  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);

  const startReply = useCallback((target: ReplyTarget) => {
    setReplyTarget(target);
  }, []);

  const cancelReply = useCallback(() => {
    setReplyTarget(null);
  }, []);

  const consumeReply = useCallback(() => {
    if (!replyTarget) {
      return null;
    }
    setReplyTarget(null);
    return replyTarget;
  }, [replyTarget]);

  const api = useMemo(
    () => ({
      replyTarget,
      startReply,
      cancelReply,
      consumeReply,
    }),
    [replyTarget, startReply, cancelReply, consumeReply],
  );

  return api;
};
