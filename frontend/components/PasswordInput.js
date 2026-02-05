import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getFormStyles } from '../style/forms.style';

export default function PasswordInput({
    value,
    onChangeText,
    placeholder,
    placeholderTextColor,
    style,
}) {
    const { theme } = useTheme();
    const styles = getFormStyles(theme);
    const [visible, setVisible] = useState(false);

    return (
        <View style={[styles.passwordContainer, style]}>
            <TextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={placeholderTextColor}
                secureTextEntry={!visible}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.passwordInput}
            />

            <TouchableOpacity
                onPress={() => setVisible(v => !v)}
                style={styles.eyeIcon}
                accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
                <Ionicons
                    name={visible ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color={theme.textSecondary}
                />
            </TouchableOpacity>
        </View>
    );
}
