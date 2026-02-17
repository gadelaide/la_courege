import { StyleSheet } from 'react-native';

export const getFormStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: theme.spacing.md,
        backgroundColor: theme.background,
    },
    scroll: {
        padding: theme.spacing.none,
    },
    title: {
        fontSize: theme.typography.fontSize.xl2,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginBottom: theme.spacing.xl,
        textAlign: 'center',
    },
    label: {
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.textSecondary,
        marginBottom: theme.spacing.xs,
        marginTop: theme.spacing.md,
    },
    input: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.md,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        borderWidth: 1,
        borderColor: theme.border,
        ...theme.shadows.sm,
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.md,
        borderWidth: 1,
        borderColor: theme.border,
        ...theme.shadows.sm,
    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
    },
    eyeIcon: {
        paddingHorizontal: theme.spacing.none,
    },
    textArea: {
        minHeight: 120,
        textAlignVertical: 'top',
    },
    dateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: theme.spacing.md,
    },
    dateCol: {
        width: '48%',
    },
    dateButton: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.md,
        paddingVertical: theme.spacing.md,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.border,
        ...theme.shadows.sm,
    },
    dateText: {
        color: theme.primary,
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.bold,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: theme.spacing.md,
        marginTop: theme.spacing.xl,
    },
    btn: {
        backgroundColor: theme.primary,
        borderRadius: theme.borderRadius.md,
        paddingVertical: theme.spacing.lg,
        alignItems: 'center',
        marginTop: theme.spacing.xl2,
        ...theme.shadows.md,
    },
    btnText: {
        color: '#FFFFFF',
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.bold,
    },
    btnSecondary: {
        backgroundColor: theme.success,
    },
    errorText: {
        color: theme.error,
        fontSize: theme.typography.fontSize.sm,
        textAlign: 'center',
        marginTop: theme.spacing.md,
    },
    cancelBtn: {
        backgroundColor: theme.buttonCancel,
    },

});
