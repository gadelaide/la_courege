import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { API_BASE_URL } from '../../config';
import { useTheme } from '../../context/ThemeContext';
import { getFormStyles } from '../../style/forms.style';

export default function EditEventScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getFormStyles(theme), [theme]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [eventName, setEventName] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  useEffect(() => {
    const init = async () => {
      const uid = await AsyncStorage.getItem('userId');
      setUserId(uid);
      if (!id) return router.back();

      try {
        const res = await fetch(`${API_BASE_URL}/events/${id}`);
        const json = await res.json();
        if (json.success) {
          const data = json.data;
          if (data.created_by != uid) {
            Alert.alert('Erreur', 'Non autorisé');
            router.back();
            return;
          }
          setEventName(data.event_name);
          setLocation(data.location);
          setDescription(data.description);
          setStartDate(parseISO(data.start_date));
          setEndDate(parseISO(data.end_date));
        } else {
          Alert.alert('Erreur', 'Event non trouvé');
          router.back();
        }
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    init();
  }, [id]);

  const onChangeStart = (event, selectedDate) => {
    setShowStartPicker(false);
    if (selectedDate) {
      setStartDate(selectedDate);
      if (endDate < selectedDate) setEndDate(selectedDate);
    }
  };

  const onChangeEnd = (event, selectedDate) => {
    setShowEndPicker(false);
    if (selectedDate) setEndDate(selectedDate);
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/events/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: id,
          event_name: eventName,
          location: location,
          description: description,
          start_date: format(startDate, 'yyyy-MM-dd'),
          end_date: format(endDate, 'yyyy-MM-dd'),
          user_id: userId
        }),
      });
      const data = await response.json();
      if (data.success) {
        router.back();
      } else {
        Alert.alert('Erreur', data.message);
      }
    } catch (e) { Alert.alert('Erreur', 'Connexion impossible'); }
  };

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color={theme.primary} /></View>;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        <Text style={styles.label}>Nom</Text>
        <TextInput style={styles.input} value={eventName} onChangeText={setEventName} placeholderTextColor={theme.textSecondary} />

        <Text style={styles.label}>Lieu</Text>
        <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholderTextColor={theme.textSecondary} />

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
                {showStartPicker && <DateTimePicker value={startDate} mode="date" onChange={onChangeStart} />}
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
                {showEndPicker && <DateTimePicker value={endDate} mode="date" minimumDate={startDate} onChange={onChangeEnd} />}
              </>
            )}
          </View>
        </View>

        <Text style={styles.label}>Description</Text>
        <TextInput style={[styles.input, styles.textArea]} value={description} onChangeText={setDescription} multiline numberOfLines={4} textAlignVertical="top" />

        {/* Publier */}
        <TouchableOpacity
          style={[styles.btn, styles.submitBtn]}
          onPress={handleUpdate}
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
