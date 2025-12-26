import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  type SharedValue,
  default as Animated,
} from 'react-native-reanimated';

export const AnimatedView = Animated.View;
export const useSharedScalar = (initialValue: number) =>
  useSharedValue(initialValue);

export const springConfigs = {
  gentle: {damping: 18, stiffness: 120, mass: 0.9},
  snappy: {damping: 14, stiffness: 180, mass: 0.7},
} as const;

export const timingConfigs = {
  fast: {duration: 160},
  medium: {duration: 220},
  slow: {duration: 320},
} as const;

// Animated style helpers keep UI code lean and consistent.
export const useOpacityStyle = (opacity: SharedValue<number>) =>
  useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

export const useTranslateXStyle = (translateX: SharedValue<number>) =>
  useAnimatedStyle(() => ({
    transform: [{translateX: translateX.value}],
  }));

export const useScaleStyle = (scale: SharedValue<number>) =>
  useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

export const useHeightStyle = (height: SharedValue<number>) =>
  useAnimatedStyle(() => ({
    maxHeight: height.value,
  }));

export const setSharedTiming = (
  shared: SharedValue<number>,
  toValue: number,
  config = timingConfigs.medium,
) => {
  shared.value = withTiming(toValue, config);
};

export const setSharedSpring = (
  shared: SharedValue<number>,
  toValue: number,
  config = springConfigs.gentle,
) => {
  shared.value = withSpring(toValue, config);
};
