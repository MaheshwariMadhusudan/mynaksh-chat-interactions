import React, {useCallback, useMemo, useRef, useState} from 'react';
import {Alert, FlatList, Pressable, StyleSheet, View} from 'react-native';

import {useAIFeedback} from '../../hooks/useAIFeedback';
import {useChatMessages} from '../../hooks/useChatMessages';
import {useEndSession} from '../../hooks/useEndSession';
import {useReactions} from '../../hooks/useReactions';
import {useReply} from '../../hooks/useReply';
import {Button} from '../../ui/primitives/Button';
import {Text} from '../../ui/primitives/Text';
import {Screen} from '../../ui/layout/Screen';
import {
  MessageType,
  Sender,
  type ChatMessage,
  type MessageId,
} from '../../types/chat';
import {RatingOverlay} from '../rating/RatingOverlay';
import {Composer} from './components/Composer';
import {MessageBubble} from './components/MessageBubble';
import {ReactionBar} from './components/ReactionBar';

const CURRENT_USER_ID = 'user-1';

export const ChatScreen = () => {
  const {messages, addMessage, updateMessageById, setReaction} =
    useChatMessages();
  const {replyTarget, startReply, cancelReply, consumeReply} = useReply();
  const {reactionBar, openReactionBar, closeReactionBar, selectReaction} =
    useReactions();
  const {likeMessage, dislikeMessage, setDislikeReason, clearFeedback} =
    useAIFeedback();
  const {
    isRatingVisible,
    rating,
    openRating,
    closeRating,
    setRating,
    submitRating,
  } = useEndSession({
    // Hook owns state; UI confirms before finalizing reset.
    onConfirm: (value, finalize) => {
      Alert.alert('Rating captured', 'Thanks for sharing your feedback.', [
        {text: 'OK', onPress: finalize},
      ]);
    },
  });

  type MessageViewRef = React.ElementRef<typeof View>;
  const messageRefs = useRef<Record<MessageId, MessageViewRef | null>>({});
  const overlayRef = useRef<MessageViewRef | null>(null);
  const [composerText, setComposerText] = useState('');

  const replyLookup = useMemo(() => {
    return messages.reduce<Record<string, string>>((acc, message) => {
      if (message.messageType !== MessageType.Event) {
        acc[message.id] = message.text;
      }
      return acc;
    }, {});
  }, [messages]);

  const composerReplyPreview = useMemo(() => {
    if (!replyTarget) {
      return null;
    }
    return replyLookup[replyTarget.messageId] ?? null;
  }, [replyLookup, replyTarget]);

  const handleReply = useCallback(
    (messageId: string) => startReply({messageId}),
    [startReply],
  );

  const handleSend = useCallback(
    (text: string) => {
      const target = consumeReply();
      const message: ChatMessage = target
        ? {
            id: `m-${Date.now()}`,
            sender: Sender.User,
            messageType: MessageType.Text,
            text,
            createdAt: Date.now(),
            replyTo: target.messageId,
          }
        : {
            id: `m-${Date.now()}`,
            sender: Sender.User,
            messageType: MessageType.Text,
            text,
            createdAt: Date.now(),
          };
      addMessage(message);
      setComposerText('');
      // Rating modal opens only when ending the chat.
    },
    [addMessage, consumeReply],
  );

  const handleComposerChange = useCallback((text: string) => {
    setComposerText(text);
  }, []);

  const setMessageRef = useCallback(
    (messageId: MessageId) => (node: MessageViewRef | null) => {
      messageRefs.current[messageId] = node;
    },
    [],
  );

  const handleOpenReactions = useCallback(
    (messageId: MessageId) => {
      const node = messageRefs.current[messageId];
      if (
        !node ||
        !overlayRef.current ||
        typeof node.measureInWindow !== 'function' ||
        typeof overlayRef.current.measureInWindow !== 'function'
      ) {
        return;
      }
      overlayRef.current.measureInWindow((overlayX, overlayY) => {
        node.measureInWindow((pageX, pageY, width, height) => {
          const relativeX = pageX - overlayX;
          const relativeY = pageY - overlayY;
          openReactionBar(messageId, {
            x: relativeX,
            y: relativeY,
            width,
            height,
            pageX: relativeX,
            pageY: relativeY,
          });
        });
      });
    },
    [openReactionBar],
  );

  const handleSelectReaction = useCallback(
    (type: Parameters<typeof selectReaction>[0]) => {
      const selection = selectReaction(type);
      if (!selection) {
        return;
      }
      setReaction(selection.messageId, {
        type: selection.type,
        byUserId: CURRENT_USER_ID,
      });
    },
    [selectReaction, setReaction],
  );

  const handleLike = useCallback(
    (messageId: MessageId) => {
      updateMessageById(messageId, message => {
        if (message.messageType !== MessageType.AI) {
          return message;
        }
        if (message.aiFeedback?.sentiment === 'like') {
          clearFeedback(messageId);
          const nextMessage = {...message};
          delete nextMessage.aiFeedback;
          return nextMessage as ChatMessage;
        }
        likeMessage(messageId);
        return {
          ...message,
          aiFeedback: {sentiment: 'like', reason: ''},
        };
      });
    },
    [clearFeedback, likeMessage, updateMessageById],
  );

  const handleDislike = useCallback(
    (messageId: MessageId) => {
      updateMessageById(messageId, message => {
        if (message.messageType !== MessageType.AI) {
          return message;
        }
        if (message.aiFeedback?.sentiment === 'dislike') {
          clearFeedback(messageId);
          const nextMessage = {...message};
          delete nextMessage.aiFeedback;
          return nextMessage as ChatMessage;
        }
        dislikeMessage(messageId);
        setDislikeReason(messageId, '');
        return {
          ...message,
          aiFeedback: {sentiment: 'dislike', reason: ''},
        };
      });
    },
    [clearFeedback, dislikeMessage, setDislikeReason, updateMessageById],
  );

  const handleSelectDislikeReason = useCallback(
    (messageId: MessageId, reason: string) => {
      setDislikeReason(messageId, reason);
      updateMessageById(messageId, message => {
        if (message.messageType !== MessageType.AI) {
          return message;
        }
        return {
          ...message,
          aiFeedback: {sentiment: 'dislike', reason},
        };
      });
    },
    [setDislikeReason, updateMessageById],
  );

  const renderItem = useCallback(
    ({item}: {item: ChatMessage}) => (
      <View
        ref={setMessageRef(item.id)}
        collapsable={false}
        style={styles.itemContainer}>
        <Pressable onLongPress={() => handleOpenReactions(item.id)}>
          <MessageBubble
            message={item}
            replyPreview={item.replyTo ? replyLookup[item.replyTo] : null}
            onReply={handleReply}
            onLike={handleLike}
            onDislike={handleDislike}
            onSelectDislikeReason={handleSelectDislikeReason}
          />
        </Pressable>
      </View>
    ),
    [
      handleDislike,
      handleLike,
      handleOpenReactions,
      handleReply,
      handleSelectDislikeReason,
      replyLookup,
      setMessageRef,
    ],
  );

  const keyExtractor = useCallback((item: ChatMessage) => item.id, []);

  return (
    <Screen>
      <View ref={overlayRef} collapsable={false} style={styles.content}>
        <View style={styles.header}>
          <Text variant="title">Session Feedback</Text>
          <Button label="End Chat" variant="ghost" onPress={openRating} />
        </View>
        <FlatList
          data={messages}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          inverted
          removeClippedSubviews
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          windowSize={7}
        />
        <Composer
          value={composerText}
          onChange={handleComposerChange}
          replyPreview={composerReplyPreview}
          onCancelReply={cancelReply}
          onSend={handleSend}
        />
        <ReactionBar
          visible={Boolean(reactionBar)}
          layout={reactionBar?.layout}
          onSelect={handleSelectReaction}
          onDismiss={closeReactionBar}
        />
        <RatingOverlay
          visible={isRatingVisible}
          rating={rating}
          onSelectRating={setRating}
          onSubmit={submitRating}
          onDismiss={closeRating}
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
  },
  list: {
    paddingVertical: 16,
    paddingBottom: 72,
  },
  itemContainer: {
    paddingVertical: 4,
  },
});
