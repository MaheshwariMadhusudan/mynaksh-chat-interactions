import React from 'react';
import {SafeAreaView, StyleSheet, View, type ViewStyle} from 'react-native';

import {Text} from '../primitives/Text';

type ScreenProps = {
  title?: string;
  children: React.ReactNode;
  style?: ViewStyle;
};

export const Screen = ({title, children, style}: ScreenProps) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, style]}>
        {title ? <Text variant="title">{title}</Text> : null}
        {children}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0b1020',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: '#111827',
  },
});
