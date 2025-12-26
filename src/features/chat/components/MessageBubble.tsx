import React, {memo, useCallback, useMemo, useRef} from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import {
  MessageType,
  Sender,
  type ChatMessage,
  type Reaction,
  type ReactionType,
} from '../../../types/chat';
import {Button} from '../../../ui/primitives/Button';
import {Text} from '../../../ui/primitives/Text';
import {
  AnimatedView,
  useHeightStyle,
  setSharedSpring,
  setSharedTiming,
  useOpacityStyle,
  useScaleStyle,
  useSharedScalar,
  useTranslateXStyle,
} from '../../../wrappers/reanimated/animations';
import {
  GestureDetector,
  swipeToReplyGesture,
} from '../../../wrappers/gesture/swipeToReply';

const senderStyles = {
  [Sender.AiAstrologer]: {
    backgroundColor: '#1f2937',
    alignSelf: 'flex-start',
    borderColor: '#374151',
  },
  [Sender.HumanAstrologer]: {
    backgroundColor: '#2a1f3d',
    alignSelf: 'flex-start',
    borderColor: '#3b2f4f',
  },
  [Sender.User]: {
    backgroundColor: '#4338ca',
    alignSelf: 'flex-end',
    borderColor: '#6366f1',
  },
  [Sender.System]: {
    backgroundColor: '#111827',
    alignSelf: 'center',
    borderColor: '#1f2937',
  },
} as const;

const reactionEmoji: Record<ReactionType, string> = {
  like: '👍',
  laugh: '😂',
  confused: '😕',
  dislike: '👎',
};

type MessageBubbleProps = {
  message: ChatMessage;
  replyPreview?: string | null;
  onReply: (messageId: string) => void;
  onLike: (messageId: string) => void;
  onDislike: (messageId: string) => void;
  onSelectDislikeReason: (messageId: string, reason: string) => void;
};

