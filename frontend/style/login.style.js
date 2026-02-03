import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export const getLoginStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.lg,
    },
    loginContainer: {
        width: width > 400 ? 400 : '100%',
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        ...theme.shadows.lg,
        borderWidth: 1,
        borderColor: theme.borderLight,
    },
    title: {
        fontSize: theme.typography.fontSize.xl3,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        textAlign: 'center',
        marginBottom: theme.spacing.xl,
        letterSpacing: -0.5,
    },
    error: {
        color: theme.error,
        backgroundColor: theme.error + '10', // Translucent error background
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        fontSize: theme.typography.fontSize.sm,
        textAlign: 'center',
        marginBottom: theme.spacing.lg,
        borderWidth: 1,
        borderColor: theme.error + '30',
    },
    inputContainer: {
        marginBottom: theme.spacing.lg,
    },
    label: {
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.textSecondary,
        marginBottom: theme.spacing.xs,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    input: {
        backgroundColor: theme.inputBackground,
        borderRadius: theme.borderRadius.md,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        borderWidth: 1,
        borderColor: theme.border,
    },
    button: {
        backgroundColor: theme.primary,
        borderRadius: theme.borderRadius.md,
        paddingVertical: theme.spacing.lg,
        alignItems: 'center',
        marginTop: theme.spacing.lg,
        ...theme.shadows.md,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.bold,
    },
});
