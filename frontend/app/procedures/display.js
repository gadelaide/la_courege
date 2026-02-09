import { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, ActivityIndicator, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { API_BASE_URL } from '../../config';
import { getDisplayProcedureStyles } from '../../style/procedures.style';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../context/ThemeContext';
import { TopSpacer } from '../../components/GenericComponents';
import BackToHomeButton from '../../components/BackToHomeButton';
import { useAlert } from '../../context/AlertProvider';

export default function DisplayProcedureScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getDisplayProcedureStyles(theme), [theme]);
  const [procedure, setProcedure] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const { showAlert } = useAlert();

  const fetchProcedure = useCallback(async () => {
    setLoading(true);
    setError('');
    if (!id) {
      setError('ID de procédure manquant.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/procedures/${id}`);
      const data = await response.json();

      if (data.success) {
        setProcedure(data.data);
      } else {
        setError(data.message || 'Erreur lors de la récupération de la procédure.');
      }
    } catch (e) {
      console.error('Erreur API Get One Procedure:', e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const loadUserData = async () => {
      const storedUserId = await AsyncStorage.getItem('userId');
      const storedRole = await AsyncStorage.getItem('userRole');
      setUserId(storedUserId);
      setIsAdmin(storedRole === 'admin');
    };
    loadUserData();
  }, []);

  // Recharge la procédure à chaque fois que l'écran est mis au point
  useFocusEffect(
    useCallback(() => {
      if (id) {
        fetchProcedure();
      }
      return () => { };
    }, [id, fetchProcedure])
  );

  const handleDelete = async () => {
    if (!procedure || !userId) return;

    showAlert({
      title: 'Confirmer la suppression',
      message: `Voulez-vous vraiment supprimer la procédure "${procedure.title}" ?`,
      buttons: [
        {
          text: 'Annuler',
          onPress: () => { },
          variant: 'cancel',
        },
        {
          text: 'Supprimer',
          variant: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${API_BASE_URL}/procedures/delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: procedure.id, user_id: userId }),
              });

              const data = await response.json();

              if (data.success) {
                // Procédure supprimée
                router.back();
              } else {
                showAlert({
                  title: 'Erreur',
                  message: data.message || 'Échec de la suppression.',
                  buttons: [{ text: 'OK', onPress: () => { } }],
                });
              }
            } catch (e) {
              console.error('Erreur API Delete Procedure:', e);
              showAlert({
                title: 'Erreur',
                message: 'Impossible de se connecter au serveur pour supprimer.',
                buttons: [{ text: 'OK', onPress: () => { } }],
              });
            }
          },
        },
      ],
    });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (error || !procedure) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error || 'Procédure introuvable.'}</Text>
        <TouchableOpacity onPress={fetchProcedure} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isAuthor = userId == procedure.created_by;
  const canEdit = isAuthor || isAdmin;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>{procedure.title}</Text>
          <Text style={styles.author}>Rédigée par {procedure.author_name}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <FontAwesome name="file-text-o" size={16} color={theme.textSecondary} />
            <Text style={styles.sectionLabel}>Procédure</Text>
          </View>
          <Text style={styles.content}>{procedure.description}</Text>
        </View>

        {(canEdit) && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.button, styles.editButton]}
              onPress={() => router.push(`/procedures/edit?id=${procedure.id}`)}
            >
              <FontAwesome name="pencil" size={16} color="#fff" />
              <Text style={styles.buttonText}>Modifier</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={handleDelete}
            >
              <FontAwesome name="trash" size={16} color="#fff" />
              <Text style={styles.buttonText}>Supprimer</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.closeContainer}>
          <TouchableOpacity
            style={[styles.button, styles.closeButton]}
            onPress={() => router.back()}
          >
            <FontAwesome name="times" size={16} color="#fff" />
            <Text style={styles.buttonText}>Fermer</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}