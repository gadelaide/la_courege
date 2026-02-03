import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';

// Components
import MyPresencesList from '../../components/Calendar/MyPresencesList';
import CustomCalendarView from '../../components/Calendar/CustomCalendarView';
import { TopSpacer } from '../../components/GenericComponents';
import FAB from '../../components/FAB';
import BackToHomeButton from '../../components/BackToHomeButton';
import { getCalendarStyles } from '../../style/calendar.style';

export default function CalendarScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getCalendarStyles(theme), [theme]);
  const [activeTab, setActiveTab] = useState('global'); // 'global' or 'mine'
  const [userId, setUserId] = useState(null);

  // FAB Animation
  const [fabOpen, setFabOpen] = useState(false);
  const [animation] = useState(new Animated.Value(0));

  useEffect(() => {
    AsyncStorage.getItem('userId').then(setUserId);
  }, []);

  const toggleFab = () => {
    const toValue = fabOpen ? 0 : 1;
    Animated.timing(animation, {
      toValue,
      duration: 200,
      useNativeDriver: true,
    }).start();
    setFabOpen(!fabOpen);
  };

  const fabStyle = {
    transform: [
      { scale: animation },
      {
        translateY: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -70], // Monte les petits boutons
        }),
      },
    ],
    opacity: animation,
  };

  return (
    <View style={styles.container}>
      <TopSpacer />
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <BackToHomeButton />
          <Text style={styles.headerTitle}>Calendrier</Text>
        </View>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'global' && styles.activeTab]}
            onPress={() => setActiveTab('global')}
          >
            <Text style={[styles.tabText, activeTab === 'global' && styles.activeTabText]}>
              Global
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'mine' && styles.activeTab]}
            onPress={() => setActiveTab('mine')}
          >
            <Text style={[styles.tabText, activeTab === 'mine' && styles.activeTabText]}>
              Mes présences
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      {/* Content */}
      <View style={styles.content}>
        {activeTab === 'mine' ? (
          <MyPresencesList userId={userId} />
        ) : (
          <CustomCalendarView userId={userId} />
        )}
      </View>

      {/* FAB System */}
      {fabOpen && (
        <TouchableOpacity style={styles.overlay} onPress={toggleFab} activeOpacity={1} />
      )}

      {/* Boutons Actions Secondaires */}
      <View style={styles.fabContainer}>
        <Animated.View style={[styles.miniFabContainer, fabStyle]}>
          <TouchableOpacity
            style={[styles.miniFab, { backgroundColor: theme.events }]}
            onPress={() => { toggleFab(); router.push('/calendar/add_event'); }}
          >
            <FontAwesome name="star" size={20} color="#fff" />
            <View style={styles.labelTag}><Text style={styles.labelText}>Événement</Text></View>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View style={[styles.miniFabContainer, fabStyle, { transform: [{ scale: animation }, { translateY: animation.interpolate({ inputRange: [0, 1], outputRange: [20, -130] }) }] }]}>
          <TouchableOpacity
            style={[styles.miniFab, { backgroundColor: theme.presences }]}
            onPress={() => { toggleFab(); router.push('/calendar/add_presence'); }}
          >
            <FontAwesome name="user-plus" size={20} color="#fff" />
            <View style={styles.labelTag}><Text style={styles.labelText}>Présence</Text></View>
          </TouchableOpacity>
        </Animated.View>

        {/* Main FAB */}
        <TouchableOpacity style={styles.fab} onPress={toggleFab}>
          <FontAwesome name={fabOpen ? "times" : "plus"} size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
