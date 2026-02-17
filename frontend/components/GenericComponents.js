import React from 'react';
import { View, StyleSheet, Platform, StatusBar } from 'react-native';

export const TopSpacer = () => {
    if (Platform.OS === 'web') return null;
    return <View style={styles.spacer} />;
};

const styles = StyleSheet.create({
    spacer: {
        height: Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 20,
        width: '100%',
    },
});
