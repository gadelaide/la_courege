import { StyleSheet } from 'react-native';

export const getProceduresStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
    },
    title: {
        fontSize: theme.typography.fontSize.xl3,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginLeft: theme.spacing.md,
        letterSpacing: -0.5,
    },
    listContentContainer: {
        paddingHorizontal: theme.spacing.base,
        paddingBottom: theme.spacing.xl3,
    },
    emptyListText: {
        marginTop: theme.spacing.xl,
        fontSize: theme.typography.fontSize.base,
        color: theme.textSecondary,
        textAlign: 'center',
        fontStyle: 'italic',
    },
    errorText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.error,
        textAlign: 'center',
        padding: theme.spacing.xl,
    },
    retryButton: {
        marginTop: theme.spacing.lg,
        backgroundColor: theme.primary,
        paddingHorizontal: theme.spacing.xl,
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        ...theme.shadows.sm,
    },
    retryButtonText: {
        color: '#FFFFFF',
        fontWeight: theme.typography.fontWeight.bold,
    },
});

export const getProcedureCardStyles = (theme) => StyleSheet.create({
    card: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.lg,
        marginVertical: theme.spacing.xs,
        flexDirection: 'row',
        alignItems: 'center',
        ...theme.shadows.sm,
        borderWidth: 1,
        borderColor: theme.borderLight,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: theme.borderRadius.md,
        backgroundColor: theme.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing.lg,
    },
    content: {
        flex: 1,
    },
    cardTitle: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginBottom: 4,
    },
    cardDescription: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.textSecondary,
        lineHeight: 20,
    },
});

export const getDisplayProcedureStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    scrollContent: {
        padding: theme.spacing.xl,
        paddingBottom: theme.spacing.xl3,
    },
    header: {
        marginBottom: theme.spacing.xl,
    },
    title: {
        fontSize: theme.typography.fontSize.xl3,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginBottom: theme.spacing.xs,
        letterSpacing: -0.5,
    },
    author: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.textSecondary,
        fontWeight: theme.typography.fontWeight.medium,
    },
    section: {
        marginTop: theme.spacing.xl2,
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.xl,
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
        marginLeft: theme.spacing.sm,
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    content: {
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        lineHeight: 26,
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: theme.spacing.xl3,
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
    editButton: {
        backgroundColor: theme.buttonEdit,
    },
    deleteButton: {
        backgroundColor: theme.buttonDelete,
    },
    closeButton: {
        backgroundColor: theme.buttonClose,
    },
    buttonText: {
        color: '#FFFFFF',
        fontWeight: theme.typography.fontWeight.bold,
        marginLeft: theme.spacing.sm,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.background, // Fixed white flash
    },
});
