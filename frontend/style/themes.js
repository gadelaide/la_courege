
// Design Tokens
const tokens = {
  typography: {
    fontFamily: {
      regular: 'Inter-Regular', // Placeholder for actual font loading
      medium: 'Inter-Medium',
      bold: 'Inter-Bold',
    },
    fontSize: {
      xs: 12,
      sm: 14,
      base: 16,
      lg: 18,
      xl: 20,
      xl2: 24,
      xl3: 30,
      xl4: 36,
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
    fontWeight: {
      light: '300',
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
  },
  spacing: {
    none: 0,
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 24,
    xl: 32,
    xl2: 48,
    xl3: 64,
    xl4: 96,
  },
  borderRadius: {
    none: 0,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  shadows: {
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 3,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 6,
    },
  },
};

export const themes = {
  light: {
    ...tokens,
    // Backgrounds
    background: '#F8F9FA',           // Main app background (slightly grey for contrast)
    surface: '#FFFFFF',               // Cards, modals, containers
    cardBackground: '#FFFFFF',        // Using white for cards on grey background
    unreadCardBackground: 'rgba(30, 136, 229, 0.08)', // subtle primary tint for unread items
    inputBackground: '#F1F3F5',       // Subtle grey for inputs
    headerBackground: '#FFFFFF',      // White header for modern look

    // Text colors
    text: '#121212',                  // Primary text
    textSecondary: '#666666',         // Secondary text, labels
    textTertiary: '#888888',          // Tertiary text, placeholders
    headerText: '#121212',            // Text on header

    // Border colors
    border: '#e0e0e0',                // Standard borders
    borderLight: '#f0f0f0',           // Subtle borders
    borderDark: '#cccccc',            // Emphasized borders

    // Semantic colors
    primary: '#1e88e5',               // Primary brand color
    error: '#d32f2f',                 // Error states, delete actions
    success: '#388e3c',               // Success states, confirmations
    warning: '#f57c00',               // Warning states
    info: '#0288d1',                  // Informational elements

    // Element colors
    procedures: '#1e88e5',
    tasks: '#1e88e5',
    documents: '#1e88e5',
    announcements: '#1e88e5',
    events: '#FF9800',
    presences: '#4CAF50',
    birthdays: '#ed4242',
    feedbacks: '#FFA000',
    not_read: '#ed4242',

    // Button colors
    buttonAdd: '#1e88e5',
    buttonDelete: '#ab1111ff',
    buttonEdit: '#1e88e5',
    buttonSave: '#1e88e5',
    buttonCancel: '#e53935',
    buttonClose: '#a9a9a9ff',

    // messages
    messageBackground: '#F8F9FA',

    messageMine: {
      background: '#1e88e5',
      text: '#ffffff',
      timestamp: 'rgba(255,255,255,0.7)',
    },

    messageOther: {
      background: '#ffffff',
      text: '#121212',
      timestamp: '#666666',
    },

    messageAuthor: '#1e88e5',

    messageReply: {
      author: '#1e88e5',
      background: 'rgba(0,0,0,0.05)',
      text: '#121212',
      timestamp: '#666666',
      borderLeftColor: '#1e88e5',
    },

    messageDateSeparator: {
      text: '#888888',
      line: '#e0e0e0',
    },

    // Overlay colors
    overlay: 'rgba(0, 0, 0, 0.7)',    // Modal overlays
    overlayLight: 'rgba(0, 0, 0, 0.5)',

    // Specific use cases
    shadowColor: '#000',
    disabled: '#cccccc',
    link: '#1e88e5',
    loading: '#fff',
    progressBackground: '#e0e0e0',

  },

  dark: {
    ...tokens,
    // Backgrounds
    background: '#121212',            // Main app background
    surface: '#1e1e1e',               // Cards, modals, containers
    cardBackground: '#2a2a2a',        // Alternate card background
    unreadCardBackground: 'rgba(30, 136, 229, 0.15)', // subtle primary tint for unread items
    inputBackground: '#2e2e2e',       // Form inputs
    headerBackground: '#121212',      // Header/navigation bar

    // Text colors
    text: '#ffffff',                  // Primary text
    textSecondary: '#aaaaaa',         // Secondary text, labels
    textTertiary: '#888888',          // Tertiary text, placeholders
    headerText: '#ffffff',            // Text on header

    // Border colors
    border: '#333333',                // Standard borders
    borderLight: '#2a2a2a',           // Subtle borders
    borderDark: '#444444',            // Emphasized borders

    // Semantic colors
    primary: '#1e88e5',               // Primary brand color
    error: '#e53935',                 // Error states, delete actions
    success: '#15ca1eff',               // Success states, confirmations
    warning: '#fb8c00',               // Warning states
    info: '#039be5',                  // Informational elements

    // Element colors
    procedures: '#1e88e5',
    tasks: '#1e88e5',
    documents: '#1e88e5',
    announcements: '#1e88e5',
    events: '#FF9800',
    presences: '#4CAF50',
    birthdays: '#ed4242',
    feedbacks: '#FFA000',
    not_read: '#ed4242',

    // Button colors
    buttonAdd: '#1e88e5',
    buttonDelete: '#a11414ff',
    buttonEdit: '#1e88e5',
    buttonSave: '#1e88e5',
    buttonCancel: '#e53935',
    buttonClose: '#a9a9a9ff',

    // messages
    messageBackground: '#121212',

    messageMine: {
      background: '#1e88e5',
      text: '#ffffff',
      timestamp: 'rgba(255,255,255,0.7)',
    },

    messageOther: {
      background: '#1e1e1e',
      text: '#ffffff',
      timestamp: '#aaaaaa',
    },

    messageAuthor: '#42a5f5',

    messageReply: {
      author: '#42a5f5',
      background: 'rgba(255,255,255,0.08)',
      text: '#ffffff',
      timestamp: '#aaaaaa',
      borderLeftColor: '#42a5f5',
    },

    messageDateSeparator: {
      text: '#666666',
      line: '#333333',
    },

    // Overlay colors
    overlay: 'rgba(0, 0, 0, 0.7)',    // Modal overlays
    overlayLight: 'rgba(0, 0, 0, 0.5)',

    // Specific use cases
    shadowColor: '#000',
    disabled: '#555555',
    link: '#42a5f5',
    loading: '#000',
    progressBackground: '#2a2a2a',

  },
};

export default {
  themes
};
