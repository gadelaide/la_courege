import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
  StyleSheet,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import io from 'socket.io-client';
import { API_BASE_URL } from '../../config';
import { useTheme } from '../../context/ThemeContext';
import { useUserId } from '../../utils/hooks';
import { getMessagesStyles } from '../../style/messages.style';
import { TopSpacer } from '../../components/GenericComponents';
import BackToHomeButton from '../../components/BackToHomeButton';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import * as Clipboard from 'expo-clipboard';
import MessageActionModal from '../../components/MessageActionModal';
import { useAlert } from '../../context/AlertProvider';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MESSAGES_PER_PAGE = 30;

export default function MessagesScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => getMessagesStyles(theme), [theme]);
  const userId = useUserId();
  const { showAlert } = useAlert();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const insets = useSafeAreaInsets();

  const socketRef = useRef(null);
  const flatListRef = useRef(null);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', e => {
      setKeyboardHeight(e.endCoordinates.height);
    });

    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Initial fetch
  const fetchMessages = useCallback(async (isInitial = true) => {
    if (!isInitial && (!hasMore || loadingMore)) return;

    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    try {
      const offset = isInitial ? 0 : messages.length;
      const response = await fetch(`${API_BASE_URL}/messages?limit=${MESSAGES_PER_PAGE}&offset=${offset}`);
      const data = await response.json();

      if (data.success) {
        if (isInitial) {
          setMessages(data.data);
        } else {
          setMessages(prev => [...prev, ...data.data]);
        }
        setHasMore(data.data.length === MESSAGES_PER_PAGE);
      } else {
        setError(data.message || 'Erreur lors du chargement des messages.');
      }
    } catch (e) {
      console.error('Error fetching messages:', e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [messages.length, hasMore, loadingMore]);

  // Socket setup
  useEffect(() => {
    fetchMessages(true);

    socketRef.current = io(API_BASE_URL);

    socketRef.current.on('receive_message', (newMessage) => {
      setMessages(prev => [newMessage, ...prev]);
    });

    socketRef.current.on('error_message', (data) => {
      // erreur vers la console
      console.error(data.message);
    });

    socketRef.current.on('message_deleted', (deletedMessageId) => {
      setMessages(prev => prev.filter(msg => msg.id !== deletedMessageId));
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const handleSendMessage = () => {
    if (!inputText.trim() || !userId) return;

    const messageData = {
      author_id: parseInt(userId),
      content: inputText.trim(),
      reply_to_id: replyTo?.id || null,
    };

    socketRef.current.emit('send_message', messageData);
    setInputText('');
    setReplyTo(null);
    scrollToBottom();
  };

  const handleLongPress = (message) => {
    setSelectedMessage(message);
    setModalVisible(true);
  };

  const handleReply = () => {
    if (!selectedMessage) return;
    setReplyTo(selectedMessage);
    setModalVisible(false);
  };

  const handleCopy = async () => {
    if (!selectedMessage) return;
    await Clipboard.setStringAsync(selectedMessage.content);
    setModalVisible(false);
  };

  const handleDelete = () => {
    if (!selectedMessage) return;
    setModalVisible(false);

    if (showAlert) {
      showAlert({
        title: 'Supprimer le message',
        message: 'Voulez-vous vraiment supprimer ce message ?',
        buttons: [
          { text: 'Annuler', onPress: () => { }, variant: 'cancel' },
          {
            text: 'Supprimer',
            variant: 'destructive',
            onPress: () => {
              if (socketRef.current) {
                socketRef.current.emit('delete_message', {
                  messageId: selectedMessage.id,
                  userId: parseInt(userId)
                });
              }
            }
          }
        ]
      });
    }
  };

  const handleScroll = (event) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    // Show button if scrolled up more than 200px
    if (offsetY > 200) {
      setShowScrollBottom(true);
    } else {
      setShowScrollBottom(false);
    }
  };

  const scrollToBottom = () => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    setShowScrollBottom(false);
  };

  const renderMessage = ({ item }) => {
    const isMine = item.author_id === parseInt(userId);
    const date = new Date(item.created_at);
    const formattedTime = format(date, 'HH:mm', { locale: fr });

    return (
      <TouchableOpacity
        style={[
          styles.messageWrapper,
          isMine ? styles.myMessageWrapper : styles.otherMessageWrapper
        ]}
        onLongPress={() => handleLongPress(item)}
        activeOpacity={0.8}
      >
        {!isMine && (
          <Text style={[styles.authorName, { color: item.user_color || theme.primary }]}>
            {`${item.first_name} ${item.last_name}`}
          </Text>
        )}
        <View style={[
          styles.messageBubble,
          isMine ? styles.myMessageBubble : styles.otherMessageBubble
        ]}>
          {item.reply_to && (
            <View style={styles.replyContainer}>
              <Text style={styles.replyAuthor}>
                {item.reply_to.first_name} {item.reply_to.last_name}
              </Text>
              <Text numberOfLines={1} style={[styles.replyText, isMine && styles.myReplyText]}>
                {item.reply_to.content}
              </Text>
            </View>
          )}
          <Text style={[
            styles.messageText,
            isMine ? styles.myMessageText : styles.otherMessageText
          ]}>
            {item.content}
          </Text>
          <Text style={[
            styles.timestamp,
            isMine ? styles.myTimestamp : styles.otherTimestamp
          ]}>
            {formattedTime}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (error && messages.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity onPress={() => fetchMessages(true)} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TopSpacer />
      <View style={styles.header}>
        <BackToHomeButton />
        <Text style={styles.title}>Conversation</Text>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id.toString()}
        inverted // Le plus récent en bas
        contentContainerStyle={styles.listContentContainer}
        onEndReached={() => fetchMessages(false)}
        onEndReachedThreshold={0.5}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        ListFooterComponent={loadingMore ? <ActivityIndicator size="small" color={theme.primary} style={{ margin: 10 }} /> : null}
      />

      {showScrollBottom && (
        <TouchableOpacity
          style={styles.scrollToBottomButton}
          onPress={scrollToBottom}
          activeOpacity={0.8}
        >
          <FontAwesome name="angle-down" size={24} color="#fff" />
        </TouchableOpacity>
      )}

      <View style={[styles.inputArea, { paddingBottom: keyboardHeight + insets.bottom }]}>
        {replyTo && (
          <View style={styles.replyInputContainer}>
            <View style={{ flex: 1 }}>
              <Text style={styles.replyAuthor}>
                Réponse à {replyTo.first_name}
              </Text>
              <Text numberOfLines={1} style={styles.replyText}>
                {replyTo.content}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setReplyTo(null)} style={{ padding: 5 }}>
              <FontAwesome name="times" size={16} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Écrire un message..."
            placeholderTextColor={theme.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={handleSendMessage}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <MessageActionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        message={selectedMessage}
        onReply={handleReply}
        onCopy={handleCopy}
        onDelete={handleDelete}
        isMine={selectedMessage?.author_id === parseInt(userId)}
      />
    </View >
  );
}



