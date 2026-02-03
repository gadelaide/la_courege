import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, ScrollView } from 'react-native';
import { hexToDecimal, decimalToHex } from '../utils/colorUtils';
import { useTheme } from '../context/ThemeContext';
import { PALETTE } from '../constants/colors';
import { FontAwesome } from '@expo/vector-icons';

// Palette de couleurs pour le sélecteur
// Note: 40 couleurs distinctes pour permettre un meilleur choix personnel
export default function ColorPalettePicker({
  selectedColor,
  onSelectColor,
  isModal = false,
  visible = false,
  onClose = () => { },
  title = "Choisir une couleur"
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => getStyles(theme), [theme]);

  const content = (
    <View style={isModal ? styles.modalContent : styles.container}>
      {isModal && <Text style={styles.modalTitle}>{title}</Text>}
      <ScrollView
        horizontal={!isModal}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={isModal ? styles.modalGrid : styles.colorGrid}
      >
        {PALETTE.map((color, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.colorChoice,
              { backgroundColor: color },
              selectedColor === color && styles.selectedColor,
            ]}
            onPress={() => {
              onSelectColor(color);
              if (isModal) onClose();
            }}
          >
            {selectedColor === color && (
              <FontAwesome name="check" size={14} color="#fff" />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isModal && (
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>Annuler</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (isModal) {
    return (
      <Modal
        animationType="fade"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={onClose}
        >
          <View onStartShouldSetResponder={() => true}>
            {content}
          </View>
        </TouchableOpacity>
      </Modal>
    );
  }

  return content;
}

const getStyles = (theme) => StyleSheet.create({
  container: {
    marginVertical: theme.spacing.sm,
  },
  colorGrid: {
    paddingVertical: theme.spacing.xs,
  },
  colorChoice: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: theme.spacing.md,
    marginBottom: theme.spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: '#fff',
    transform: [{ scale: 1.1 }],
    ...theme.shadows.md,
  },
  // Modal specific
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  modalContent: {
    backgroundColor: theme.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    width: '100%',
    maxWidth: 400,
    ...theme.shadows.lg,
  },
  modalTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.text,
    marginBottom: theme.spacing.xl,
    textAlign: 'center',
  },
  modalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  closeButton: {
    marginTop: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  closeButtonText: {
    color: theme.textSecondary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});
