import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { format } from 'date-fns';
import { API_BASE_URL } from '../../config';
import { processCalendarData, getItemsForDate } from '../../utils/calendarAlgo';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

export default function GlobalCalendarView({ userId }) {
  const { theme } = useTheme();
  const styles = useMemo(() => getStyles(theme), [theme]);
  const [markedDates, setMarkedDates] = useState({});
  const [rawEvents, setRawEvents] = useState({ presences: [], events: [] });
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dayDetails, setDayDetails] = useState({ presences: [], events: [] });
  const [loading, setLoading] = useState(false);

  const fetchGlobalData = async () => {
    setLoading(true);
    try {
      // On récupère large (ex: 3 mois) ou on gère via onMonthChange
      const start = '2025-01-01'; // À rendre dynamique selon le mois affiché
      const end = '2025-12-31';

      const res = await fetch(`${API_BASE_URL}/calendar/get_global.php?start=${start}&end=${end}`);
      const json = await res.json();

      if (json.success) {
        const { markedDates: md, coloredPresences } = processCalendarData(json.data.presences, json.data.events);
        setMarkedDates(md);
        // On stocke les données brutes (mais avec les couleurs assignées) pour l'affichage détail
        setRawEvents({ presences: coloredPresences, events: json.data.events });

        // Mettre à jour les détails du jour sélectionné
        const details = getItemsForDate(selectedDate, { presences: coloredPresences, events: json.data.events });
        setDayDetails(details);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGlobalData(); }, []);

  const onDayPress = (day) => {
    setSelectedDate(day.dateString);
    const details = getItemsForDate(day.dateString, rawEvents);
    setDayDetails(details);
  };

  return (
    <View style={styles.container}>
      <Calendar
        theme={{
          calendarBackground: theme.background,
          textSectionTitleColor: theme.textSecondary,
          dayTextColor: theme.text,
          todayTextColor: theme.primary,
          selectedDayBackgroundColor: theme.primary,
          monthTextColor: theme.text,
          arrowColor: theme.primary,
          textDisabledColor: theme.textTertiary,
        }}
        markingType={'multi-period'}
        markedDates={{
          ...markedDates,
          [selectedDate]: {
            ...(markedDates[selectedDate] || {}),
            selected: true,
            selectedColor: theme.surface // Selection visuelle
          }
        }}
        onDayPress={onDayPress}
      />

      <View style={styles.detailsHeader}>
        <Text style={styles.detailsTitle}>Détails du {selectedDate}</Text>
      </View>

      <ScrollView style={styles.detailsContainer}>
        {loading && <ActivityIndicator color={theme.primary} />}

        {/* Events Section */}
        {dayDetails.events.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Événements</Text>
            {dayDetails.events.map((evt, index) => (
              <View key={index} style={[styles.itemCard, { borderLeftColor: theme.events }]}>
                <Text style={styles.itemTitle}>{evt.title}</Text>
                <Text style={styles.itemSub}>{evt.location}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Presences Section */}
        {dayDetails.presences.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Présences ({dayDetails.presences.length})</Text>
            {dayDetails.presences.map((p, index) => (
              <View key={index} style={[styles.itemCard, { borderLeftColor: p.color }]}>
                <View style={styles.row}>
                  <FontAwesome name="user" size={14} color={p.color} style={{ marginRight: 5 }} />
                  <Text style={styles.itemTitle}>{p.first_name} {p.last_name}</Text>
                </View>
                <Text style={styles.itemSub}>Du {format(new Date(p.start_date), 'dd/MM')} au {format(new Date(p.end_date), 'dd/MM')}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>Aucune présence ce jour.</Text>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}


