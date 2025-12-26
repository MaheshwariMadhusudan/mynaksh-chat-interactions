import {Gesture} from 'react-native-gesture-handler';
import {runOnJS} from 'react-native-reanimated';

type LongPressOptions = {
  onLongPress: () => void;
  minDurationMs?: number;
};

export const longPressGesture = ({
  onLongPress,
  minDurationMs = 250,
}: LongPressOptions) => {
  return Gesture.LongPress()
    .minDuration(minDurationMs)
    .onStart(() => {
      runOnJS(onLongPress)();
    });
};
