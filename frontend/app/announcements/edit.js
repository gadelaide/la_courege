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
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../../config';
import { getFormStyles } from '../../style/forms.style';
import { useTheme } from '../../context/ThemeContext';
import { TopSpacer } from '../../components/GenericComponents';
import BackToHomeButton from '../../components/BackToHomeButton';

export default function EditAnnouncementScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getFormStyles(theme), [theme]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(null);
  const [originalAuthorId, setOriginalAuthorId] = useState(null);

  useEffect(() => {
    const loadAnnouncementAndUser = async () => {
      const storedUserId = await AsyncStorage.getItem('userId');
      setUserId(storedUserId);

      if (!storedUserId) {
        Alert.alert('Erreur', 'Vous devez être connecté pour modifier une annonce.');
        router.replace('/login');
        return;
      }

      if (!id) {
        setError('ID d\'annonce manquant.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/announcements/${id}`);
        const data = await response.json();

        if (data.success && data.data) {
          setTitle(data.data.title);
          setContent(data.data.content);
          setOriginalAuthorId(data.data.posted_by.toString());

          if (storedUserId !== data.data.posted_by.toString()) {
            Alert.alert('Accès refusé', 'Vous n\'êtes pas l\'auteur de cette annonce.');
            router.back();
          }
        } else {
          setError(data.message || 'Annonce introuvable.');
        }
      } catch (e) {
        console.error('Erreur API Get One Announcement (Edit):', e);
        setError('Impossible de se connecter au serveur.');
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      loadAnnouncementAndUser();
    }
  }, [id]);

  const handleUpdateAnnouncement = async () => {
    setError('');
    if (!title || !content) {
      setError('Veuillez remplir le titre et le contenu.');
      return;
    }
    if (!userId || userId !== originalAuthorId) {
      setError('Accès non autorisé.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/announcements/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, title, content, user_id: userId }),
      });

      const data = await response.json();

      if (data.success) {
        router.back();
      } else {
        setError(data.message || 'Erreur lors de la mise à jour.');
      }
    } catch (e) {
      console.error('Erreur API Update Announcement:', e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <TopSpacer />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </View>
    );
  }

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
            placeholder="Contenu de l'annonce..."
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
            onPress={handleUpdateAnnouncement}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Enregistrer les modifications</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

