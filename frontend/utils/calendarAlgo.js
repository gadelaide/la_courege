import { 
  eachDayOfInterval, 
  isSameDay, 
  isWithinInterval, 
  parseISO, 
  format, 
  startOfWeek, 
  endOfWeek, 
  eachWeekOfInterval,
  addDays,
  differenceInCalendarDays,
  min,
  max
} from 'date-fns';
import { fr } from 'date-fns/locale';
// Import de l'utilitaire de couleur pour la conversion
import { decimalToHex } from './colorUtils'; 

// Suppression de la palette COLORS statique
// const COLORS = ['#E57373', '#BA68C8', '#64B5F6', '#4DB6AC', '#FFF176', '#FFB74D', '#A1887F', '#90A4AE'];

/**
 * 1. Prépare les données : Trie et assigne un "étage" (trackIndex) pour éviter les collisions.
 *    -> INCLUS: Utilisation de la couleur utilisateur pour les présences.
 */
export const processCalendarData = (presences, events) => {
  // Trier par date de début, puis par longueur (les plus longues d'abord pour optimiser l'espace)
  let sortedPresences = [...presences].sort((a, b) => {
    const dateDiff = new Date(a.start_date) - new Date(b.start_date);
    if (dateDiff !== 0) return dateDiff;
    return new Date(b.end_date) - new Date(a.end_date);
  });

  // Algorithme de "Bin Packing" simplifié (Graph Coloring)
  let tracks = []; 

  const processedPresences = sortedPresences.map((p) => {
    const startDate = parseISO(p.start_date);
    const endDate = parseISO(p.end_date);
    let assignedTrack = -1;

    // Trouver la première piste libre
    for (let i = 0; i < tracks.length; i++) {
      if (tracks[i] < startDate) {
        assignedTrack = i;
        break;
      }
    }

    // Si pas de piste libre, on en crée une
    if (assignedTrack === -1) {
      assignedTrack = tracks.length;
      tracks.push(endDate);
    } else {
      tracks[assignedTrack] = endDate;
    }
    
    // --- CHANGEMENT CRITIQUE ICI ---
    // Utiliser la couleur de l'utilisateur stockée dans la BDD, convertie en Hex
    const userColorHex = decimalToHex(p.user_color); 

    return {
      ...p,
      startDateObj: startDate,
      endDateObj: endDate,
      trackIndex: assignedTrack,
      // La couleur est désormais issue de la BDD et convertie
      color: userColorHex 
    };
  });

  // Pour les événements, on les indexe simplement par date pour un accès rapide
  const processedEvents = {};
  events.forEach(e => {
      const days = eachDayOfInterval({ start: parseISO(e.start_date), end: parseISO(e.end_date) });
      days.forEach(d => {
          const key = format(d, 'yyyy-MM-dd');
          if (!processedEvents[key]) processedEvents[key] = [];
          processedEvents[key].push(e);
      });
  });

  return { presences: processedPresences, events: processedEvents, maxTracks: tracks.length };
};

/**
 * 2. Génère la liste des semaines à afficher pour une période donnée (inchangé)
 */
export const getWeeksToRender = (startDateStr, endDateStr) => {
  const start = startOfWeek(parseISO(startDateStr), { weekStartsOn: 1 }); // Lundi
  const end = endOfWeek(parseISO(endDateStr), { weekStartsOn: 1 });

  return eachWeekOfInterval({ start, end }, { weekStartsOn: 1 });
};

/**
 * 3. Calcule la position d'une présence DANS une semaine spécifique (Géométrie) (inchangé)
 */
export const getPresenceLayoutInWeek = (presence, weekStart) => {
    const weekEnd = addDays(weekStart, 6);
    
    if (presence.endDateObj < weekStart || presence.startDateObj > weekEnd) {
        return null;
    }

    const visibleStart = max([presence.startDateObj, weekStart]);
    const visibleEnd = min([presence.endDateObj, weekEnd]);

    const startIndex = differenceInCalendarDays(visibleStart, weekStart);
    const durationDays = differenceInCalendarDays(visibleEnd, visibleStart) + 1;

    return {
        leftPercent: (startIndex / 7) * 100,
        widthPercent: (durationDays / 7) * 100,
        isStart: isSameDay(visibleStart, presence.startDateObj), 
        isEnd: isSameDay(visibleEnd, presence.endDateObj)
    };
};
