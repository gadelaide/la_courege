import React, { useState, useEffect, useRef } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getFormStyles } from '../style/forms.style';

/**
 * PasswordInput component with visibility toggle and delayed masking.
 * Characters remain visible for a short duration (2s) before being masked.
 */
export default function PasswordInput({ value, onChangeText, placeholder, placeholderTextColor, style }) {
    const { theme } = useTheme();
    const styles = getFormStyles(theme);
    const [isVisible, setIsVisible] = useState(false);
    const [displayValue, setDisplayValue] = useState('');
    const timerRef = useRef(null);
    const lastCharRef = useRef('');

    // Update displayValue when value changes externally if not currently typing
    useEffect(() => {
        if (isVisible) {
            setDisplayValue(value);
        } else {
            // If masked, we usually show dots, but we handle character visibility here
            // If the value changed from the outside, we update to dots
            const masked = value.replace(/./g, '•');
            setDisplayValue(masked);
        }
    }, [value, isVisible]);

    const handleChangeText = (text) => {
        if (isVisible) {
            onChangeText(text);
            return;
        }

        // Handle deletion
        if (text.length < value.length) {
            onChangeText(text);
            return;
        }

        // Handle addition (delayed masking logic)
        const newChar = text.charAt(text.length - 1);
        const prefix = value.replace(/./g, '•');

        setDisplayValue(prefix + newChar);
        onChangeText(text);

        // Reset timer
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            setDisplayValue(text.replace(/./g, '•'));
        }, 2000);
    };

    const toggleVisibility = () => {
        setIsVisible(!isVisible);
        if (timerRef.current) clearTimeout(timerRef.current);
    };

    return (
        <View style={[styles.passwordContainer, style]}>
            <TextInput
                style={styles.passwordInput}
                placeholder={placeholder}
                placeholderTextColor={placeholderTextColor}
                value={displayValue}
                onChangeText={handleChangeText}
                secureTextEntry={false} // We handle masking manually via displayValue
                autoCapitalize="none"
                autoCorrect={false}
            />
            <TouchableOpacity onPress={toggleVisibility} style={styles.eyeIcon}>
                <Ionicons
                    name={isVisible ? "eye-off-outline" : "eye-outline"}
                    size={24}
                    color={theme.textSecondary}
                />
            </TouchableOpacity>
        </View>
    );
}
