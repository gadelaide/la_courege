import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { API_BASE_URL } from '../../config';
import { useTheme } from '../../context/ThemeContext';
import { getFormStyles } from '../../style/forms.style';
import { useAlert } from '../../context/AlertProvider';

export default function AddEventScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getFormStyles(theme), [theme]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(false);
  const { showAlert } = useAlert();

  // Champs du formulaire
  const [eventName, setEventName] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  // Gestion des dates
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('userId').then((id) => {
      if (id) setUserId(id);
      else router.replace('/login');
    });
  }, []);

  // Gestionnaires pour le DateTimePicker
  const onChangeStart = (event, selectedDate) => {
    setShowStartPicker(false);
    if (selectedDate) {
      setStartDate(selectedDate);
      // Si la date de fin est avant la nouvelle date de début, on ajuste
      if (endDate < selectedDate) setEndDate(selectedDate);
    }
  };

  const onChangeEnd = (event, selectedDate) => {
    setShowEndPicker(false);
    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };

  const handleSubmit = async () => {
    if (!eventName.trim()) {
      showAlert({
        title: 'Nom manquant',
        message: 'Ajoutez un nom à l\'événement.',
        buttons: [{ text: 'OK', onPress: () => { } }],
      });
      return;
    }

    setLoading(true);
    try {
      // Formatage pour MySQL : YYYY-MM-DD
      const formattedStart = format(startDate, 'yyyy-MM-dd');
      const formattedEnd = format(endDate, 'yyyy-MM-dd');

      const response = await fetch(`${API_BASE_URL}/events/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_name: eventName,
          location: location,
          description: description,
          start_date: formattedStart,
          end_date: formattedEnd,
          created_by: userId
        }),
      });

      const data = await response.json();

      if (data.success) {
        // événement ajouté
        router.back();
      } else {
        Alert.alert('Erreur', data.message || 'Impossible d\'ajouter l\'événement.');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Erreur', 'Problème de connexion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        <Text style={styles.label}>Nom de l'événement *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Réunion CA, Tournoi..."
          placeholderTextColor={theme.textSecondary}
          value={eventName}
          onChangeText={setEventName}
        />

        <Text style={styles.label}>Lieu</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Club House"
          placeholderTextColor={theme.textSecondary}
          value={location}
          onChangeText={setLocation}
        />

        {/* SÉLECTEURS DE DATES */}
        <View style={styles.dateRow}>
          <View style={styles.dateCol}>
            <Text style={styles.label}>Début</Text>
            {Platform.OS === 'web' ? (
              <input
                type="date"
                value={format(startDate, 'yyyy-MM-dd')}
                onChange={(e) => e.target.value && onChangeStart(null, new Date(e.target.value))}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                  color: theme.text,
                  fontSize: 16,
                  fontFamily: 'System',
                  width: '100%',
                  outline: 'none'
                }}
              />
            ) : (
              <>
                <TouchableOpacity style={styles.dateButton} onPress={() => setShowStartPicker(true)}>
                  <Text style={styles.dateText}>{format(startDate, 'dd MMM yyyy', { locale: fr })}</Text>
                </TouchableOpacity>
                {showStartPicker && (
                  <DateTimePicker
                    value={startDate}
                    mode="date"
                    display="default"
                    onChange={onChangeStart}
                  />
                )}
              </>
            )}
          </View>

          <View style={styles.dateCol}>
            <Text style={styles.label}>Fin</Text>
            {Platform.OS === 'web' ? (
              <input
                type="date"
                value={format(endDate, 'yyyy-MM-dd')}
                onChange={(e) => e.target.value && onChangeEnd(null, new Date(e.target.value))}
                min={format(startDate, 'yyyy-MM-dd')}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                  color: theme.text,
                  fontSize: 16,
                  fontFamily: 'System',
                  width: '100%',
                  outline: 'none'
                }}
              />
            ) : (
              <>
                <TouchableOpacity style={styles.dateButton} onPress={() => setShowEndPicker(true)}>
                  <Text style={styles.dateText}>{format(endDate, 'dd MMM yyyy', { locale: fr })}</Text>
                </TouchableOpacity>
                {showEndPicker && (
                  <DateTimePicker
                    value={endDate}
                    mode="date"
                    display="default"
                    minimumDate={startDate} // Empêche de choisir avant la date de début
                    onChange={onChangeEnd}
                  />
                )}
              </>
            )}
          </View>
        </View>

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Détails supplémentaires..."
          placeholderTextColor={theme.textSecondary}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        {/* Publier */}
        <TouchableOpacity
          style={[styles.btn, styles.submitBtn]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Créer l'événement</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

