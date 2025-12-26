import React from 'react';
import {StyleSheet, Text as RNText, type TextProps} from 'react-native';

type TextVariant = 'title' | 'body' | 'caption';

type Props = TextProps & {
  variant?: TextVariant;
};

export const Text = ({style, variant = 'body', ...props}: Props) => {
  return <RNText {...props} style={[styles.base, styles[variant], style]} />;
};

const styles = StyleSheet.create({
  base: {
    color: '#e2e8f0',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  body: {
    fontSize: 15,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    letterSpacing: 0.3,
    color: '#94a3b8',
  },
});
