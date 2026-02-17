import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert, Switch, KeyboardAvoidingView, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useFocusEffect } from 'expo-router';
import { TopSpacer } from '../../components/GenericComponents';
import { getSettingsStyles } from '../../style/settings.style';
import { spacing } from '../../style/themes';
import { API_BASE_URL } from '../../config';
import { decimalToHex, hexToDecimal } from '../../utils/colorUtils';
import ColorPalettePicker from '../../components/ColorPalettePicker'; // Nouveau composant
import BackToHomeButton from '../../components/BackToHomeButton';
import { useTheme } from '../../context/ThemeContext';
import PasswordInput from '../../components/PasswordInput';
import { useAlert } from '../../context/AlertProvider';

// Options statiques pour les préférences
const THEMES = {
  system: 'Système',
  light: 'Clair',
  dark: 'Sombre',
};

export default function SettingsScreen() {
  const router = useRouter();
  const { theme, themePreference, setTheme } = useTheme();
  const styles = useMemo(() => getSettingsStyles(theme), [theme]);

  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { showAlert } = useAlert();

  // Préférences
  const [userColor, setUserColor] = useState(hexToDecimal('#1e88e5')); // Stocké en décimal

  // Compte
  const [pseudo, setPseudo] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPseudo, setNewPseudo] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Modale couleur
  const [colorModalVisible, setColorModalVisible] = useState(false);

  // Anniversaire
  const [birthDate, setBirthDate] = useState(new Date());
  const [isBirthdayPublic, setIsBirthdayPublic] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const isInitialMount = useRef(true);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [feedback, setFeedback] = useState('');


  // Preferences Notifications
  const [notifyMessages, setNotifyMessages] = useState(1);
  const [notifyAnnouncements, setNotifyAnnouncements] = useState(true);
  const [notifyTasks, setNotifyTasks] = useState(true);
  const [notifyEvents, setNotifyEvents] = useState(true);

  // --- LOGIQUE DE CHARGEMENT ---
  const fetchSettings = useCallback(async (id) => {
    if (!id) return;
    setLoading(true);
    setDataLoaded(false);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/users/settings?user_id=${id}`);
      const data = await response.json();

      if (data.success) {
        // Sync theme from API if different
        if (data.data.theme_preference && data.data.theme_preference !== themePreference) {
          setTheme(data.data.theme_preference);
        }
        setUserColor(data.data.user_color);
        setPseudo(data.data.pseudo);
        setNewPseudo(data.data.pseudo);

        if (data.data.birth_date) {
          setBirthDate(new Date(data.data.birth_date));
        }
        setIsBirthdayPublic(!!data.data.is_birthday_public);

        // Notifications
        setNotifyMessages(data.data.notify_messages !== undefined ? data.data.notify_messages : 1);
        setNotifyAnnouncements(data.data.notify_announcements !== 0);
        setNotifyTasks(data.data.notify_tasks !== 0);
        setNotifyEvents(data.data.notify_events !== 0);

        // Mettre à jour les infos utilisateur localement
        await AsyncStorage.setItem('userColor', data.data.user_color.toString());
      } else {
        setError(data.message || 'Erreur de chargement des paramètres.');
      }
    } catch (e) {
      console.error(e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setLoading(false);
      setDataLoaded(true);
    }
  }, [themePreference, setTheme]);

  useEffect(() => {
    AsyncStorage.getItem('userId').then((id) => {
      setUserId(id);
      if (id) {
        fetchSettings(id);
      } else {
        router.replace('/login');
      }
    });
  }, []);

  // Recharge les paramètres si l'écran est mis au point
  useFocusEffect(
    useCallback(() => {
      if (userId) fetchSettings(userId);
    }, [userId, fetchSettings])
  );


  // --- LOGIQUE DE SAUVEGARDE DES PRÉFÉRENCES VISUELLES ---
  // Déclenché à chaque changement sur les options visuelles
  useEffect(() => {
    if (userId && dataLoaded && !loading && !saving) {
      if (isInitialMount.current) {
        isInitialMount.current = false;
        return;
      }
      handleUpdateSettings();
    }
  }, [themePreference, userColor, birthDate, isBirthdayPublic, notifyMessages, notifyAnnouncements, notifyTasks, notifyEvents, dataLoaded]);

  const handleUpdateSettings = async () => {
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/users/settings/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          theme_preference: themePreference,
          user_color: userColor,
          birth_date: format(birthDate, 'yyyy-MM-dd'),
          is_birthday_public: isBirthdayPublic ? 1 : 0,
          notify_messages: notifyMessages,
          notify_announcements: notifyAnnouncements ? 1 : 0,
          notify_tasks: notifyTasks ? 1 : 0,
          notify_events: notifyEvents ? 1 : 0
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Mettre à jour AsyncStorage après succès BDD pour le calendrier
        await AsyncStorage.setItem('userColor', userColor.toString());
        // Optionnel: Alert.alert('Succès', 'Préférences enregistrées.');
      } else {
        Alert.alert('Erreur', data.message || 'Échec de l\'enregistrement des préférences.');
      }
    } catch (e) {
      Alert.alert('Erreur', 'Impossible de se connecter au serveur pour sauvegarder.');
    } finally {
      setSaving(false);
    }
  };


  // --- LOGIQUE DE SAUVEGARDE DU COMPTE ---
  const handleUpdateAccount = async () => {
    setError('');
    if (!currentPassword) {
      setError('Veuillez entrer votre mot de passe actuel pour valider les changements.');
      return;
    }

    if (newPassword || confirmNewPassword) {
      if (newPassword !== confirmNewPassword) {
        setError('Le nouveau mot de passe et sa confirmation ne correspondent pas.');
        return;
      }
      if (newPassword.length < 6) { // Exemple de validation
        setError('Le nouveau mot de passe doit avoir au moins 6 caractères.');
        return;
      }
    }

    // Si le pseudo n'a pas changé ET que le mot de passe est vide, on arrête
    if (newPseudo === pseudo && !newPassword) {
      setError('Aucune modification détectée.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/users/account/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          current_password: currentPassword,
          new_pseudo: newPseudo,
          new_password: newPassword
        }),
      });

      const data = await response.json();

      if (data.success) {
        showAlert({
          title: 'Succès',
          message: 'Les informations de connexion ont été mises à jour.',
          buttons: [{ text: 'OK', onPress: () => { } }],
        })
        // Reset des champs
        setPseudo(newPseudo); // Mettre à jour le pseudo affiché
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        await AsyncStorage.setItem('userPseudo', newPseudo);
      } else {
        setError(data.message || 'Échec de la mise à jour du compte.');
      }
    } catch (e) {
      setError('Problème de connexion pour la mise à jour du compte.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendFeedback = async () => {
    if (!feedback || !feedback.trim()) {
      showAlert({
        title: 'Message vide',
        message: 'Merci de saisir un message avant d’envoyer.',
        buttons: [{ text: 'OK', onPress: () => { } }],
      });
      return;
    }

    if (!userId) {
      Alert.alert('Erreur', 'Utilisateur non identifié.');
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API_BASE_URL}/feedback/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          message: feedback.trim(),
          date: new Date().toISOString(),
          platform: Platform.OS,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setFeedback('');
      } else {
        Alert.alert('Erreur', data.message || 'Impossible d’envoyer le feedback.');
      }
    } catch (e) {
      console.error('Erreur feedback:', e);
      Alert.alert('Erreur', 'Impossible de se connecter au serveur.');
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
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <TopSpacer />
        <View style={styles.header}>
          <BackToHomeButton />
          <Text style={styles.title}>Paramètres</Text>
        </View>

        {/* --- Section Notifications --- */}
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          <View style={[styles.settingRow, styles.rowBetween]}>
            <Text style={styles.label}>Messages (Discussion)</Text>
            <View style={{ flexDirection: 'row', backgroundColor: theme.background, borderRadius: 8, padding: 2, borderWidth: 1, borderColor: theme.border }}>
              {[
                { label: 'Tous', value: 1 },
                { label: 'Réponses', value: 2 },
                { label: 'Aucun', value: 0 },
              ].map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => setNotifyMessages(option.value)}
                  style={{
                    paddingVertical: 6,
                    paddingHorizontal: 10,
                    borderRadius: 6,
                    backgroundColor: notifyMessages === option.value ? theme.primary : 'transparent',
                  }}
                >
                  <Text style={{
                    fontSize: 12,
                    fontWeight: notifyMessages === option.value ? '600' : '400',
                    color: notifyMessages === option.value ? '#FFFFFF' : theme.textSecondary
                  }}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={[styles.settingRow, styles.rowBetween]}>
            <Text style={styles.label}>Annonces</Text>
            <Switch
              value={notifyAnnouncements}
              onValueChange={setNotifyAnnouncements}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={[styles.settingRow, styles.rowBetween]}>
            <Text style={styles.label}>Rappels de Tâches</Text>
            <Switch
              value={notifyTasks}
              onValueChange={setNotifyTasks}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={[styles.settingRow, styles.rowBetween, { marginBottom: 0 }]}>
            <Text style={styles.label}>Rappels d'Événements</Text>
            <Switch
              value={notifyEvents}
              onValueChange={setNotifyEvents}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* --- Section Affichage --- */}
        <Text style={styles.sectionTitle}>Affichage</Text>
        <View style={styles.card}>
          {/* 1. Thème */}
          <View style={styles.settingRow}>
            <Text style={styles.label}>Thème de l'application</Text>
            <View style={styles.optionContainer}>
              {Object.keys(THEMES).map(key => (
                <TouchableOpacity
                  key={key}
                  style={[styles.optionButton, themePreference === key && styles.activeOption]}
                  onPress={() => setTheme(key)}
                >
                  <Text style={[styles.optionText, themePreference === key && styles.activeOptionText]}>
                    {THEMES[key]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* 2. Couleur de l'utilisateur (Calendrier) */}
          <View style={[styles.settingRow, { marginBottom: 0 }]}>
            <Text style={styles.label}>Ma couleur de présence</Text>
            <TouchableOpacity
              style={[styles.colorButton, { backgroundColor: decimalToHex(userColor) }]}
              onPress={() => setColorModalVisible(true)}
            />
          </View>

          {/* 3. Anniversaire */}
          <View style={[styles.settingRow, { marginTop: 20 }]}>
            <Text style={styles.label}>Ma date de naissance</Text>
            {Platform.OS === 'web' ? (
              <input
                type="date"
                value={format(birthDate, 'yyyy-MM-dd')}
                onChange={(e) => e.target.value && setBirthDate(new Date(e.target.value))}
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
                  outline: 'none',
                  marginTop: 8
                }}
              />
            ) : (
              <>
                <TouchableOpacity
                  style={styles.accountInput}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={{ color: theme.text }}>
                    {format(birthDate, 'dd MMMM yyyy', { locale: fr })}
                  </Text>
                </TouchableOpacity>

                {showDatePicker && (
                  <DateTimePicker
                    value={birthDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(false);
                      if (selectedDate) setBirthDate(selectedDate);
                    }}
                  />
                )}
              </>
            )}
          </View>

          {/* 4. Afficher dans le calendrier */}
          <View style={[styles.settingRow, styles.rowBetween]}>
            <Text style={[styles.label, styles.labelInline]}>
              Afficher mon anniversaire dans le calendrier
            </Text>

            <Switch
              value={isBirthdayPublic}
              onValueChange={setIsBirthdayPublic}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* --- Section Compte et Sécurité --- */}
        <Text style={styles.sectionTitle}>Compte et Sécurité</Text>
        <View style={styles.card}>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {/* 1. Pseudo */}
          <Text style={styles.accountLabel}>Identifiant actuel: {pseudo}</Text>
          <TextInput
            style={styles.accountInput}
            placeholder="Nouvel identifiant"
            placeholderTextColor={theme.textTertiary}
            value={newPseudo}
            onChangeText={setNewPseudo}
            autoCapitalize="none"
          />

          {/* 2. Nouveau Mot de Passe */}
          <Text style={styles.accountLabel}>Nouveau mot de passe (Laisser vide si inchangé)</Text>
          <PasswordInput
            style={{ marginBottom: 15 }}
            placeholder="Nouveau mot de passe"
            placeholderTextColor={theme.textTertiary}
            value={newPassword}
            onChangeText={setNewPassword}
          />

          <PasswordInput
            placeholder="Confirmer le nouveau mot de passe"
            placeholderTextColor={theme.textTertiary}
            value={confirmNewPassword}
            onChangeText={setConfirmNewPassword}
          />

          {/* 3. Mot de passe actuel (Validation) */}
          <Text style={styles.accountLabel}>Mot de passe actuel*</Text>
          <PasswordInput
            placeholder="Votre mot de passe actuel"
            placeholderTextColor={theme.textTertiary}
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />

          <TouchableOpacity style={styles.saveButton} onPress={handleUpdateAccount} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Mettre à jour le compte</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* --- Section Retour au développeur --- */}
        <Text style={styles.sectionTitle}>Feedback</Text>
        <View style={styles.card}>
          <Text style={styles.accountLabel}>Envoyer un feedback</Text>
          <TextInput
            style={[styles.accountInput, { minHeight: 120, textAlignVertical: 'top' }]}
            placeholder="Décrivez un problème ou une suggestion"
            placeholderTextColor={theme.textTertiary}
            value={feedback}
            onChangeText={setFeedback}
            multiline={true}
            numberOfLines={5}
          />
          <TouchableOpacity style={styles.saveButton} onPress={handleSendFeedback} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Envoyer un feedback</Text>
            )}
          </TouchableOpacity>
        </View>

        <ColorPalettePicker
          isModal={true}
          visible={colorModalVisible}
          onClose={() => setColorModalVisible(false)}
          selectedColor={decimalToHex(userColor)}
          onSelectColor={(hex) => setUserColor(hexToDecimal(hex))}
          title="Ma couleur de présence"
        />
        <View style={{ height: theme.spacing.xl4 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}