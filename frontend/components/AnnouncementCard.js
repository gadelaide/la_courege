import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function AnnouncementCard({ announcement, onPress }) {
  const { theme } = useTheme();
  const styles = useMemo(() => getStyles(theme), [theme]);
  const isUnread = announcement.is_read === 0;

  return (
    <TouchableOpacity style={[styles.card, isUnread && { backgroundColor: theme.unreadCardBackground }]} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.accentBar, isUnread && { width: 12 }]} />
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.cardTitle}>{announcement.title}</Text>
          <FontAwesome name="bullhorn" size={16} color={theme.announcements} />
        </View>
        <Text style={styles.cardDescription} numberOfLines={3}>
          {announcement.content}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.cardAuthor}>
            <Text style={styles.authorLabel}>Par: </Text>
            {announcement.author_name}
          </Text>
          {announcement.date_posted && (
            <Text style={styles.cardDate}>{announcement.date_posted}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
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
    backgroundColor: theme.announcements,
  },
  content: {
    flex: 1,
    padding: theme.spacing.base,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  cardTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.text,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  cardDescription: {
    fontSize: theme.typography.fontSize.base,
    color: theme.textSecondary,
    lineHeight: theme.typography.fontSize.base * 1.4,
    marginBottom: theme.spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  cardAuthor: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.textSecondary,
  },
  authorLabel: {
    fontWeight: theme.typography.fontWeight.semibold,
  },
  cardDate: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.textTertiary,
  },
});
