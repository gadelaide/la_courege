import { StyleSheet } from 'react-native';

export const getAnnouncementsStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.background,
        padding: theme.spacing.xl,
    },
    header: {
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    title: {
        fontSize: theme.typography.fontSize.xl3,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        letterSpacing: -0.5,
    },
    listContentContainer: {
        paddingHorizontal: theme.spacing.base,
        paddingBottom: theme.spacing.xl4,
        paddingTop: theme.spacing.sm,
    },
    emptyListText: {
        textAlign: 'center',
        marginTop: theme.spacing.xl2,
        fontSize: theme.typography.fontSize.base,
        color: theme.textSecondary,
        fontStyle: 'italic',
    },
    errorText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.error,
        textAlign: 'center',
        marginBottom: theme.spacing.lg,
    },
    retryButton: {
        backgroundColor: theme.primary,
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.xl,
        borderRadius: theme.borderRadius.md,
        ...theme.shadows.sm,
    },
    retryButtonText: {
        color: '#FFFFFF',
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.semibold,
    },
});

export const getDisplayAnnouncementStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    scrollContent: {
        paddingBottom: theme.spacing.xl3,
    },
    header: {
        paddingHorizontal: theme.spacing.lg,
        paddingTop: theme.spacing.md,
        paddingBottom: theme.spacing.xl,
        backgroundColor: theme.surface,
        borderBottomLeftRadius: theme.borderRadius.xl,
        borderBottomRightRadius: theme.borderRadius.xl,
        marginBottom: theme.spacing.lg,
        ...theme.shadows.md,
    },
    title: {
        fontSize: theme.typography.fontSize.xl2,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginTop: theme.spacing.md,
        lineHeight: theme.typography.fontSize.xl2 * 1.2,
    },
    author: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.textSecondary,
        marginTop: theme.spacing.xs,
        fontWeight: theme.typography.fontWeight.medium,
    },
    section: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.lg,
        marginHorizontal: theme.spacing.lg,
        padding: theme.spacing.lg,
        ...theme.shadows.sm,
        borderWidth: 1,
        borderColor: theme.borderLight,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    sectionLabel: {
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.textSecondary,
        textTransform: 'uppercase',
        marginLeft: theme.spacing.sm,
        letterSpacing: 1,
    },
    content: {
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        lineHeight: theme.typography.fontSize.base * 1.6,
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: theme.spacing.xl2,
        marginHorizontal: theme.spacing.lg,
    },
    closeContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: theme.spacing.xl2,
        marginHorizontal: theme.spacing.lg,
    },
    button: {
        flex: 0.48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        ...theme.shadows.sm,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.bold,
        marginLeft: theme.spacing.sm,
    },
    editButton: {
        backgroundColor: theme.buttonEdit,
    },
    deleteButton: {
        backgroundColor: theme.buttonDelete,
    },
    closeButton: {
        backgroundColor: theme.buttonClose,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.xl,
    },
    errorText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.error,
        textAlign: 'center',
        marginBottom: theme.spacing.lg,
    },
    retryButton: {
        backgroundColor: theme.primary,
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.xl,
        borderRadius: theme.borderRadius.md,
    },
    retryButtonText: {
        color: '#FFFFFF',
        fontWeight: theme.typography.fontWeight.bold,
    },
});
