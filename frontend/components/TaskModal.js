import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    Modal,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Platform,
    ScrollView,
    Alert,
    TouchableWithoutFeedback,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '../context/ThemeContext';
import { getTaskModalStyles } from '../style/tasks.style';
import { useAlert } from '../context/AlertProvider';

export default function TaskModal({
    visible,
    onClose,
    onSave,
    initialTask = null
}) {
    const { theme } = useTheme();
    const styles = useMemo(() => getTaskModalStyles(theme), [theme]);
    const { showAlert } = useAlert();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    // Initialiser les valeurs
    useEffect(() => {
        if (initialTask) {
            setTitle(initialTask.title || '');
            setDescription(initialTask.description || '');
            setDueDate(initialTask.due_date ? new Date(initialTask.due_date) : new Date());
        } else {
            setTitle('');
            setDescription('');
            setDueDate(new Date());
        }
    }, [initialTask, visible]);

    const handleSave = () => {
        if (!title.trim()) {
            showAlert({
                title: 'Titre manquant',
                message: 'Veuillez ajouter un titre',
                buttons: [{ text: 'OK', onPress: () => { } }],
            });
            return;
        }

        onSave({
            id: initialTask?.id,
            title: title.trim(),
            description: description.trim(),
            due_date: dueDate.toISOString().split('T')[0], // Format YYYY-MM-DD
        });

        onClose();
    };

    const onDateChange = (event, selectedDate) => {
        const currentDate = selectedDate || dueDate;
        setShowDatePicker(Platform.OS === 'ios');
        setDueDate(currentDate);
    };

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <TouchableWithoutFeedback>
                    <View style={styles.modalContainer} onStartShouldSetResponder={() => true}>
                        <Text style={styles.modalTitle}>
                            {initialTask ? 'Modifier la tâche' : 'Nouvelle tâche'}
                        </Text>

                        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                            {/* Titre */}
                            <Text style={styles.label}>Titre</Text>
                            <TextInput
                                style={styles.input}
                                value={title}
                                onChangeText={setTitle}
                                placeholder="Ex: Payer factures"
                                placeholderTextColor={theme.textTertiary}
                                autoFocus={!initialTask}
                            />

                            {/* Description */}
                            <Text style={styles.label}>Description (optionnel)</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                value={description}
                                onChangeText={setDescription}
                                placeholder="Détails supplémentaires..."
                                placeholderTextColor={theme.textTertiary}
                                multiline
                                numberOfLines={5}
                                textAlignVertical="top"
                            />

                            {/* Date d'échéance */}
                            <Text style={styles.label}>Date d'échéance</Text>
                            {Platform.OS === 'web' ? (
                                <input
                                    type="date"
                                    value={dueDate.toISOString().split('T')[0]} // dueDate est un objet Date
                                    onChange={(e) => e.target.value && onDateChange(null, new Date(e.target.value))}
                                    style={{
                                        padding: 12,
                                        borderRadius: 8,
                                        borderWidth: 1,
                                        borderColor: theme.border,
                                        backgroundColor: theme.surface,
                                        color: theme.text,
                                        fontSize: 16,
                                        fontFamily: 'System',
                                        width: '100%',
                                        outline: 'none',
                                        marginBottom: 16
                                    }}
                                />
                            ) : (
                                <>
                                    <TouchableOpacity
                                        style={styles.dateButton}
                                        onPress={() => setShowDatePicker(true)}
                                    >
                                        <Text style={styles.dateButtonText}>
                                            {dueDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                        </Text>
                                    </TouchableOpacity>

                                    {showDatePicker && (
                                        <DateTimePicker
                                            testID="dateTimePicker"
                                            value={dueDate}
                                            mode="date"
                                            is24Hour={true}
                                            display="default"
                                            onChange={onDateChange}
                                            textColor={theme.textPrimary}
                                        />
                                    )}
                                </>
                            )}
                        </ScrollView>

                        {/* Boutons */}
                        <View style={styles.buttonContainer}>
                            <TouchableOpacity
                                style={[styles.button, styles.cancelButton]}
                                onPress={onClose}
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
