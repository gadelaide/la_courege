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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../../config';
import { getFormStyles } from '../../style/forms.style';
import { useTheme } from '../../context/ThemeContext';
import { TopSpacer } from '../../components/GenericComponents';
import BackToHomeButton from '../../components/BackToHomeButton';

export default function AddProcedureScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getFormStyles(theme), [theme]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const loadUserId = async () => {
      const id = await AsyncStorage.getItem('userId');
      if (!id) {
        Alert.alert('Erreur', 'Vous devez être connecté pour ajouter une procédure.');
        router.replace('/login');
      } else {
        setUserId(id);
      }
    };
    loadUserId();
  }, []);

  const handleSaveProcedure = async () => {
    setError('');
    if (!title || !description) {
      setError('Veuillez remplir le titre et la description.');
      return;
    }
    if (!userId) {
      setError('ID utilisateur non trouvé. Veuillez vous reconnecter.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/procedures/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, created_by: userId }),
      });

      const data = await response.json();

      if (data.success) {
        router.back(); // Retourne à la page précédente (la liste des procédures)
      } else {
        setError(data.message || 'Erreur lors de l\'ajout de la procédure.');
      }
    } catch (e) {
      console.error('Erreur API Add Procedure:', e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll}>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={styles.label}>Titre :</Text>
        <TextInput
          style={styles.input}
          placeholder="Titre de la procédure"
          placeholderTextColor={theme.textSecondary}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />

        <Text style={styles.label}>Description :</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Description complète de la procédure"
          placeholderTextColor={theme.textSecondary}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={16}
          textAlignVertical="top"
        />

        {/* Publier */}
        <TouchableOpacity
          style={[styles.btn, styles.submitBtn]}
          onPress={handleSaveProcedure}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Ajouter la procédure</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}