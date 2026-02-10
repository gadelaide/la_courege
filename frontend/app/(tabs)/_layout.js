import React, { useState, useEffect } from 'react';
import { Tabs } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function TabLayout() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('userRole').then(role => {
      setIsAdmin(role === 'admin');
    });
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false, // On cache le header par défaut sur les écrans des onglets
        tabBarActiveTintColor: '#1e88e5',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          //backgroundColor: '#121212',
          //borderTopColor: '#333',
          display: 'none',
        },
      }}
    >
      <Tabs.Screen
        name="index" // Fichier: (tabs)/index.js
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => <FontAwesome name="home" size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="calendar" // Fichier: (tabs)/calendar.js
        options={{
          title: 'Calendrier',
          tabBarIcon: ({ color }) => <FontAwesome name="calendar" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="announcements" // Fichier: (tabs)/announcements.js
        options={{
          title: 'Annonces',
          tabBarIcon: ({ color }) => <FontAwesome name="bullhorn" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="messages" // Fichier: (tabs)/messages.js
        options={{
          title: 'Messages',
          tabBarIcon: ({ color }) => <FontAwesome name="envelope" size={24} color={color} />,
        }}
      />

      {isAdmin && (
        <Tabs.Screen
          name="feedbacks"
          options={{
            title: 'Feedbacks',
            tabBarIcon: ({ color }) => <FontAwesome name="comments" size={24} color={color} />,
          }}
        />
      )}

      {/* Tu pourras ajouter les autres onglets ici plus tard si besoin */}

      {/* Cacher les onglets existants mais non définis dans le menu pour éviter les erreurs expo-router */}
      <Tabs.Screen name="tasks" options={{ href: null }} />
      <Tabs.Screen name="documents" options={{ href: null }} />
      <Tabs.Screen name="procedures" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}
