import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getCategoryCardStyles } from '../style/documents.style';

export default function CategoryCard({ category, onPress, onLongPress, isSelected }) {
    const { theme } = useTheme();
    const styles = useMemo(() => getCategoryCardStyles(theme, category.color, isSelected), [theme, category.color, isSelected]);

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            onLongPress={onLongPress}
        >
            <View style={styles.iconContainer}>
                <FontAwesome name={category.icon || 'file'} size={24} color="#fff" />
            </View>
            <View style={styles.content}>
                <Text style={styles.categoryName} numberOfLines={1}>
                    {category.name}
                </Text>
                <View style={styles.countBadge}>
                    <Text style={styles.countText}>{category.document_count || 0}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}
