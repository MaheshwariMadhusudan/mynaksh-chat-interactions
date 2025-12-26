import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import {runOnJS, type SharedValue, withSpring} from 'react-native-reanimated';

type SwipeToReplyOptions = {
  translateX: SharedValue<number>;
  onReply: () => void;
  threshold?: number;
  maxSwipe?: number;
};

// Keeping gesture logic in one place makes message interactions reusable.
export const swipeToReplyGesture = ({
  translateX,
  onReply,
  threshold = 64,
  maxSwipe = 90,
}: SwipeToReplyOptions) => {
  return Gesture.Pan()
    .activeOffsetX(10)
    .onUpdate(event => {
      const next = Math.max(0, Math.min(maxSwipe, event.translationX));
      translateX.value = next;
    })
    .onEnd(() => {
      if (translateX.value >= threshold) {
        runOnJS(onReply)();
      }
      translateX.value = withSpring(0);
    });
};

export {GestureDetector};
