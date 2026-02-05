import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, ActivityIndicator, Modal,
  TouchableOpacity, Alert, ScrollView, Dimensions, Pressable
} from 'react-native';
import { format, addMonths, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { API_BASE_URL } from '../../config';
import { processCalendarData, getWeeksToRender } from '../../utils/calendarAlgo';
import WeekRow from './WeekRow';
import { useTheme } from '../../context/ThemeContext';
import { useAlert } from '../../context/AlertProvider';

import { getCustomCalendarStyles } from '../../style/calendar.style';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const EVENT_TYPES = {
  event: {
    label: 'Événement',
    color: (theme) => theme.events,
    icon: 'calendar',
    showActions: true,
    showLocation: true,
    showCreator: true,
  },

  birthday: {
    label: 'Anniversaire',
    color: (theme) => theme.birthdays,
    icon: 'birthday-cake',
    showActions: false,
    showLocation: false,
    showCreator: false,
  },

  task: {
    label: 'Tâche',
    color: (theme) => theme.tasks,
    icon: 'check-square-o',
    showActions: false,
    showLocation: false,
    showCreator: false,
    footer: 'Tâche à faire',
  },
};

export default function CustomCalendarView({ userId }) {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => getCustomCalendarStyles(theme), [theme]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [weeks, setWeeks] = useState([]);
  const [presencesData, setPresencesData] = useState([]);
  const [eventsData, setEventsData] = useState({});
  const [loading, setLoading] = useState(false);
  const { showAlert } = useAlert();

  // Modale
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    // On charge large pour éviter les coupures visuelles
    const start = format(subMonths(currentMonth, 1), 'yyyy-MM-01');
    const end = format(addMonths(currentMonth, 2), 'yyyy-MM-01');

    try {
      const [calendarRes, tasksRes] = await Promise.all([
        fetch(`${API_BASE_URL}/calendar/global?start=${start}&end=${end}`),
        fetch(`${API_BASE_URL}/tasks`)
      ]);

      const json = await calendarRes.json();
      if (json.success) {
        const { presences, events } = processCalendarData(json.data.presences, json.data.events);

        // Fetch tasks
        if (tasksRes) {
          const tasksJson = await tasksRes.json();

          if (tasksJson.success && tasksJson.data) {
            // Merge tasks into events
            tasksJson.data.forEach(task => {
              if (task.due_date && task.status === 'pending') {
                const dateKey = task.due_date;
                if (!events[dateKey]) events[dateKey] = [];
                events[dateKey].push({
                  ...task,
                  type: 'task', // Marker to distinguish
                  start_date: task.due_date, // For compatibility
                });
              }
            });
          }
        }

        setPresencesData(presences);
        setEventsData(events);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [currentMonth, userId]);

  // Recharger les données quand l'écran gagne le focus (retour d'ajout/édition)
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  // Recalculer les semaines à afficher quand le mois change
  useEffect(() => {
    const startDate = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
    const endDate = format(endOfMonth(currentMonth), 'yyyy-MM-dd');
    setWeeks(getWeeksToRender(startDate, endDate));
  }, [currentMonth]);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const handlePressDate = (dateKey) => {
    const eventsOnDay = eventsData[dateKey] || [];
    setSelectedItem({ type: 'day', date: dateKey, data: eventsOnDay });
    setDetailsVisible(true);
  };

  const handlePressPresence = (presence) => {
    setSelectedItem({ type: 'presence', data: presence });
    setDetailsVisible(true);
  };

  const handleDeleteEvent = async (eventId) => {

    showAlert({
      title: 'Confirmer',
      message: 'Supprimer cet événement ?',
      buttons: [
        {
          text: 'Annuler',
          onPress: () => { },
          variant: 'cancel',
        },
        {
          text: 'Supprimer',
          variant: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${API_BASE_URL}/events/delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: eventId, user_id: userId }),
              });

              const data = await response.json();

              if (data.success) {
                setDetailsVisible(false);
                fetchData(); // Rafraîchir immédiatement
              } else {
                showAlert({
                  title: 'Erreur',
                  message: data.message,
                  buttons: [{ text: 'OK', onPress: () => { } }],
                });
              }
            } catch (e) {
              console.error('Erreur Delete Event:', e);
              showAlert({
                title: 'Erreur',
                message: 'Impossible de supprimer l’événement.',
                buttons: [{ text: 'OK', onPress: () => { } }],
              });
            }
          },
        },
      ],
    });
  };

  // Header Fixe des jours
  const renderWeekDaysHeader = () => {
    const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    return (
      <View style={styles.weekHeader}>
        {days.map((d, i) => (
          <Text key={i} style={styles.weekHeaderText}>{d}</Text>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={prevMonth} style={styles.arrowBtn}>
          <FontAwesome name="chevron-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.monthTitle}>{format(currentMonth, 'MMMM yyyy', { locale: fr })}</Text>
          <TouchableOpacity onPress={() => setCurrentMonth(new Date())} style={styles.todayBtn}>
            <Text style={styles.todayBtnText}>Aujourd'hui</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={nextMonth} style={styles.arrowBtn}>
          <FontAwesome name="chevron-right" size={20} color={theme.text} />
        </TouchableOpacity>
      </View>

      {renderWeekDaysHeader()}

      {loading && <ActivityIndicator size="small" color={theme.primary} style={{ marginTop: 5 }} />}

      <FlatList
        data={weeks}
        keyExtractor={(item) => item.toISOString()}
        renderItem={({ item }) => (
          <WeekRow
            weekStart={item}
            presences={presencesData}
            events={eventsData}
            onPressDate={handlePressDate}
            onPressPresence={handlePressPresence}
          />
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* MODALE CORRIGÉE */}
      <Modal
        visible={detailsVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailsVisible(false)}
      >
        <View style={styles.modalOverlay}>

          {/* Zone clic pour fermer */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setDetailsVisible(false)}
          />

          {/* Contenu de la modale */}
          <View style={styles.modalContent} pointerEvents="box-none">

            <ScrollView
              style={{ maxHeight: SCREEN_HEIGHT * 0.6 }}
              contentContainerStyle={{ paddingBottom: 20 }}
            >

              {/* Cas 1: présence */}
              {selectedItem?.type === 'presence' && (
                <>
                  <View style={styles.modalHeaderRow}>
                    <Text style={styles.modalTitle}>Présence</Text>
                  </View>
                  <Text style={styles.modalText}>
                    <Text style={{ fontWeight: 'bold' }}>Qui :</Text>
                    {` ${selectedItem.data.first_name} ${selectedItem.data.last_name}`}
                  </Text>
                  <Text style={styles.modalText}>
                    <Text style={{ fontWeight: 'bold' }}>Du :</Text>
                    {` ${format(new Date(selectedItem.data.start_date), 'dd/MM/yyyy')}`}
                  </Text>
                  <Text style={styles.modalText}>
                    <Text style={{ fontWeight: 'bold' }}>Au :</Text>
                    {` ${format(new Date(selectedItem.data.end_date), 'dd/MM/yyyy')}`}
                  </Text>
                  {selectedItem.data.comment ? (
                    <Text style={[styles.modalText, styles.commentBlock]}>
                      "{selectedItem.data.comment}"
                    </Text>
                  ) : null}
                </>
              )}

              {/* Cas 2: événements du jour */}
              {selectedItem?.type === 'day' && (
                <>
                  <Text style={styles.modalTitle}>
                    Le {format(new Date(selectedItem.date), 'dd MMMM yyyy', { locale: fr })}
                  </Text>

                  {selectedItem.data.length === 0 ? (
                    <Text style={styles.emptyEventText}>Aucun événement ce jour.</Text>
                  ) : (
                    selectedItem.data.map((evt, i) => {
                      const config = EVENT_TYPES[evt.type] || EVENT_TYPES.event;
                      const color = config.color(theme);

                      return (
                        <View
                          key={i}
                          style={[
                            styles.eventItem,
                            { borderLeftColor: color, backgroundColor: color + '20' },
                          ]}
                        >
                          {/* Header */}
                          <View style={styles.eventHeader}>
                            {config.icon && (
                              <FontAwesome
                                name={config.icon}
                                size={18}
                                color={color}
                                style={{ marginRight: 8, marginTop: 2 }}
                              />
                            )}

                            <Text style={styles.eventTitle}>{evt.title}</Text>

                            {config.showActions && userId == evt.created_by && (
                              <View style={styles.actionIcons}>
                                <TouchableOpacity
                                  onPress={() => {
                                    setDetailsVisible(false);
                                    router.push(`/calendar/edit_event?id=${evt.id}`);
                                  }}
                                  style={styles.iconBtn}
                                >
                                  <FontAwesome name="pencil" size={20} color={theme.buttonEdit} />
                                </TouchableOpacity>

                                <TouchableOpacity
                                  onPress={() => handleDeleteEvent(evt.id)}
                                  style={styles.iconBtn}
                                >
                                  <FontAwesome name="trash" size={20} color={theme.buttonDelete} />
                                </TouchableOpacity>
                              </View>
                            )}
                          </View>

                          {/* Location */}
                          {config.showLocation && evt.location && (
                            <Text style={styles.eventSub}>{evt.location}</Text>
                          )}

                          {/* Description */}
                          {evt.description && (
                            <Text style={styles.modalText}>{evt.description}</Text>
                          )}

                          {/* Creator */}
                          {config.showCreator && (
                            <Text style={styles.eventCreator}>
                              Par : {evt.first_name} {evt.last_name}
                            </Text>
                          )}

                          {/* Footer */}
                          {config.footer && (
                            <Text style={styles.taskFooter}>{config.footer}</Text>
                          )}
                        </View>
                      );
                    })
                  )}
                </>
              )}
            </ScrollView>

            <TouchableOpacity style={styles.closeBtn} onPress={() => setDetailsVisible(false)}>
              <Text style={styles.closeBtnText}>Fermer</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>
    </View>
  );
}