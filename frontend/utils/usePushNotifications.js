import { useState, useEffect, useRef } from 'react';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

async function registerForPushNotificationsAsync() {
    // Dans Expo SDK 54+, les notifications push sur Android ne sont plus supportées dans Expo Go.
    // L'utilisateur doit utiliser un "development build".
    if (Platform.OS === 'android' && Constants.executionEnvironment === 'storeClient') {
        console.warn('Expo Go does not support push notifications on Android with SDK 54+. Use a development build.');
        return;
    }

    let token;

    if (Platform.OS === 'android') {
        try {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
        } catch (e) {
            console.error("Error setting notification channel:", e);
        }
    }

    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.log('Permission pour les notifications non accordée.');
            return;
        }

        const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;

        // Si pas de projectId (développement local sans EAS), on essaie sans l'option projectId
        try {
            if (projectId) {
                token = await Notifications.getExpoPushTokenAsync({ projectId });
            } else {
                token = await Notifications.getExpoPushTokenAsync();
            }
            console.log("Expo Push Token:", token.data);
        } catch (e) {
            console.error("Erreur récupération token:", e);
        }

    } else {
        console.log('Les notifications push ne fonctionnent que sur un appareil physique.');
    }

    return token?.data;
}

export function usePushNotifications() {
    const [expoPushToken, setExpoPushToken] = useState('');
    const [notification, setNotification] = useState(false);
    const notificationListener = useRef();
    const responseListener = useRef();

    useEffect(() => {
        registerForPushNotificationsAsync().then(token => setExpoPushToken(token));

        notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
            setNotification(notification);
        });

        responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
            console.log('Notification cliquée:', response);
        });

        return () => {
            if (notificationListener.current) {
                notificationListener.current.remove();
            }
            if (responseListener.current) {
                responseListener.current.remove();
            }
        };
    }, []);

    return {
        expoPushToken,
        notification
    };
}
