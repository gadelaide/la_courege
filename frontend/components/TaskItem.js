import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getTaskItemStyles } from '../style/tasks.style';

export default function TaskItem({ task, onToggleStatus, onOpenMenu }) {
    const { theme } = useTheme();
    const isCompleted = task.status === 'completed';
    const isUnread = task.is_read === 0 && !isCompleted;
    const styles = useMemo(() => getTaskItemStyles(theme, isCompleted), [theme, isCompleted]);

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
            case 'completed': return theme.textTertiary;
            default: return theme.textSecondary;
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    };

    return (
        <View style={[styles.container, isUnread && { backgroundColor: theme.unreadCardBackground }]}>
            {/* Checkbox */}
            <TouchableOpacity
                style={styles.checkboxContainer}
                onPress={() => onToggleStatus(task)}
                activeOpacity={0.6}
            >
                <View style={[styles.checkbox, isCompleted && styles.checkboxChecked]}>
                    {isCompleted && <FontAwesome name="check" size={14} color="#fff" />}
                </View>
            </TouchableOpacity>

            {/* Contenu */}
            <TouchableOpacity
                style={styles.content}
                onPress={() => onOpenMenu(task)}
                activeOpacity={0.7}
            >
                <Text style={styles.title} numberOfLines={1}>
                    {task.title}
                </Text>
                <View style={styles.metaContainer}>
                    {task.due_date && (
                        <View style={styles.dateContainer}>
                            <FontAwesome name="calendar" size={12} color={getDateColor()} style={{ marginRight: 4 }} />
                            <Text style={[styles.dateText, { color: getDateColor() }]}>
                                {dateStatus === 'overdue' ? 'En retard' :
                                    dateStatus === 'today' ? 'Aujourd\'hui' :
                                        formatDate(task.due_date)}
                            </Text>
                        </View>
                    )}
                    {task.description ? (
                        <FontAwesome name="align-left" size={12} color={theme.textTertiary} style={{ marginLeft: 10 }} />
                    ) : null}
                </View>
            </TouchableOpacity>
        </View>
    );
}
