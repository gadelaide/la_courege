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

const MESSAGES_PER_PAGE = 30;

export default function MessagesScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => getMessagesStyles(theme), [theme]);
  const userId = useUserId();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');
  const socketRef = useRef(null);
  const flatListRef = useRef(null);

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
      alert(data.message);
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
    };

    socketRef.current.emit('send_message', messageData);
    setInputText('');
  };

  const renderMessage = ({ item }) => {
    const isMine = item.author_id === parseInt(userId);
    const date = new Date(item.created_at);
    const formattedTime = format(date, 'HH:mm', { locale: fr });

    return (
      <View style={[
        styles.messageWrapper,
        isMine ? styles.myMessageWrapper : styles.otherMessageWrapper
      ]}>
        {!isMine && (
          <Text style={[styles.authorName, { color: item.user_color || theme.primary }]}>
            {`${item.first_name} ${item.last_name}`}
          </Text>
        )}
        <View style={[
          styles.messageBubble,
          isMine ? styles.myMessageBubble : styles.otherMessageBubble
        ]}>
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
      </View>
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
        <Text style={styles.title}>Conversation de groupe</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id.toString()}
          inverted // Le plus récent en bas
          contentContainerStyle={styles.listContentContainer}
          onEndReached={() => fetchMessages(false)}
          onEndReachedThreshold={0.5}
          ListFooterComponent={loadingMore ? <ActivityIndicator size="small" color={theme.primary} style={{ margin: 10 }} /> : null}
        />

        <View style={styles.inputArea}>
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
            <FontAwesome name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
