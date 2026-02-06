import { Stack } from 'expo-router';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { AlertProvider } from '../context/AlertProvider';

function RootLayoutNav() {
  const { theme } = useTheme();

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
    <ThemeProvider>
      <AlertProvider>
        <RootLayoutNav />
      </AlertProvider>
    </ThemeProvider>
  );
}