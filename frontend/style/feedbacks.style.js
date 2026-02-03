import { StyleSheet } from 'react-native';

export const getFeedbacksStyles = (theme) => StyleSheet.create({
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
