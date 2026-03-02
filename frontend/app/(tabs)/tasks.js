import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Switch,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { API_BASE_URL } from '../../config';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../style/themes';
import { TopSpacer } from '../../components/GenericComponents';
import TaskItem from '../../components/TaskItem';
import TaskModal from '../../components/TaskModal';
import TaskDetailModal from '../../components/TaskDetailModal';
import SearchBar from '../../components/SearchBar';
import BackToHomeButton from '../../components/BackToHomeButton';
import { useUserId } from '../../utils/hooks';
import FAB from '../../components/FAB';
import { getTasksStyles } from '../../style/tasks.style';
import { useAlert } from '../../context/AlertProvider';

export default function TasksScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => getTasksStyles(theme), [theme]);
  const userId = useUserId();
  const { showAlert } = useAlert();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);

  // Ghost Tasks : IDs des tâches complétées dans cette session pour les garder visibles
  const [recentlyCompleted, setRecentlyCompleted] = useState(new Set());

  // Modals
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Recherche
  const [searchQuery, setSearchQuery] = useState('');

  // Charger les tâches
  const fetchTasks = useCallback(async () => {
    if (!userId) return;

    // Au refresh, on vide la liste des "récemment complétées" pour nettoyer l'affichage
    if (refreshing) {
      setRecentlyCompleted(new Set());
    }

    try {
      const response = await fetch(`${API_BASE_URL}/tasks?user_id=${userId}`);
      const data = await response.json();

      if (data.success) {
        setTasks(data.data || []);
      }
    } catch (e) {
      console.error('Erreur API Get Tasks:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId, refreshing]);

  useFocusEffect(
    useCallback(() => {
      fetchTasks();
    }, [fetchTasks])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setRecentlyCompleted(new Set()); // Nettoyer les ghost tasks au refresh
    fetchTasks();
  }, [fetchTasks]);


  // Logique de filtrage et tri
  const visibleTasks = useMemo(() => {
    // D'abord filtrer par recherche
    let filtered = tasks;

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = tasks.filter(task =>
        task.title.toLowerCase().includes(query) ||
        (task.description && task.description.toLowerCase().includes(query))
      );
    }

    // Ensuite filtrer par statut et trier
    return filtered.filter(task => {
      if (showCompleted) return true;
      // Afficher si pending OU si c'est une tâche "fantôme" (récemment complétée)
      return task.status === 'pending' || recentlyCompleted.has(task.id);
    }).sort((a, b) => {
      // 1. Pending avant Completed
      if (a.status !== b.status) {
        return a.status === 'pending' ? -1 : 1;
      }
      // 2. Date : plus urgent en premier
      // Les nulls à la fin
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date) - new Date(b.due_date);
    });
  }, [tasks, showCompleted, recentlyCompleted, searchQuery]);


  // Actions
  const handleToggleStatus = async (task) => {
    const newStatus = task.status === 'pending' ? 'completed' : 'pending';

    // 1. Optimistic Update
    setTasks(prevTasks =>
      prevTasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t)
    );

    // Gestion Ghost Tasks
    if (newStatus === 'completed') {
      setRecentlyCompleted(prev => new Set(prev).add(task.id));
    } else {
      setRecentlyCompleted(prev => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
    }

    // 2. API Call
    try {
      const response = await fetch(`${API_BASE_URL}/tasks/update_status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: task.id,
          status: newStatus,
          user_id: userId
        }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message);
      }
    } catch (e) {
      console.error('Erreur Update Status:', e);
      Alert.alert('Erreur', 'Impossible de mettre à jour le statut. Annulation...');

      // 3. Rollback en cas d'erreur
      setTasks(prevTasks =>
        prevTasks.map(t => t.id === task.id ? { ...t, status: task.status } : t)
      );
    }
  };

  const handleSaveTask = async (taskData) => {
    if (!userId) return;

    const isEditing = !!taskData.id;
    const endpoint = isEditing
      ? `${API_BASE_URL}/tasks/update`
      : `${API_BASE_URL}/tasks/add`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...taskData, user_id: userId }),
      });

      const data = await response.json();

      if (data.success) {
        if (isEditing) {
          setTasks(prev => prev.map(t => t.id === taskData.id ? data.data : t));
        } else {
          setTasks(prev => [...prev, data.data]);
        }
      } else {
        Alert.alert('Erreur', data.message);
      }
    } catch (e) {
      console.error('Erreur Save Task:', e);
      Alert.alert('Erreur', 'Impossible de sauvegarder la tâche.');
    }
  };

  const handleDeleteTask = async (task) => {

    showAlert({
      title: 'Supprimer la tâche',
      message: 'Êtes-vous sûr ?',
      buttons: [
        {
          text: 'Annuler',
          onPress: () => { },   // juste fermer
          variant: 'cancel',   // optionnel, si tu veux custom style
        },
        {
          text: 'Supprimer',
          variant: 'destructive',
          onPress: async () => {
            // Optimistic delete
            const previousTasks = [...tasks];
            setTasks(prev => prev.filter(t => t.id !== task.id));

            try {
              const response = await fetch(`${API_BASE_URL}/tasks/delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: task.id, user_id: userId }),
              });

              const data = await response.json();
              if (!data.success) throw new Error(data.message);

            } catch (e) {
              console.error('Erreur Delete:', e);

              // Afficher un alert custom
              showAlert({
                title: 'Erreur',
                message: 'Impossible de supprimer.',
                buttons: [{ text: 'OK', onPress: () => { } }],
              });

              setTasks(previousTasks); // Rollback
            }
          },
        },
      ],
    });
  };

  const openMenu = async (task) => {
    if (task.is_read === 0) {
      try {
        await fetch(`${API_BASE_URL}/users/${userId}/read`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'task', item_id: task.id })
        });
        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, is_read: 1 } : t));
      } catch (e) {
        console.error('Error marking task read:', e);
      }
    }
    setSelectedTask(task);
    setDetailModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <TopSpacer />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <BackToHomeButton />
          <Text style={styles.title}>Tâches</Text>
        </View>
        <View style={styles.filterContainer}>
          <Text style={styles.filterLabel}>Terminées</Text>
          <Switch
            value={showCompleted}
            onValueChange={setShowCompleted}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Barre de recherche */}
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Rechercher une tâche..."
        onClear={() => setSearchQuery('')}
      />

      {/* Liste */}
      {loading && !refreshing ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: theme.spacing.xl }} />
      ) : (
        <FlatList
          data={visibleTasks}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TaskItem
              task={item}
              onToggleStatus={handleToggleStatus}
              onOpenMenu={openMenu}
            />
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.text} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <FontAwesome name="check-circle-o" size={64} color={theme.textTertiary} />
              <Text style={styles.emptyText}>Aucune tâche à afficher</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* FAB */}
      <FAB
        icon="plus"
        onPress={() => {
          setEditingTask(null);
          setModalVisible(true);
        }}
      />

      {/* Modal d'ajout/édition */}
      <TaskModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveTask}
        initialTask={editingTask}
      />

      {/* Modal de détails */}
      <TaskDetailModal
        visible={detailModalVisible}
        task={selectedTask}
        onClose={() => setDetailModalVisible(false)}
        onEdit={(task) => {
          setEditingTask(task);
          setModalVisible(true);
        }}
        onDelete={handleDeleteTask}
      />
    </View>
  );
}
