import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { FontAwesome } from '@expo/vector-icons';
import { getProcedureCardStyles } from '../style/procedures.style';

export default function ProcedureCard({ procedure, onPress }) {
  const { theme } = useTheme();
  const styles = useMemo(() => getProcedureCardStyles(theme), [theme]);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.iconContainer}>
        <FontAwesome name="file-text" size={24} color={theme.primary} />
      </View>
      <View style={styles.content}>
        <Text style={styles.cardTitle}>{procedure.title}</Text>
        <Text style={styles.cardDescription} numberOfLines={2}>
          {procedure.description}
        </Text>
      </View>
      <FontAwesome name="chevron-right" size={16} color={theme.borderDark} />
    </TouchableOpacity>
  );
}
