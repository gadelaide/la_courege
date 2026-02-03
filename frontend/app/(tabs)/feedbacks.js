import React, { useState, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    FlatList,
    ActivityIndicator,
    RefreshControl,
    TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { API_BASE_URL } from '../../config';
import { TopSpacer } from '../../components/GenericComponents';
import FeedbackCard from '../../components/FeedbackCard';
import BackToHomeButton from '../../components/BackToHomeButton';
import { useTheme } from '../../context/ThemeContext';
import { getFeedbacksStyles } from '../../style/feedbacks.style';

export default function FeedbacksScreen() {
    const { theme } = useTheme();
    const styles = useMemo(() => getFeedbacksStyles(theme), [theme]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    const fetchFeedbacks = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`${API_BASE_URL}/feedback`);
            const data = await response.json();

            if (data.success) {
                setFeedbacks(data.data);
            } else {
                setError(data.message || 'Erreur lors de la récupération des feedbacks.');
            }
        } catch (e) {
            console.error('Erreur API Get All Feedbacks:', e);
            setError('Impossible de se connecter au serveur.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchFeedbacks();
            return () => { };
        }, [fetchFeedbacks])
    );

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchFeedbacks();
    }, [fetchFeedbacks]);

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
                <TouchableOpacity onPress={fetchFeedbacks} style={styles.retryButton}>
                    <Text style={styles.retryButtonText}>Réessayer</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <TopSpacer />

            <View style={styles.header}>
                <BackToHomeButton />
                <Text style={styles.title}>Feedbacks</Text>
            </View>

            <FlatList
                data={feedbacks}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <FeedbackCard feedback={item} />
                )}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.text} />
                }
                ListEmptyComponent={
                    <Text style={styles.emptyListText}>Aucun feedback pour le moment.</Text>
                }
                contentContainerStyle={styles.listContentContainer}
            />
        </View>
    );
}
