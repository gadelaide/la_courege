import React from 'react';
import { View, Text, TouchableOpacity, Modal, Pressable, StyleSheet, TouchableWithoutFeedback } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function MessageActionModal({ visible, onClose, message, onReply, onCopy, onDelete, isMine }) {
    const { theme } = useTheme();
    const styles = getStyles(theme);

    if (!visible) return null;

    return (
        <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
            <Pressable
                style={styles.overlay}
                onPress={onClose}
            >
                <TouchableWithoutFeedback>
                    <View style={[styles.modalContent, { backgroundColor: theme.surface, shadowColor: theme.shadowColor }]}>
                        {/* Option: Répondre */}
                        <TouchableOpacity onPress={onReply} style={styles.option}>
                            <Text style={{ color: theme.primary, fontWeight: 'bold', fontSize: theme.typography.fontSize.base }}>Répondre</Text>
                        </TouchableOpacity>

                        {/* Option: Copier */}
                        <TouchableOpacity onPress={onCopy} style={styles.option}>
                            <Text style={{ color: theme.text, fontSize: theme.typography.fontSize.base }}>Copier</Text>
                        </TouchableOpacity>

                        {/* Option: Supprimer (si c'est notre message) */}
                        {isMine && (
                            <TouchableOpacity onPress={onDelete} style={styles.option}>
                                <Text style={{ color: theme.buttonDelete, fontSize: theme.typography.fontSize.base }}>Supprimer</Text>
                            </TouchableOpacity>
                        )}

                        <View style={[styles.separator, { backgroundColor: theme.border }]} />

                        <TouchableOpacity onPress={onClose} style={styles.option}>
                            <Text style={{ color: theme.textSecondary, textAlign: 'center', fontSize: theme.typography.fontSize.base }}>Annuler</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableWithoutFeedback>
            </Pressable>
        </Modal>
    );
}

const getStyles = (theme) => StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        padding: 40,
    },
    modalContent: {
        borderRadius: 12,
        padding: 20,
        elevation: 5,
        shadowColor: theme.shadowColor,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    option: {
        paddingVertical: 15,
        alignItems: 'center',
    },
    separator: {
        height: 1,
        width: '100%',
        marginVertical: 5,
    }
});
