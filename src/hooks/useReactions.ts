import {useCallback, useMemo, useState} from 'react';

import type {MessageId, ReactionType} from '../types/chat';

export type ReactionBarLayout = {
  x: number;
  y: number;
  width: number;
  height: number;
  pageX: number;
  pageY: number;
};

export type ReactionBarState = {
  messageId: MessageId;
  layout: ReactionBarLayout;
};

export type ReactionSelection = {
  messageId: MessageId;
  type: ReactionType;
};

export const useReactions = () => {
  const [reactionBar, setReactionBar] = useState<ReactionBarState | null>(null);
  const [selectedReaction, setSelectedReaction] =
    useState<ReactionSelection | null>(null);

  const openReactionBar = useCallback(
    (messageId: MessageId, layout: ReactionBarLayout) => {
      setReactionBar({messageId, layout});
    },
    [],
  );

  const closeReactionBar = useCallback(() => {
    setReactionBar(null);
  }, []);

  const selectReaction = useCallback(
    (type: ReactionType) => {
      if (!reactionBar) {
        return null;
      }
      const selection = {messageId: reactionBar.messageId, type};
      setSelectedReaction(selection);
      setReactionBar(null);
      return selection;
    },
    [reactionBar],
  );

  const api = useMemo(
    () => ({
      reactionBar,
      selectedReaction,
      openReactionBar,
      closeReactionBar,
      selectReaction,
    }),
    [
      reactionBar,
      selectedReaction,
      openReactionBar,
      closeReactionBar,
      selectReaction,
    ],
  );

  return api;
};
