import React, { createContext, useState, useEffect, useContext } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { themes } from '../style/themes';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const systemColorScheme = useColorScheme();
    const [themePreference, setThemePreference] = useState('system');
    const [activeTheme, setActiveTheme] = useState('dark'); // Default fallback

    // Load saved preferences on mount
    useEffect(() => {
        const loadPreferences = async () => {
            try {
                const savedTheme = await AsyncStorage.getItem('themePreference');

                if (savedTheme) {
                    setThemePreference(savedTheme);
                }
            } catch (error) {
                console.error('Failed to load preferences:', error);
            }
        };
        loadPreferences();
    }, []);

    // Update active theme when preference or system theme changes
    useEffect(() => {
        if (themePreference === 'system') {
            setActiveTheme(systemColorScheme === 'dark' ? 'dark' : 'light');
        } else {
            setActiveTheme(themePreference);
        }
    }, [themePreference, systemColorScheme]);

    const setTheme = async (newTheme) => {
        setThemePreference(newTheme);
        try {
            await AsyncStorage.setItem('themePreference', newTheme);
        } catch (error) {
            console.error('Failed to save theme preference:', error);
        }
    };



    const value = {
        theme: themes[activeTheme],
        themeName: activeTheme,
        themePreference,
        setTheme,
        isDark: activeTheme === 'dark',
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
