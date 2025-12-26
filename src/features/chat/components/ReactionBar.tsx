import React, {useEffect, useMemo} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import type {ReactionType} from '../../../types/chat';
import type {ReactionBarLayout} from '../../../hooks/useReactions';
import {Text} from '../../../ui/primitives/Text';
import {
  AnimatedView,
  useOpacityStyle,
  useScaleStyle,
  useSharedScalar,
  setSharedSpring,
  setSharedTiming,
} from '../../../wrappers/reanimated/animations';

const reactions: ReactionType[] = ['like', 'laugh', 'confused', 'dislike'];
const reactionEmoji: Record<ReactionType, string> = {
  like: '👍',
  laugh: '😂',
  confused: '😕',
  dislike: '👎',
};

type ReactionBarProps = {
  visible?: boolean;
  layout?: ReactionBarLayout;
  onSelect?: (type: ReactionType) => void;
  onDismiss?: () => void;
  onReact?: (type: ReactionType) => void;
};

export const ReactionBar = ({
  visible = true,
  layout,
  onSelect,
  onDismiss,
  onReact,
}: ReactionBarProps) => {
  const opacity = useSharedScalar(visible ? 1 : 0);
  const scale = useSharedScalar(visible ? 1 : 0.94);

  useEffect(() => {
    setSharedTiming(opacity, visible ? 1 : 0);
    setSharedSpring(scale, visible ? 1 : 0.94);
  }, [opacity, scale, visible]);

  const handleSelect = useMemo(() => onSelect ?? onReact, [onSelect, onReact]);

  const floatingStyle = useMemo(() => {
    if (!layout) {
      return null;
    }
    const baseY = layout.pageY ?? layout.y;
    const barHeight = 48;
    const gap = 8;
    return {
      position: 'absolute' as const,
      left: Math.max(12, layout.pageX ?? layout.x),
      top: Math.max(12, baseY - barHeight - gap),
    };
  }, [layout]);

  const opacityStyle = useOpacityStyle(opacity);
  const scaleStyle = useScaleStyle(scale);

  if (!visible || !floatingStyle) {
    return null;
  }

  return (
    <View style={styles.overlay} pointerEvents="auto">
      {onDismiss ? (
        <Pressable style={styles.backdrop} onPress={onDismiss} />
      ) : null}
      <AnimatedView
        style={[styles.container, floatingStyle, opacityStyle, scaleStyle]}>
        {reactions.map(type => (
          <Pressable
            key={type}
            onPress={() => handleSelect?.(type)}
            style={({pressed}) => [styles.button, pressed && styles.pressed]}>
            <Text style={styles.emoji}>{reactionEmoji[type]}</Text>
          </Pressable>
        ))}
      </AnimatedView>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-start',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  button: {
    backgroundColor: '#0f172a',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pressed: {
    opacity: 0.7,
  },
  emoji: {
    fontSize: 18,
  },
});
