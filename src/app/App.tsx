import React from 'react';
import {StyleSheet} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

import {ChatScreen} from '../features/chat/ChatScreen';

export const App = () => {
  return (
    <GestureHandlerRootView style={styles.root}>
      <ChatScreen />
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default App;
