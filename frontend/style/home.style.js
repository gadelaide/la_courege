import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const cardMargin = 8;
const numColumns = width < 600 ? 2 : 3;
const cardSize = (width - (numColumns + 1) * cardMargin * 2 - 8) / numColumns;
//const cardSize = 20;

export const getHomeStyles = (theme) => StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: theme.background,
        paddingBottom: theme.spacing.xl3,
    },
    header: {
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.xl2,
        backgroundColor: theme.surface,
        borderBottomLeftRadius: theme.borderRadius.xl,
        borderBottomRightRadius: theme.borderRadius.xl,
        marginBottom: theme.spacing.lg,
        ...theme.shadows.md,
    },
    welcomeText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.textSecondary,
        fontWeight: theme.typography.fontWeight.medium,
    },
    userNameText: {
        fontSize: theme.typography.fontSize.xl3,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        letterSpacing: -0.5,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        padding: theme.spacing.sm,
    },
    card: {
        width: cardSize,
        height: cardSize * 1.1,
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.lg,
        margin: cardMargin,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.sm,
        borderWidth: 1,
        borderColor: theme.borderLight,
    },
    cardIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: theme.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing.sm,
        borderWidth: 1,
        borderColor: theme.borderLight,
    },
    cardText: {
        fontSize: theme.typography.fontSize.xl,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        textAlign: 'center',
    },
    logoutButton: {
        marginHorizontal: theme.spacing.xl,
        marginTop: theme.spacing.xl2,
        paddingVertical: theme.spacing.lg,
        borderRadius: theme.borderRadius.md,
        backgroundColor: theme.inputBackground,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.border,
    },
    logoutButtonText: {
        color: theme.buttonDelete,
        fontWeight: theme.typography.fontWeight.bold,
        fontSize: theme.typography.fontSize.base,
    },
});
