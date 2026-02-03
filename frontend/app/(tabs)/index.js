import React, { useEffect, useState, useMemo } from 'react';
import { ScrollView, Text, TouchableOpacity, Dimensions, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { getHomeStyles } from '../../style/home.style';
import { TopSpacer } from '../../components/GenericComponents';
import { useTheme } from '../../context/ThemeContext';

export default function HomeScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getHomeStyles(theme), [theme]);
  const [userId, setUserId] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const id = await AsyncStorage.getItem('userId');
        const fname = await AsyncStorage.getItem('userFirstName');
        const role = await AsyncStorage.getItem('userRole');
        setUserId(id);
        setFirstName(fname || '');
        setIsAdmin(role === 'admin');
        if (!id) router.replace('/login');
      } catch (error) {
        console.error("Erreur lors de la récupération des données utilisateur:", error);
        router.replace('/login');
      }
    };
    loadUserData();
  }, [router]);

  const sections = [
    { key: 'calendar', label: 'Calendrier', icon: 'calendar' },
    { key: 'announcements', label: 'Annonces', icon: 'bullhorn' },
    { key: 'messages', label: 'Messages', icon: 'envelope' },
    { key: 'tasks', label: 'Tâches', icon: 'tasks' },
    { key: 'documents', label: 'Documents', icon: 'file' },
    { key: 'procedures', label: 'Procédures', icon: 'list-alt' },
    { key: 'settings', label: 'Paramètres', icon: 'cog' },
  ];

  if (isAdmin) {
    sections.push({ key: 'feedbacks', label: 'Feedbacks', icon: 'comments' });
  }

  const handlePress = (key) => router.push(`/(tabs)/${key}`);

  const handleLogout = async () => {
    try {
      // Supprimer toutes les clés liées à l'utilisateur pour une déconnexion propre
      await AsyncStorage.removeItem('userId');
      await AsyncStorage.removeItem('userFirstName');
      await AsyncStorage.removeItem('userLastName');
      await AsyncStorage.removeItem('userPseudo');
      router.replace('/login');
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  const getSectionColor = (key) => {
    switch (key) {
      case 'calendar': return theme.events;
      case 'announcements': return theme.announcements;
      case 'tasks': return theme.tasks;
      case 'documents': return theme.documents;
      case 'procedures': return theme.procedures;
      case 'feedbacks': return theme.feedbacks;
      case 'settings': return theme.textSecondary;
      default: return theme.primary;
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <TopSpacer />

      <View style={styles.header}>
        <Text style={styles.welcomeText}>Bonjour,</Text>
        <Text style={styles.userNameText}>{firstName || 'l\'ami'}</Text>
      </View>

      <View style={styles.grid}>
        {sections.map((section) => (
          <TouchableOpacity
            key={section.key}
            style={styles.card}
            onPress={() => handlePress(section.key)}
            activeOpacity={0.7}
          >
            <View style={styles.cardIconContainer}>
              <FontAwesome name={section.icon} size={28} color={getSectionColor(section.key)} />
            </View>
            <Text style={styles.cardText}>{section.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Déconnexion</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

