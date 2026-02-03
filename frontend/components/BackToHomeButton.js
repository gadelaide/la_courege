import React, { useMemo } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';

export default function BackToHomeButton() {
    const router = useRouter();
    const { theme } = useTheme();
    const styles = useMemo(() => getStyles(theme), [theme]);

    const handlePress = () => {
        router.push('/');
    };

    return (
        <TouchableOpacity
            style={styles.button}
            onPress={handlePress}
            activeOpacity={0.7}
        >
            <FontAwesome name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
    );
}

const getStyles = (theme) => StyleSheet.create({
    button: {
        width: 40,
        height: 40,
        borderRadius: theme.borderRadius.full,
        backgroundColor: theme.surface,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.sm,
    },
});
