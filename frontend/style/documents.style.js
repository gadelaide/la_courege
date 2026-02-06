import { StyleSheet } from 'react-native';

export const getDocumentsStyles = (theme) => StyleSheet.create({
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
        justifyContent: 'space-between',
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        zIndex: 10, // Ensure header is above overlay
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
    categoriesSection: {
        paddingVertical: theme.spacing.sm,
    },
    categoriesList: {
        paddingHorizontal: theme.spacing.base,
        paddingBottom: theme.spacing.sm,
    },
    listContentContainer: {
        paddingHorizontal: theme.spacing.base,
        paddingBottom: theme.spacing.xl3,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: theme.spacing.xl3,
        padding: theme.spacing.xl,
    },
    emptyListText: {
        marginTop: theme.spacing.lg,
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
    fab: {
        position: 'absolute',
        bottom: theme.spacing.xl,
        right: theme.spacing.xl,
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: theme.primary,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.lg,
    },
    // Modals
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.overlay,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.lg,
    },
    menuContainer: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.lg,
        width: '80%',
        padding: theme.spacing.sm,
        ...theme.shadows.lg,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: theme.spacing.lg,
        borderRadius: theme.borderRadius.md,
    },
    menuItemText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        marginLeft: theme.spacing.md,
        fontWeight: theme.typography.fontWeight.medium,
    },
    deleteText: {
        color: theme.error,
    },
    renameModalContainer: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        width: '100%',
        maxWidth: 400,
        ...theme.shadows.lg,
    },
    renameModalTitle: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginBottom: theme.spacing.lg,
        textAlign: 'center',
    },
    renameInput: {
        backgroundColor: theme.inputBackground,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.md,
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        borderWidth: 1,
        borderColor: theme.border,
        marginBottom: theme.spacing.xl,
    },
    renameButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    renameButton: {
        paddingHorizontal: theme.spacing.xl,
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        marginLeft: theme.spacing.md,
    },
    renameCancelButton: {
        backgroundColor: 'transparent',
    },
    renameCancelButtonText: {
        color: theme.textSecondary,
        fontWeight: theme.typography.fontWeight.semibold,
    },
    renameSaveButtonText: {
        color: '#FFFFFF',
        fontWeight: theme.typography.fontWeight.bold,
    },
});

export const getCategoryCardStyles = (theme, color, isSelected) => StyleSheet.create({
    card: {
        backgroundColor: isSelected ? color : theme.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.md,
        marginRight: theme.spacing.md,
        minWidth: 100,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: isSelected ? color : theme.border,
        ...theme.shadows.sm,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : color,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing.xs,
    },
    content: {
        alignItems: 'center',
    },
    categoryName: {
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.bold,
        color: isSelected ? '#FFFFFF' : theme.text,
        marginBottom: 2,
    },
    countBadge: {
        backgroundColor: isSelected ? 'rgba(255,255,255,0.3)' : theme.inputBackground,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
    },
    countText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: isSelected ? '#FFFFFF' : theme.textSecondary,
    },
});

export const getDocumentCardStyles = (theme) => StyleSheet.create({
    card: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.base,
        marginVertical: theme.spacing.xs,
        flexDirection: 'row',
        alignItems: 'center',
        ...theme.shadows.sm,
        borderWidth: 1,
        borderColor: theme.borderLight,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: theme.borderRadius.md,
        backgroundColor: theme.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing.md,
    },
    content: {
        flex: 1,
    },
    cardTitle: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginBottom: 2,
    },
    cardInfo: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.textSecondary,
        marginBottom: 2,
    },
    metadata: {
        fontSize: 10,
        color: theme.textTertiary,
        marginTop: 4,
    },
    menuButton: {
        padding: theme.spacing.sm,
    },
});

export const getStoragePopoverStyles = (theme) => StyleSheet.create({
    container: {
        position: 'absolute',
        top: 30,
        right: 0,
        backgroundColor: theme.background,
        padding: 10,
        borderRadius: theme.borderRadius.sm,
        width: 200,
        borderWidth: 1,
        borderColor: theme.border,
        ...theme.shadows.md,
        zIndex: 1000,
        elevation: 5,
    },
    arrow: {
        position: 'absolute',
        top: -10,
        right: 6,
        width: 0,
        height: 0,
        backgroundColor: 'transparent',
        borderStyle: 'solid',
        borderLeftWidth: 10,
        borderRightWidth: 10,
        borderBottomWidth: 10,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderBottomColor: theme.background,
        zIndex: 1001,
    },
    title: {
        color: theme.text,
        fontSize: theme.typography.fontSize.sm,
        marginBottom: 5,
    },
    progressBarContainer: {
        height: theme.typography.fontSize.xs,
        backgroundColor: theme.progressBackground,
        borderRadius: theme.borderRadius.xs,
        overflow: 'hidden',
        marginBottom: 5,
    },
    stats: {
        color: theme.text,
        fontSize: theme.typography.fontSize.xs,
    },
});

export const getCategoryModalStyles = (theme) => StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.overlay,
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: theme.surface,
        borderTopLeftRadius: theme.borderRadius.xl,
        borderTopRightRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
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
    iconScroll: {
        marginTop: theme.spacing.sm,
    },
    iconButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing.md,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    iconButtonSelected: {
        backgroundColor: theme.background,
    },
    previewContainer: {
        marginTop: theme.spacing.xl,
        alignItems: 'center',
    },
    preview: {
        width: '100%',
        padding: theme.spacing.lg,
        borderRadius: theme.borderRadius.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: theme.spacing.sm,
        ...theme.shadows.md,
    },
    previewText: {
        color: '#FFFFFF',
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.bold,
        marginLeft: theme.spacing.md,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: theme.spacing.xl2,
        marginBottom: theme.spacing.xl,
    },
    button: {
        flex: 0.48,
        paddingVertical: theme.spacing.lg,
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
