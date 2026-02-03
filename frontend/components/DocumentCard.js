import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getDocumentCardStyles } from '../style/documents.style';

// Fonction pour obtenir l'icône basée sur l'extension du fichier
const getFileIcon = (extension) => {
    const ext = extension?.toLowerCase();

    // Documents
    if (['pdf'].includes(ext)) return 'file-pdf-o';
    if (['doc', 'docx', 'txt', 'odt', 'rtf'].includes(ext)) return 'file-text-o';
    if (['xls', 'xlsx', 'ods', 'csv'].includes(ext)) return 'file-excel-o';
    if (['ppt', 'pptx', 'odp'].includes(ext)) return 'file-powerpoint-o';

    // Images
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return 'file-image-o';

    // Archives
    if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'file-archive-o';

    // Vidéo
    if (['mp4', 'avi', 'mov', 'webm'].includes(ext)) return 'file-video-o';

    // Audio
    if (['mp3'].includes(ext)) return 'file-audio-o';

    // Par défaut
    return 'file-o';
};

export default function DocumentCard({ document, onPress, onOpenMenu }) {
    const { theme } = useTheme();
    const styles = useMemo(() => getDocumentCardStyles(theme), [theme]);

    const fileIcon = getFileIcon(document.file_extension);

    return (
        <TouchableOpacity style={styles.card} onPress={onPress}>
            <View style={styles.iconContainer}>
                <FontAwesome name={fileIcon} size={36} color={theme.primary} />
            </View>
            <View style={styles.content}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                    {document.original_filename}
                </Text>
                <Text style={styles.cardInfo}>
                    {document.file_size_formatted || formatFileSize(document.file_size)}
                </Text>
                <Text style={styles.cardInfo}>
                    {document.category_name}
                </Text>
                <Text style={styles.metadata}>
                    <FontAwesome name="user" size={12} /> {document.author_name} •{' '}
                    <FontAwesome name="calendar" size={12} /> {formatDate(document.uploaded_at)}
                </Text>
            </View>
            <TouchableOpacity onPress={onOpenMenu} style={styles.menuButton}>
                <FontAwesome name="ellipsis-v" size={20} color={theme.text} />
            </TouchableOpacity>
        </TouchableOpacity>
    );
}

// Fonction helper pour formater la taille
function formatFileSize(bytes) {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}

// Fonction helper pour formater la date
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
