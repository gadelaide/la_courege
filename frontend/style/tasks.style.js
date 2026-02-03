import { StyleSheet } from 'react-native';

export const getTasksStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    title: {
        fontSize: theme.typography.fontSize.xl3,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginLeft: theme.spacing.md,
        letterSpacing: -0.5,
    },
    filterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    filterLabel: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.textSecondary,
        marginRight: theme.spacing.xs,
        fontWeight: theme.typography.fontWeight.medium,
    },
    listContent: {
        paddingHorizontal: theme.spacing.base,
        paddingBottom: theme.spacing.xl3,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: theme.spacing.xl3,
        padding: theme.spacing.xl,
    },
    emptyText: {
        marginTop: theme.spacing.lg,
        fontSize: theme.typography.fontSize.base,
        color: theme.textSecondary,
        textAlign: 'center',
        fontStyle: 'italic',
    },
});

export const getTaskItemStyles = (theme, isCompleted) => StyleSheet.create({
    container: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.base,
        marginVertical: theme.spacing.xs,
        flexDirection: 'row',
        alignItems: 'center',
        ...theme.shadows.sm,
        borderWidth: 1,
        borderColor: isCompleted ? 'transparent' : theme.borderLight,
        opacity: isCompleted ? 0.6 : 1,
    },
    checkboxContainer: {
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing.md,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: theme.primary,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    checkboxChecked: {
        backgroundColor: theme.primary,
        borderColor: theme.primary,
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.semibold,
        color: isCompleted ? theme.textTertiary : theme.text,
        textDecorationLine: isCompleted ? 'line-through' : 'none',
        marginBottom: 2,
    },
    metaContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateText: {
        fontSize: 12,
        fontWeight: theme.typography.fontWeight.medium,
    },
});

export const getTaskModalStyles = (theme) => StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.overlay,
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: theme.surface,
        borderTopLeftRadius: theme.borderRadius.xl,
        borderTopRightRadius: theme.borderRadius.xl,
        padding: theme.spacing.lg,
        maxHeight: '90%',
    },
    modalTitle: {
        fontSize: theme.typography.fontSize.xl,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginBottom: theme.spacing.xl,
        textAlign: 'center',
    },
    label: {
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.textSecondary,
        marginBottom: theme.spacing.xs,
        marginTop: theme.spacing.md,
    },
    input: {
        backgroundColor: theme.inputBackground,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.md,
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        borderWidth: 1,
        borderColor: theme.border,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    dateButton: {
        backgroundColor: theme.inputBackground,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.md,
        borderWidth: 1,
        borderColor: theme.border,
    },
    dateButtonText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.primary,
        fontWeight: theme.typography.fontWeight.bold,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: theme.spacing.base,
        marginBottom: theme.spacing.md,
    },
    button: {
        flex: 0.48,
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: theme.inputBackground,
    },
    cancelButtonText: {
        color: theme.textSecondary,
        fontWeight: theme.typography.fontWeight.bold,
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontWeight: theme.typography.fontWeight.bold,
    },
});

export const getTaskDetailStyles = (theme) => StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.overlay,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.xl,
    },
    modalContainer: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        width: '100%',
        maxHeight: '80%',
        ...theme.shadows.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.lg,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.background,
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
        borderRadius: theme.borderRadius.full,
    },
    statusText: {
        marginLeft: theme.spacing.sm,
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.textSecondary,
    },
    statusTextCompleted: {
        color: theme.success,
    },
    closeButton: {
        padding: theme.spacing.sm,
    },
    content: {
        marginBottom: theme.spacing.xl,
    },
    title: {
        fontSize: theme.typography.fontSize.xl2,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginBottom: theme.spacing.xl,
    },
    section: {
        marginBottom: theme.spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.sm,
    },
    sectionTitle: {
        marginLeft: theme.spacing.sm,
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    dateBadge: {
        borderWidth: 1,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    dateText: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.semibold,
    },
    statusDot: {
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: 2,
        borderRadius: 4,
    },
    statusDotText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    description: {
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        lineHeight: 22,
    },
    noDescription: {
        fontSize: theme.typography.fontSize.base,
        color: theme.textTertiary,
        fontStyle: 'italic',
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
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
    buttonText: {
        color: '#fff',
        fontWeight: theme.typography.fontWeight.bold,
        marginLeft: theme.spacing.sm,
    },
});
