import React, { useMemo } from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getTaskDetailStyles } from '../style/tasks.style';

export default function TaskDetailModal({
    visible,
    task,
    onClose,
    onEdit,
    onDelete,
}) {
    const { theme } = useTheme();
    const styles = useMemo(() => getTaskDetailStyles(theme), [theme]);

    if (!task) return null;

    const isCompleted = task.status === 'completed';

    // Format date d'échéance
    const formatDueDate = (dateString) => {
        if (!dateString) return 'Aucune date définie';
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Calculer le statut de la date
    const getDateStatus = () => {
        if (isCompleted) return 'completed';
        if (!task.due_date) return 'none';

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(task.due_date);
        dueDate.setHours(0, 0, 0, 0);

        if (dueDate < today) return 'overdue';
        if (dueDate.getTime() === today.getTime()) return 'today';
        return 'future';
    };

    const dateStatus = getDateStatus();

    const getDateColor = () => {
        switch (dateStatus) {
            case 'overdue': return theme.error;
            case 'today': return theme.warning; // Use theme warning
            case 'completed': return theme.success;
            default: return theme.textSecondary;
        }
    };

    const getDateLabel = () => {
        switch (dateStatus) {
            case 'overdue': return 'En retard';
            case 'today': return 'Aujourd\'hui';
            case 'completed': return 'Terminée';
            default: return 'À venir';
        }
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                {/* Fond cliquable pour fermer */}
                <TouchableOpacity
                    style={StyleSheet.absoluteFill}
                    activeOpacity={1}
                    onPress={onClose}
                />

                {/* Contenu du modal */}
                <View style={styles.modalContainer}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.statusBadge}>
                            <FontAwesome
                                name={isCompleted ? "check-circle" : "circle-o"}
                                size={20}
                                color={isCompleted ? theme.success : theme.textTertiary}
                            />
                            <Text style={[styles.statusText, isCompleted && styles.statusTextCompleted]}>
                                {isCompleted ? 'Terminée' : 'En cours'}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <FontAwesome name="times" size={20} color={theme.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                        {/* Titre */}
                        <Text style={styles.title}>{task.title}</Text>

                        {/* Date d'échéance */}
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <FontAwesome name="calendar" size={16} color={theme.textSecondary} />
                                <Text style={styles.sectionTitle}>Date d'échéance</Text>
                            </View>
                            <View style={[styles.dateBadge, { borderColor: getDateColor() }]}>
                                <Text style={[styles.dateText, { color: getDateColor() }]}>
                                    {formatDueDate(task.due_date)}
                                </Text>
                                {dateStatus !== 'none' && (
                                    <View style={[styles.statusDot, { backgroundColor: getDateColor() }]}>
                                        <Text style={styles.statusDotText}>{getDateLabel()}</Text>
                                    </View>
                                )}
                            </View>
                        </View>

                        {/* Description */}
                        {task.description && task.description.trim() !== '' ? (
                            <View style={styles.section}>
                                <View style={styles.sectionHeader}>
                                    <FontAwesome name="align-left" size={16} color={theme.textSecondary} />
                                    <Text style={styles.sectionTitle}>Description</Text>
                                </View>
                                <Text style={styles.description}>{task.description}</Text>
                            </View>
                        ) : (
                            <View style={styles.section}>
                                <View style={styles.sectionHeader}>
                                    <FontAwesome name="align-left" size={16} color={theme.textSecondary} />
                                    <Text style={styles.sectionTitle}>Description</Text>
                                </View>
                                <Text style={styles.noDescription}>Aucune description</Text>
                            </View>
                        )}
                    </ScrollView>

                    {/* Action Buttons */}
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[styles.button, styles.editButton]}
                            onPress={() => {
                                onClose();
                                onEdit(task);
                            }}
                        >
                            <FontAwesome name="pencil" size={16} color="#fff" />
                            <Text style={styles.buttonText}>Modifier</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.button, styles.deleteButton]}
                            onPress={() => {
                                onClose();
                                onDelete(task);
                            }}
                        >
                            <FontAwesome name="trash" size={16} color="#fff" />
                            <Text style={styles.buttonText}>Supprimer</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
