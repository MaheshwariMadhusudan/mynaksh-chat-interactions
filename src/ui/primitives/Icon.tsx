import React from 'react';
import {StyleSheet, View} from 'react-native';

import {Text} from './Text';

type IconProps = {
  symbol: string;
  size?: number;
};

export const Icon = ({symbol, size = 18}: IconProps) => {
  return (
    <View style={styles.container}>
      <Text style={[styles.text, {fontSize: size}]}>{symbol}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#e2e8f0',
  },
});
