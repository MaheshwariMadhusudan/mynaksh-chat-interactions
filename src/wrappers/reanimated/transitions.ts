import {Layout} from 'react-native-reanimated';

import {springConfigs} from './animations';

// Shared layout transitions keep list updates smooth and predictable.
export const layoutTransition = Layout.springify()
  .damping(springConfigs.gentle.damping)
  .stiffness(springConfigs.gentle.stiffness);
