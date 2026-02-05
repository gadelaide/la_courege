import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';
import { getLoginStyles } from '../style/login.style';
import { useTheme } from '../context/ThemeContext';
import PasswordInput from '../components/PasswordInput';

export default function LoginScreen() {
  const [pseudo, setPseudo] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getLoginStyles(theme), [theme]);

  const handleLogin = async () => {
    setError('');
    setLoading(true);

    if (!pseudo || !password) {
      setError('Veuillez remplir tous les champs.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pseudo, password }),
      });

      const data = await response.json();

      if (data.success) {
        // ✅ Connexion réussie → sauvegarder l'utilisateur
        await AsyncStorage.setItem('userId', data.donnees_user['id'].toString());
        await AsyncStorage.setItem('userFirstName', data.donnees_user['first_name']);
        await AsyncStorage.setItem('userLastName', data.donnees_user['last_name']);
        await AsyncStorage.setItem('userPseudo', pseudo);
        await AsyncStorage.setItem('userRole', data.donnees_user['role']);

        router.push('/(tabs)');
      } else {
        setError(data.message || 'Erreur de connexion.');
      }
    } catch (e) {
      console.error('Erreur lors de la connexion:', e);
      setError('Erreur de connexion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.loginContainer}>
        <Text style={styles.title}>Connexion</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Identifiant</Text>
          <TextInput
            style={styles.input}
            placeholder="Identifiant"
            placeholderTextColor={theme.textTertiary}
            value={pseudo}
            onChangeText={setPseudo}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Mot de passe</Text>
          <PasswordInput
            placeholder="Mot de passe"
            placeholderTextColor={theme.textTertiary}
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Se connecter</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

