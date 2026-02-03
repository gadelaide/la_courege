import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../../config';
import { getFormStyles } from '../../style/forms.style';
import { useTheme } from '../../context/ThemeContext';
import { TopSpacer } from '../../components/GenericComponents';
import BackToHomeButton from '../../components/BackToHomeButton';

export default function AddAnnouncementScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getFormStyles(theme), [theme]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const loadUserId = async () => {
      const id = await AsyncStorage.getItem('userId');
      if (!id) {
        Alert.alert('Erreur', 'Vous devez être connecté pour ajouter une annonce.');
        router.replace('/login');
      } else {
        setUserId(id);
      }
    };
    loadUserId();
  }, []);

  const handleSaveAnnouncement = async () => {
    setError('');
    if (!title || !content) {
      setError('Veuillez remplir le titre et le contenu.');
      return;
    }
    if (!userId) {
      setError('ID utilisateur non trouvé. Veuillez vous reconnecter.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/announcements/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, posted_by: userId }),
      });

      const data = await response.json();

      if (data.success) {
        router.back();
      } else {
        setError(data.message || 'Erreur lors de l\'ajout de l\'annonce.');
      }
    } catch (e) {
      console.error('Erreur API Add Announcement:', e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

          <Text style={styles.label}>Titre</Text>
          <TextInput
            style={styles.input}
            placeholder="Titre de l'annonce"
            placeholderTextColor={theme.textTertiary}
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />

          <Text style={styles.label}>Contenu</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Écrivez votre message ici..."
            placeholderTextColor={theme.textTertiary}
            value={content}
            onChangeText={setContent}
            multiline
            numberOfLines={16}
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {/* Publier */}
          <TouchableOpacity
            style={[styles.btn, styles.submitBtn]}
            onPress={handleSaveAnnouncement}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Publier l'annonce</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

