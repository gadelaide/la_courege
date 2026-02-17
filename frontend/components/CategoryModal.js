import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    Modal,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    TouchableWithoutFeedback,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getCategoryModalStyles } from '../style/documents.style';
import ColorPalettePicker from './ColorPalettePicker';
import { useAlert } from '../context/AlertProvider';

// Liste d'icônes disponibles pour les catégories
const AVAILABLE_ICONS = [
    'file', 'file-text', 'file-pdf-o', 'file-image-o', 'file-archive-o',
    'folder', 'folder-open', 'briefcase', 'archive', 'book',
    'clipboard', 'calendar', 'camera', 'chart-bar', 'cog',
];

export default function CategoryModal({
    visible,
    onClose,
    onSave,
    initialCategory = null
}) {
    const { theme } = useTheme();
    const styles = useMemo(() => getCategoryModalStyles(theme), [theme]);
    const { showAlert } = useAlert();

    const [name, setName] = useState('');
    const [color, setColor] = useState('#3498db');
    const [icon, setIcon] = useState('file');

    // Initialiser les valeurs si on édite une catégorie
    useEffect(() => {
        if (initialCategory) {
            setName(initialCategory.name || '');
            setColor(initialCategory.color || '#3498db');
            setIcon(initialCategory.icon || 'file');
        } else {
            // Reset pour nouvelle catégorie
            setName('');
            setColor('#3498db');
            setIcon('file');
        }
    }, [initialCategory, visible]);

    const handleSave = () => {
        if (!name.trim()) {
            showAlert({
                title: 'Nom manquant',
                message: 'Ajoutez un nom à la catégorie.',
                buttons: [{ text: 'OK', onPress: () => { } }],
            });
            return;
        }

        onSave({
            id: initialCategory?.id,
            name: name.trim(),
            color,
            icon,
        });

        // Reset et fermer
        setName('');
        setColor('#3498db');
        setIcon('file');
        onClose();
    };

    const handleCancel = () => {
        setName('');
        setColor('#3498db');
        setIcon('file');
        onClose();
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={handleCancel}
        >
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={handleCancel}
            >
                <TouchableWithoutFeedback>
                    <View style={styles.modalContainer} onStartShouldSetResponder={() => true}>
                        <Text style={styles.modalTitle}>
                            {initialCategory ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
                        </Text>

                        {/* Nom */}
                        <Text style={styles.label}>Nom de la catégorie</Text>
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            placeholder="Ex: Procès-verbaux"
                            placeholderTextColor={theme.textTertiary}
                        />

                        {/* Couleur */}
                        <Text style={styles.label}>Couleur</Text>
                        <ColorPalettePicker
                            selectedColor={color}
                            onSelectColor={setColor}
                        />

                        {/* Icône */}
                        <Text style={styles.label}>Icône</Text>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.iconScroll}
                        >
                            {AVAILABLE_ICONS.map((iconName) => (
                                <TouchableOpacity
                                    key={iconName}
                                    style={[
                                        styles.iconButton,
                                        icon === iconName && styles.iconButtonSelected,
                                        { borderColor: color }
                                    ]}
                                    onPress={() => setIcon(iconName)}
                                >
                                    <FontAwesome
                                        name={iconName}
                                        size={24}
                                        color={icon === iconName ? color : theme.textSecondary}
                                    />
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* Aperçu */}
                        <View style={styles.previewContainer}>
                            <Text style={styles.label}>Aperçu</Text>
                            <View style={[styles.preview, { backgroundColor: color }]}>
                                <FontAwesome name={icon} size={32} color="#fff" />
                                <Text style={styles.previewText}>{name || 'Nom de la catégorie'}</Text>
                            </View>
                        </View>

                        {/* Boutons */}
                        <View style={styles.buttonContainer}>
                            <TouchableOpacity
                                style={[styles.button, styles.cancelButton]}
                                onPress={handleCancel}
                            >
                                <Text style={styles.cancelButtonText}>Annuler</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.button, styles.saveButton, { backgroundColor: theme.primary }]}
                                onPress={handleSave}
                            >
                                <Text style={styles.saveButtonText}>Enregistrer</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </TouchableOpacity>
        </Modal>
    );
}
