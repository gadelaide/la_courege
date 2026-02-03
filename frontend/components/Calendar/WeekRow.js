import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { format, addDays, isSameDay, isToday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { getPresenceLayoutInWeek } from '../../utils/calendarAlgo';
import { useTheme } from '../../context/ThemeContext';

import { getWeekRowStyles } from '../../style/calendar.style';

const ROW_HEIGHT = 24;
const HEADER_HEIGHT = 24; // Plus compact sans le nom du jour
const EVENT_DOT_SIZE = 6;

export default function WeekRow({ weekStart, presences, events, onPressDate, onPressPresence }) {
  const { theme } = useTheme();
  const styles = useMemo(() => getWeekRowStyles(theme), [theme]);
  const days = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  const visiblePresences = presences
    .map(p => {
      const layout = getPresenceLayoutInWeek(p, weekStart);
      if (!layout) return null;
      return { ...p, layout };
    })
    .filter(Boolean);

  const maxTrackIndex = visiblePresences.reduce((max, p) => Math.max(max, p.trackIndex), -1);
  const contentHeight = Math.max((maxTrackIndex + 1) * ROW_HEIGHT + 10, 20);

  return (
    <View style={styles.container}>
      {/* Grille de fond (Lignes verticales) */}
      <View style={StyleSheet.absoluteFill}>
        <View style={{ flexDirection: 'row', height: '100%' }}>
          {days.map((_, i) => <View key={i} style={styles.bgColumn} />)}
        </View>
      </View>

      {/* En-tête des Numéros */}
      <View style={styles.gridContainer}>
        {days.map((day, index) => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const dayEvents = events[dateKey] || [];
          const isCurrentDay = isToday(day);

          return (
            <TouchableOpacity
              key={index}
              style={styles.dayColumn}
              onPress={() => onPressDate(dateKey)}
              activeOpacity={0.7}
            >
              <View style={[styles.dayCircle, isCurrentDay && styles.todayCircle]}>
                <Text style={[styles.dayText, isCurrentDay && styles.todayText]}>
                  {format(day, 'dd', { locale: fr })}
                </Text>
              </View>

              {/* Dots */}
              <View style={styles.dotsContainer}>
                {dayEvents.map((e, i) => (
                  <View
                    key={i}
                    style={[
                      styles.dot,
                      { backgroundColor: e.type === 'task' ? theme.tasks : (e.type === 'birthday' ? theme.birthdays : theme.events) }
                    ]}
                  />
                ))}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Présences */}
      <View style={[styles.presencesLayer, { height: contentHeight }]}>
        {visiblePresences.map((p) => (
          <TouchableOpacity
            key={p.id}
            onPress={() => onPressPresence(p)}
            style={[
              styles.presenceBar,
              {
                top: p.trackIndex * ROW_HEIGHT,
                left: `${p.layout.leftPercent}%`,
                width: `${p.layout.widthPercent}%`,
                backgroundColor: p.color,
                borderTopLeftRadius: p.layout.isStart ? 4 : 0,
                borderBottomLeftRadius: p.layout.isStart ? 4 : 0,
                borderTopRightRadius: p.layout.isEnd ? 4 : 0,
                borderBottomRightRadius: p.layout.isEnd ? 4 : 0,
              }
            ]}
          >
            {(p.layout.isStart || p.layout.leftPercent === 0) && (
              <Text style={styles.barLabel} numberOfLines={1}>
                {p.first_name || p.last_name ? `${p.first_name || ''} ${p.last_name || ''}`.trim() : p.pseudo}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
