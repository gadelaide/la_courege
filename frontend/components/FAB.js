import React, { useMemo } from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

/**
 * Reusable Floating Action Button component
 * @param {string} icon - FontAwesome icon name (default: 'plus')
 * @param {function} onPress - Handler for button press
 * @param {boolean} disabled - Whether the button is disabled
 * @param {boolean} loading - Whether to show loading indicator
 */
export default function FAB({ icon = 'plus', onPress, disabled = false, loading = false }) {
    const { theme } = useTheme();
    const styles = useMemo(() => getStyles(theme), [theme]);

    return (
        <TouchableOpacity
            style={styles.fab}
            onPress={onPress}
            disabled={disabled || loading}
        >
            {loading ? (
                <ActivityIndicator size="small" color="#fff" />
            ) : (
                <FontAwesome name={icon} size={24} color="#fff" />
            )}
        </TouchableOpacity>
    );
} const getStyles = (theme) => StyleSheet.create({
    fab: {
        position: 'absolute',
        right: theme.spacing.xl,
        bottom: theme.spacing.xl2,
        width: 64,
        height: 64,
        borderRadius: theme.borderRadius.full,
        backgroundColor: theme.primary,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.lg,
    },
});