const MessageBubbleComponent = ({
  message,
  replyPreview,
  onReply,
  onLike,
  onDislike,
  onSelectDislikeReason,
}: MessageBubbleProps) => {
  const messageText =
    message.messageType === MessageType.Event
      ? message.event.description
      : message.text;
  const showFeedback = message.messageType === MessageType.AI;
  const showDislikeReasons =
    showFeedback && message.aiFeedback?.sentiment === 'dislike';
  const selectedReason = message.aiFeedback?.reason ?? '';

  const translateX = useSharedScalar(0);
  const swipeStyle = useTranslateXStyle(translateX);
  const swipeGesture = useMemo(
    () => swipeToReplyGesture({translateX, onReply: () => onReply(message.id)}),
    [translateX, onReply, message.id],
  );

  const reactionRow = useMemo(() => {
    if (!message.reactions?.length) {
      return null;
    }
    const counts = message.reactions.reduce<Record<ReactionType, number>>(
      (acc, reaction) => {
        acc[reaction.type] = (acc[reaction.type] ?? 0) + 1;
        return acc;
      },
      {like: 0, laugh: 0, confused: 0, dislike: 0},
    );

    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([type, count]) => ({
        type: type as ReactionType,
        label: `${reactionEmoji[type as ReactionType]} ${count}`,
      }));
  }, [message.reactions]);

  const chipScale = useSharedScalar(showDislikeReasons ? 1 : 0.92);
  const chipOpacity = useSharedScalar(showDislikeReasons ? 1 : 0);
  const chipHeight = useSharedScalar(0);
  const measuredHeightRef = useRef(0);
  const hasMeasuredRef = useRef(false);
  const chipScaleStyle = useScaleStyle(chipScale);
  const chipOpacityStyle = useOpacityStyle(chipOpacity);
  const chipHeightStyle = useHeightStyle(chipHeight);

  React.useEffect(() => {
    setSharedSpring(chipScale, showDislikeReasons ? 1 : 0.92);
    setSharedTiming(chipOpacity, showDislikeReasons ? 1 : 0);
    if (hasMeasuredRef.current) {
      setSharedTiming(
        chipHeight,
        showDislikeReasons ? measuredHeightRef.current : 0,
      );
    }
  }, [chipHeight, chipOpacity, chipScale, showDislikeReasons]);

  const handleChipLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const nextHeight = event.nativeEvent.layout.height;
      if (!nextHeight || hasMeasuredRef.current) {
        return;
      }
      measuredHeightRef.current = nextHeight;
      hasMeasuredRef.current = true;
      setSharedTiming(chipHeight, showDislikeReasons ? nextHeight : 0);
    },
    [chipHeight, showDislikeReasons],
  );

  return (
    <View style={styles.wrapper}>
      <GestureDetector gesture={swipeGesture}>
        <AnimatedView
          style={[styles.bubble, senderStyles[message.sender], swipeStyle]}>
          {replyPreview ? (
            <Text
              style={styles.replyPreview}
              variant="caption"
              numberOfLines={1}>
              Replying to: {replyPreview}
            </Text>
          ) : null}
          <Text style={styles.text}>{messageText}</Text>
          {reactionRow ? (
            <View style={styles.reactions}>
              {reactionRow.map(item => (
                <Text
                  key={item.type}
                  style={styles.reactionPill}
                  variant="caption">
                  {item.label}
                </Text>
              ))}
            </View>
          ) : null}
          {showFeedback ? (
            <View style={styles.feedbackRow}>
              <Button
                label="Like"
                variant="ghost"
                onPress={() => onLike(message.id)}
              />
              <Button
                label="Dislike"
                variant="ghost"
                onPress={() => onDislike(message.id)}
              />
            </View>
          ) : null}
          {showFeedback ? (
            <AnimatedView
              style={[
                styles.dislikeChips,
                !showDislikeReasons && styles.dislikeHidden,
                chipOpacityStyle,
                chipScaleStyle,
                chipHeightStyle,
              ]}>
              {['Inaccurate', 'Too Vague', 'Too Long'].map(reason => (
                <Pressable
                  key={reason}
                  onPress={() => onSelectDislikeReason(message.id, reason)}
                  style={[
                    styles.chip,
                    selectedReason === reason && styles.chipSelected,
                  ]}>
                  <Text variant="caption" style={styles.chipLabel}>
                    {reason}
                  </Text>
                </Pressable>
              ))}
            </AnimatedView>
          ) : null}
          {!hasMeasuredRef.current ? (
            <View
              style={[styles.dislikeChips, styles.dislikeMeasure]}
              pointerEvents="none"
              onLayout={handleChipLayout}>
              {['Inaccurate', 'Too Vague', 'Too Long'].map(reason => (
                <View key={reason} style={styles.chip}>
                  <Text variant="caption" style={styles.chipLabel}>
                    {reason}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </AnimatedView>
      </GestureDetector>
    </View>
  );
};

const getComparableText = (message: ChatMessage) =>
  message.messageType === MessageType.Event
    ? message.event.description
    : message.text;

const areEqual = (prev: MessageBubbleProps, next: MessageBubbleProps) => {
  const sameMessage =
    prev.message.id === next.message.id &&
    prev.message.sender === next.message.sender &&
    prev.message.messageType === next.message.messageType &&
    prev.message.replyTo === next.message.replyTo &&
    prev.message.createdAt === next.message.createdAt &&
    prev.replyPreview === next.replyPreview &&
    getComparableText(prev.message) === getComparableText(next.message) &&
    sameReactions(prev.message.reactions, next.message.reactions) &&
    sameFeedback(prev.message.aiFeedback, next.message.aiFeedback);

  return (
    sameMessage &&
    prev.onReply === next.onReply &&
    prev.onLike === next.onLike &&
    prev.onDislike === next.onDislike &&
    prev.onSelectDislikeReason === next.onSelectDislikeReason
  );
};

const sameReactions = (left?: Reaction[], right?: Reaction[]) => {
  if (left === right) {
    return true;
  }
  if (!left || !right || left.length !== right.length) {
    return false;
  }
  return left.every(
    (reaction, index) =>
      reaction.type === right[index].type &&
      reaction.byUserId === right[index].byUserId,
  );
};

const sameFeedback = (
  left: ChatMessage['aiFeedback'],
  right: ChatMessage['aiFeedback'],
) => {
  if (left === right) {
    return true;
  }
  if (!left || !right) {
    return false;
  }
  return left.sentiment === right.sentiment && left.reason === right.reason;
};

export const MessageBubble = memo(MessageBubbleComponent, areEqual);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 18,
  },
  bubble: {
    maxWidth: '86%',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  text: {
    color: '#e2e8f0',
  },
  replyPreview: {
    marginBottom: 8,
    opacity: 0.7,
  },
  reactions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  reactionPill: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  feedbackRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  dislikeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    overflow: 'hidden',
  },
  dislikeHidden: {
    marginTop: 0,
    overflow: 'hidden',
  },
  dislikeMeasure: {
    position: 'absolute',
    opacity: 0,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: 'transparent',
  },
  chipSelected: {
    backgroundColor: '#1e293b',
    borderColor: '#6366f1',
  },
  chipLabel: {
    color: '#cbd5f5',
  },
});
