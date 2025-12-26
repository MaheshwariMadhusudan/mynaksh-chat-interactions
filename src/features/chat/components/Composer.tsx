import React, {useCallback} from 'react';
import {StyleSheet, TextInput, View} from 'react-native';

import {Button} from '../../../ui/primitives/Button';
import {ReplyPreview} from './ReplyPreview';

type ComposerProps = {
  value: string;
  onChange: (text: string) => void;
  replyPreview?: string | null;
  onCancelReply: () => void;
  onSend: (text: string) => void;
};

export const Composer = ({
  value,
  onChange,
  replyPreview,
  onCancelReply,
  onSend,
}: ComposerProps) => {
  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed) {
      return;
    }
    onSend(trimmed);
  }, [onSend, value]);

  const isSendDisabled = value.trim().length === 0;

  return (
    <View style={styles.container}>
      {replyPreview ? (
        <ReplyPreview replyText={replyPreview} onCancel={onCancelReply} />
      ) : null}
      <View style={styles.row}>
        <TextInput
          placeholder="Type your response"
          placeholderTextColor="#64748b"
          value={value}
          onChangeText={onChange}
          style={styles.input}
          multiline
        />
        <Button
          label="Send"
          onPress={handleSend}
          disabled={isSendDisabled}
          style={styles.button}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#1f2937',
    backgroundColor: '#0b1020',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: '#1f2937',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#0f172a',
    color: '#e2e8f0',
  },
  button: {
    minWidth: 72,
  },
});
