import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, ActivityIndicator, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { API_BASE_URL } from '../../config';
import { getDisplayAnnouncementStyles } from '../../style/announcements.style';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../context/ThemeContext';
import { TopSpacer } from '../../components/GenericComponents';
import BackToHomeButton from '../../components/BackToHomeButton';
import { useAlert } from '../../context/AlertProvider';

export default function DisplayAnnouncementScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getDisplayAnnouncementStyles(theme), [theme]);
  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(null);
  const { showAlert } = useAlert();

  const fetchAnnouncement = useCallback(async () => {
    setLoading(true);
    setError('');
    if (!id) {
      setError('ID d\'annonce manquant.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/announcements/${id}`);
      const data = await response.json();

      if (data.success) {
        setAnnouncement(data.data);
      } else {
        setError(data.message || 'Erreur lors de la récupération de l\'annonce.');
      }
    } catch (e) {
      console.error('Erreur API Get One Announcement:', e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const loadUserId = async () => {
      const storedUserId = await AsyncStorage.getItem('userId');
      setUserId(storedUserId);
    };
    loadUserId();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (id) {
        fetchAnnouncement();
      }
      return () => { };
    }, [id, fetchAnnouncement])
  );

  const handleDelete = async () => {
    if (!announcement || !userId) return;

    showAlert({
      title: 'Confirmer la suppression',
      message: `Voulez-vous vraiment supprimer l'annonce "${announcement.title}" ?`,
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
              const response = await fetch(`${API_BASE_URL}/announcements/delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: announcement.id, user_id: userId }),
              });

              const data = await response.json();

              if (data.success) {
                router.back(); // Retourne à la liste après suppression
              } else {
                showAlert({
                  title: 'Erreur',
                  message: data.message || 'Échec de la suppression.',
                  buttons: [{ text: 'OK', onPress: () => { } }],
                });
              }
            } catch (e) {
              console.error('Erreur API Delete Announcement:', e);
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

  if (error || !announcement) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error || 'Annonce introuvable.'}</Text>
        <TouchableOpacity onPress={fetchAnnouncement} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isAuthor = userId == announcement.posted_by;

  // Formatage de la date de publication
  const dateObj = new Date(announcement.date_posted);
  const formattedDate = dateObj.toLocaleDateString('fr-FR', {
    timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{announcement.title}</Text>
          <Text style={styles.author}> Par {announcement.author_name} • le {formattedDate}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <FontAwesome name="bullhorn" size={16} color={theme.textSecondary} />
            <Text style={styles.sectionLabel}>Annonce</Text>
          </View>
          <Text style={styles.content}>{announcement.content}</Text>
        </View>

        {isAuthor && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.button, styles.editButton]}
              onPress={() => router.push(`/announcements/edit?id=${announcement.id}`)}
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

