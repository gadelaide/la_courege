import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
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

export default function AddPresenceScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getFormStyles(theme), [theme]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [comment, setComment] = useState('');

  // Dates
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('userId').then(setUserId);
  }, []);

  const onChangeStart = (event, selectedDate) => {
    setShowStartPicker(false);
    if (selectedDate) {
      setStartDate(selectedDate);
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
    setLoading(true);
    try {
      const formattedStart = format(startDate, 'yyyy-MM-dd');
      const formattedEnd = format(endDate, 'yyyy-MM-dd');

      const response = await fetch(`${API_BASE_URL}/presences/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          start_date: formattedStart,
          end_date: formattedEnd,
          comment: comment
        })
      });

      const data = await response.json();

      if (data.success) {
        router.back();
      } else {
        Alert.alert('Erreur', data.message || 'Erreur lors de l\'ajout.');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Erreur', 'Connexion impossible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>

      <View style={styles.dateSection}>
        <Text style={styles.label}>Du :</Text>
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
              <Text style={styles.dateText}>{format(startDate, 'dd MMMM yyyy', { locale: fr })}</Text>
            </TouchableOpacity>
            {showStartPicker && (
              <DateTimePicker value={startDate} mode="date" onChange={onChangeStart} />
            )}
          </>
        )}
      </View>

      <View style={styles.dateSection}>
        <Text style={styles.label}>Au :</Text>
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
              <Text style={styles.dateText}>{format(endDate, 'dd MMMM yyyy', { locale: fr })}</Text>
            </TouchableOpacity>
            {showEndPicker && (
              <DateTimePicker value={endDate} mode="date" minimumDate={startDate} onChange={onChangeEnd} />
            )}
          </>
        )}
      </View>

      <Text style={styles.label}>Commentaire (Optionnel)</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Arrivée vers 14h..."
        placeholderTextColor={theme.textSecondary}
        value={comment}
        onChangeText={setComment}
        numberOfLines={6}
        multiline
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
          <Text style={styles.btnText}>Valider la présence</Text>
        )}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16, // 👈 espace à gauche et à droite
    paddingTop: 24,        // optionnel
  },
});

