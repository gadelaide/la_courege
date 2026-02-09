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

export default function EditProcedureScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getFormStyles(theme), [theme]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true); // Commencer en loading pour la récupération
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [originalAuthorId, setOriginalAuthorId] = useState(null);

  useEffect(() => {
    const loadProcedureAndUser = async () => {
      const storedUserId = await AsyncStorage.getItem('userId');
      const storedRole = await AsyncStorage.getItem('userRole');
      const currentIsAdmin = storedRole === 'admin';
      setUserId(storedUserId);
      setIsAdmin(currentIsAdmin);

      if (!storedUserId) {
        Alert.alert('Erreur', 'Vous devez être connecté pour modifier une procédure.');
        router.replace('/login');
        return;
      }

      if (!id) {
        setError('ID de procédure manquant dans l\'URL.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/procedures/${id}`);
        const data = await response.json();

        if (data.success && data.data) {
          setTitle(data.data.title);
          setDescription(data.data.description);
          setOriginalAuthorId(data.data.created_by.toString());
          // Vérifier l'autorisation
          if (storedUserId !== data.data.created_by.toString() && !currentIsAdmin) {
            Alert.alert('Accès refusé', 'Vous n\'êtes pas l\'auteur de cette procédure et ne pouvez pas la modifier.');
            router.back();
          }
        } else {
          setError(data.message || 'Procédure introuvable.');
        }
      } catch (e) {
        console.error('Erreur API Get One Procedure (Edit):', e);
        setError('Impossible de se connecter au serveur.');
      } finally {
        setLoading(false);
      }
    };
    if (id) { // Assure que id est disponible avant de charger
      loadProcedureAndUser();
    }
  }, [id]); // id est maintenant une dépendance

  const handleUpdateProcedure = async () => {
    setError('');
    if (!title || !description) {
      setError('Veuillez remplir le titre et la description.');
      return;
    }
    if (!userId || (userId !== originalAuthorId && !isAdmin)) {
      setError('Accès non autorisé.');
      return;
    }

    setSaving(true);
    try {
      // Le corps de la requête POST est envoyé comme 'application/x-www-form-urlencoded'
      // donc l'ID via le body est correct.
      const response = await fetch(`${API_BASE_URL}/procedures/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: id,
          title: title,
          description: description,
          user_id: userId
        }),
      });

      const data = await response.json();

      if (data.success) {
        router.back();
      } else {
        setError(data.message || 'Erreur lors de la mise à jour de la procédure.');
      }
    } catch (e) {
      console.error('Erreur API Update Procedure:', e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.button}>
          <Text style={styles.buttonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
          onPress={handleUpdateProcedure}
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
  );
}