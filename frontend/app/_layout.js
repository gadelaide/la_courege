import { Stack } from 'expo-router';
import { ThemeProvider as CustomThemeProvider, useTheme } from '../context/ThemeContext';
import { AlertProvider } from '../context/AlertProvider';
import { useEffect } from 'react';
import { usePushNotifications } from '../utils/usePushNotifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

function RootLayoutNav() {
  const { theme } = useTheme();
  const { expoPushToken, notification } = usePushNotifications();

  useEffect(() => {
    const syncPushToken = async () => {
      if (expoPushToken) {
        const userId = await AsyncStorage.getItem('userId');
        if (userId) {
          try {
            await fetch(`${API_BASE_URL}/users/settings/update`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                user_id: userId,
                push_token: expoPushToken
              }),
            });
            console.log("Push Token synced with backend");
          } catch (error) {
            console.error("Error syncing push token:", error);
          }
        }
      }
    };

    syncPushToken();
  }, [expoPushToken]);

  return (
    <Stack
      screenOptions={{
        // Style global du header pour l'application
        headerShown: false,
        headerStyle: { backgroundColor: theme.headerBackground },
        headerTintColor: theme.headerText,
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      {/* Navigation principale par onglets (Tabs) */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      {/* Écran de connexion */}
      <Stack.Screen name="login" options={{ title: 'Connexion', headerShown: false }} />

      {/* --- SECTION PROCÉDURES --- */}
      <Stack.Screen
        name="procedures/display"
        options={{ title: 'Procédure détaillée', headerShown: true }}
      />
      <Stack.Screen
        name="procedures/edit"
        options={{ title: 'Modifier la procédure', presentation: 'modal', headerShown: true }}
      />
      <Stack.Screen
        name="procedures/add"
        options={{ title: 'Ajouter une procédure', presentation: 'modal', headerShown: true }}
      />

      {/* --- SECTION ANNONCES --- */}
      <Stack.Screen
        name="announcements/display"
        options={{ title: 'Annonce', headerShown: true }}
      />
      <Stack.Screen
        name="announcements/edit"
        options={{ title: 'Modifier l\'annonce', presentation: 'modal', headerShown: true }}
      />
      <Stack.Screen
        name="announcements/add"
        options={{ title: 'Ajouter une annonce', presentation: 'modal', headerShown: true }}
      />

      {/* --- SECTION CALENDRIER --- */}
      <Stack.Screen
        name="calendar/add_presence"
        options={{ title: 'Nouvelle présence', presentation: 'modal', headerShown: true }}
      />
      <Stack.Screen
        name="calendar/edit_presence"
        options={{ title: 'Modifier la présence', presentation: 'modal', headerShown: true }}
      />
      <Stack.Screen
        name="calendar/add_event"
        options={{ title: 'Nouvel événement', presentation: 'modal', headerShown: true }}
      />
      <Stack.Screen
        name="calendar/edit_event"
        options={{ title: 'Modifier l\'événement', presentation: 'modal', headerShown: true }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <CustomThemeProvider>
      <AlertProvider>
        <RootLayoutNav />
      </AlertProvider>
    </CustomThemeProvider>
  );
}