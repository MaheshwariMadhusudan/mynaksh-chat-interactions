import React, {useEffect} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {Text} from '../../ui/primitives/Text';
import {
  AnimatedView,
  setSharedSpring,
  setSharedTiming,
  useOpacityStyle,
  useScaleStyle,
  useSharedScalar,
} from '../../wrappers/reanimated/animations';
import {layoutTransition} from '../../wrappers/reanimated/transitions';

const ratings = [1, 2, 3, 4, 5] as const;

type RatingOverlayProps = {
  visible: boolean;
  rating: (typeof ratings)[number] | null;
  onSelectRating: (rating: (typeof ratings)[number]) => void;
  onSubmit: () => void;
  onDismiss: () => void;
};

const stars = ratings.map(value => ({value, label: '★'}));

export const RatingOverlay = ({
  visible,
  rating,
  onSelectRating,
  onSubmit,
  onDismiss,
}: RatingOverlayProps) => {
  const opacity = useSharedScalar(visible ? 1 : 0);
  const scale = useSharedScalar(visible ? 1 : 0.96);
  const opacityStyle = useOpacityStyle(opacity);
  const scaleStyle = useScaleStyle(scale);

  useEffect(() => {
    // Layout animations keep transitions subtle and avoid abrupt overlay snaps.
    setSharedTiming(opacity, visible ? 1 : 0);
    setSharedSpring(scale, visible ? 1 : 0.96);
  }, [opacity, scale, visible]);

  return (
    <AnimatedView
      layout={layoutTransition}
      style={[styles.backdrop, opacityStyle]}
      pointerEvents={visible ? 'auto' : 'none'}>
      <AnimatedView style={[styles.scrim, opacityStyle]} />
      <Pressable style={styles.dismissArea} onPress={onDismiss} />
      <AnimatedView style={[styles.card, scaleStyle]}>
        <Text variant="title" style={styles.title}>
          Thank you for your session
        </Text>
        <Text variant="caption" style={styles.caption}>
          Your feedback helps us improve the experience.
        </Text>
        <View style={styles.starRow}>
          {stars.map(star => {
            const isActive = rating ? star.value <= rating : false;
            return (
              <Pressable
                key={star.value}
                onPress={() => onSelectRating(star.value)}
                style={styles.starButton}>
                <Text style={[styles.star, isActive && styles.starActive]}>
                  {star.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          style={[styles.submit, !rating && styles.submitDisabled]}
          onPress={onSubmit}
          disabled={!rating}>
          <Text style={styles.submitLabel}>Submit</Text>
        </Pressable>
      </AnimatedView>
    </AnimatedView>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 14, 30, 0.72)',
  },
  dismissArea: {
    ...StyleSheet.absoluteFillObject,
  },
  card: {
    width: '84%',
    backgroundColor: '#0f172a',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  title: {
    textAlign: 'center',
  },
  caption: {
    marginTop: 8,
    textAlign: 'center',
    color: '#94a3b8',
  },
  starRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 20,
  },
  starButton: {
    padding: 6,
  },
  star: {
    fontSize: 24,
    color: '#475569',
  },
  starActive: {
    color: '#eab308',
  },
  submit: {
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#4338ca',
    borderWidth: 1,
    borderColor: '#6366f1',
  },
  submitDisabled: {
    opacity: 0.5,
  },
  submitLabel: {
    color: '#e2e8f0',
    fontWeight: '600',
  },
});
