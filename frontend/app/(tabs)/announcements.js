import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Modal,
  StyleSheet,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { API_BASE_URL } from '../../config';
import { TopSpacer } from '../../components/GenericComponents';
import AnnouncementCard from '../../components/AnnouncementCard';
import SearchBar from '../../components/SearchBar';
import BackToHomeButton from '../../components/BackToHomeButton';
import { useTheme } from '../../context/ThemeContext';
import { useUserId } from '../../utils/hooks';
import FAB from '../../components/FAB';
import { getAnnouncementsStyles } from '../../style/announcements.style';

export default function AnnouncementsScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getAnnouncementsStyles(theme), [theme]);
  const userId = useUserId();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchAnnouncements = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/announcements?user_id=${userId}`);
      const data = await response.json();

      if (data.success) {
        setAnnouncements(data.data);
      } else {
        setError(data.message || 'Erreur lors de la récupération des annonces.');
      }
    } catch (e) {
      console.error('Erreur API Get All Announcements:', e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      fetchAnnouncements();
      return () => { };
    }, [fetchAnnouncements])
  );

  const handlePressAnnouncement = async (announcement) => {
    if (announcement.is_read === 0) {
      try {
        await fetch(`${API_BASE_URL}/users/${userId}/read`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'announcement', item_id: announcement.id })
        });
        // Optimistic update locally
        setAnnouncements(prev => prev.map(a => a.id === announcement.id ? { ...a, is_read: 1 } : a));
      } catch (e) {
        console.error('Error marking as read:', e);
      }
    }
    router.push(`/announcements/display?id=${announcement.id}`);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity onPress={fetchAnnouncements} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Filtrage des annonces
  const filteredAnnouncements = searchQuery.trim() === ''
    ? announcements
    : announcements.filter(announcement =>
      announcement.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (announcement.content && announcement.content.toLowerCase().includes(searchQuery.toLowerCase()))
    );

  return (
    <View style={styles.container}>
      <TopSpacer />

      <View style={styles.header}>
        <BackToHomeButton />
        <Text style={styles.title}>Annonces</Text>
      </View>

      {/* Barre de recherche */}
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Rechercher une annonce..."
        onClear={() => setSearchQuery('')}
      />

      <FlatList
        data={filteredAnnouncements}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <AnnouncementCard
            announcement={item}
            onPress={() => handlePressAnnouncement(item)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.text} />
        }
        ListEmptyComponent={
          <Text style={styles.emptyListText}>Aucune annonce disponible pour le moment.</Text>
        }
        contentContainerStyle={styles.listContentContainer}
      />

      {/* FAB */}
      <FAB
        icon="plus"
        onPress={() => router.push('/announcements/add')}
      />
    </View>
  );
}
