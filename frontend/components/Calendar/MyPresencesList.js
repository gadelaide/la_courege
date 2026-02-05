import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet, RefreshControl } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { format } from 'date-fns';
import { API_BASE_URL } from '../../config';
import { useTheme } from '../../context/ThemeContext';

import { getMyPresencesStyles } from '../../style/calendar.style';
import { useAlert } from '../../context/AlertProvider';

export default function MyPresencesList({ userId }) {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getMyPresencesStyles(theme), [theme]);
  const [presences, setPresences] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const { showAlert } = useAlert();

  const fetchPresences = useCallback(async () => {
    if (!userId) return;
    setRefreshing(true);
    try {
      const res = await fetch(`${API_BASE_URL}/presences?user_id=${userId}`);
      const data = await res.json();
      if (data.success) setPresences(data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      fetchPresences();
    }, [fetchPresences])
  );

  const handleDelete = (id) => {

    showAlert({
      title: 'Confirmer',
      message: 'Supprimer cette présence ?',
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
              await fetch(`${API_BASE_URL}/presences/delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: id, user_id: userId }),
              });
              fetchPresences();
            } catch (e) {
              console.error('Erreur Delete Presence:', e);
              showAlert({
                title: 'Erreur',
                message: 'Impossible de supprimer la présence.',
                buttons: [{ text: 'OK', onPress: () => { } }],
              });
            }
          },
        },
      ],
    });
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.date}>
          {format(new Date(item.start_date), 'dd/MM')} ➔ {format(new Date(item.end_date), 'dd/MM/yyyy')}
        </Text>
        {item.comment ? <Text style={styles.comment} numberOfLines={1}>{item.comment}</Text> : null}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => router.push(`/calendar/edit_presence?id=${item.id}`)} style={styles.iconBtn}>
          <FontAwesome name="pencil" size={20} color={theme.buttonEdit} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn}>
          <FontAwesome name="trash" size={20} color={theme.buttonDelete} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <FlatList
      data={presences}
      keyExtractor={item => item.id.toString()}
      renderItem={renderItem}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchPresences} tintColor={theme.text} />}
      ListEmptyComponent={<Text style={styles.empty}>Aucune présence planifiée.</Text>}
      contentContainerStyle={{ paddingBottom: 100 }}
    />
  );
}
