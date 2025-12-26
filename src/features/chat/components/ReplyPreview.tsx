import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {Text} from '../../../ui/primitives/Text';

type ReplyPreviewProps = {
  replyText: string;
  onCancel: () => void;
};

export const ReplyPreview = ({replyText, onCancel}: ReplyPreviewProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.accent} />
      <View style={styles.content}>
        <Text variant="caption" style={styles.label}>
          Replying to
        </Text>
        <Text numberOfLines={1}>{replyText}</Text>
      </View>
      <Pressable onPress={onCancel} hitSlop={8}>
        <Text style={styles.clear} variant="caption">
          Cancel
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  accent: {
    width: 3,
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 999,
    marginRight: 8,
  },
  content: {
    flex: 1,
  },
  label: {
    textTransform: 'uppercase',
    opacity: 0.7,
    marginBottom: 2,
  },
  clear: {
    color: '#cbd5f5',
    fontWeight: '600',
  },
});
