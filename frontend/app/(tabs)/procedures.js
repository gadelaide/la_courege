import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { API_BASE_URL } from '../../config';
import { TopSpacer } from '../../components/GenericComponents';
import ProcedureCard from '../../components/ProcedureCard';
import SearchBar from '../../components/SearchBar';
import BackToHomeButton from '../../components/BackToHomeButton';
import { useTheme } from '../../context/ThemeContext';
import { useUserId } from '../../utils/hooks';
import FAB from '../../components/FAB';
import { getProceduresStyles } from '../../style/procedures.style';

export default function ProceduresScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getProceduresStyles(theme), [theme]);
  const userId = useUserId();
  const [procedures, setProcedures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchProcedures = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/procedures`);
      const data = await response.json();

      if (data.success) {
        setProcedures(data.data);
      } else {
        setError(data.message || 'Erreur lors de la récupération des procédures.');
      }
    } catch (e) {
      console.error('Erreur API Get All Procedures:', e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Recharge les procédures à chaque fois que l'écran est mis au point
  useFocusEffect(
    useCallback(() => {
      fetchProcedures();
      return () => {
        // Optionnel: nettoyer si besoin lorsque l'écran perd le focus
      };
    }, [fetchProcedures])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProcedures();
  }, [fetchProcedures]);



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
        <TouchableOpacity onPress={fetchProcedures} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Filtrage des procédures
  const filteredProcedures = searchQuery.trim() === ''
    ? procedures
    : procedures.filter(procedure =>
      procedure.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (procedure.short_description && procedure.short_description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (procedure.full_content && procedure.full_content.toLowerCase().includes(searchQuery.toLowerCase()))
    );

  return (
    <View style={styles.container}>
      <TopSpacer />

      <View style={styles.header}>
        <BackToHomeButton />
        <Text style={styles.title}>Procédures</Text>
      </View>

      {/* Barre de recherche */}
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Rechercher une procédure..."
        onClear={() => setSearchQuery('')}
      />

      <FlatList
        data={filteredProcedures}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ProcedureCard
            procedure={item}
            currentUserId={userId}
            onPress={() => router.push(`/procedures/display?id=${item.id}`)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.text} />
        }
        ListEmptyComponent={
          <Text style={styles.emptyListText}>Aucune procédure disponible pour le moment.</Text>
        }
        contentContainerStyle={styles.listContentContainer}
      />

      <FAB
        icon="plus"
        onPress={() => router.push('/procedures/add')}
      />
    </View>
  );
}
