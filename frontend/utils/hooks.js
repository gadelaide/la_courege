import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Custom hook to get the current user ID from AsyncStorage
 * @returns {string|null} The user ID or null if not yet loaded
 */
export function useUserId() {
    const [userId, setUserId] = useState(null);

    useEffect(() => {
        AsyncStorage.getItem('userId').then(setUserId);
    }, []);

    return userId;
}
