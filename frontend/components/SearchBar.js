import React, { useMemo } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function SearchBar({
    value,
    onChangeText,
    placeholder = 'Rechercher...',
    onClear
}) {
    const { theme } = useTheme();
    const styles = useMemo(() => getStyles(theme), [theme]);

    return (
        <View style={styles.container}>
            <FontAwesome name="search" size={16} color={theme.textTertiary} style={styles.searchIcon} />
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={theme.textTertiary}
                value={value}
                onChangeText={onChangeText}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
            />
            {value !== '' && (
                <TouchableOpacity onPress={onClear} style={styles.clearButton}>
                    <FontAwesome name="times-circle" size={18} color={theme.textTertiary} />
                </TouchableOpacity>
            )}
        </View>
    );
}
const getStyles = (theme) => StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.md,
        paddingHorizontal: theme.spacing.md,
        marginHorizontal: theme.spacing.base,
        marginVertical: theme.spacing.sm,
        borderWidth: 1,
        borderColor: theme.border,
        height: 48,
        ...theme.shadows.sm,
    },
    searchIcon: {
        marginRight: theme.spacing.sm,
    },
    input: {
        flex: 1,
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        padding: 0,
        height: '100%',
    },
    clearButton: {
        padding: theme.spacing.xs,
        marginLeft: theme.spacing.xs,
    },
});
