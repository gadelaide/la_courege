import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function FeedbackCard({ feedback }) {
    const { theme } = useTheme();
    const styles = useMemo(() => getStyles(theme), [theme]);

    const typeIcon = feedback.type === 'problem' ? 'exclamation-triangle' : 'lightbulb-o';
    const typeColor = feedback.type === 'problem' ? theme.feedbacks : theme.feedbacks;
    const typeLabel = feedback.type === 'problem' ? 'Problème' : 'Suggestion';

    return (
        <View style={styles.card}>
            <View style={[styles.accentBar, { backgroundColor: typeColor }]} />
            <View style={styles.content}>
                <View style={styles.headerRow}>
                    <View style={styles.typeContainer}>
                        <FontAwesome name={typeIcon} size={14} color={typeColor} />
                        <Text style={[styles.typeLabel, { color: typeColor }]}>{typeLabel}</Text>
                    </View>
                    <Text style={styles.platform}>{feedback.platform}</Text>
                </View>

                <Text style={styles.feedbackMessage}>{feedback.message}</Text>

                <View style={styles.footer}>
                    <Text style={styles.author}>
                        Par: <Text style={styles.authorName}>{feedback.user_full_name || feedback.pseudo || 'Anonyme'}</Text>
                    </Text>
                    {feedback.created_at && (
                        <Text style={styles.date}>
                            {format(new Date(feedback.created_at), 'dd/MM/yyyy HH:mm', { locale: fr })}
                        </Text>
                    )}
                </View>
            </View>
        </View>
    );
}

const getStyles = (theme) => StyleSheet.create({
    card: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.lg,
        marginVertical: theme.spacing.sm,
        flexDirection: 'row',
        overflow: 'hidden',
        ...theme.shadows.md,
    },
    accentBar: {
        width: 6,
    },
    content: {
        flex: 1,
        padding: theme.spacing.base,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.sm,
    },
    typeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    typeLabel: {
        fontSize: theme.typography.fontSize.xs,
        fontWeight: theme.typography.fontWeight.bold,
        marginLeft: theme.spacing.xs,
        textTransform: 'uppercase',
    },
    platform: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.textTertiary,
        textTransform: 'uppercase',
    },
    feedbackMessage: {
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        lineHeight: theme.typography.fontSize.base * 1.4,
        marginBottom: theme.spacing.md,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 'auto',
    },
    author: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.textSecondary,
    },
    authorName: {
        fontWeight: theme.typography.fontWeight.bold,
    },
    date: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.textTertiary,
    },
});
