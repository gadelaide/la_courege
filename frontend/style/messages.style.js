import { StyleSheet } from 'react-native';

export const getMessagesStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.base,
        paddingVertical: theme.spacing.md,
        backgroundColor: theme.headerBackground,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
    },
    title: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.headerText || '#fff',
        marginLeft: theme.spacing.md,
    },
    listContentContainer: {
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.base,
    },
    messageWrapper: {
        marginBottom: theme.spacing.sm,
        maxWidth: '80%',
    },
    myMessageWrapper: {
        alignSelf: 'flex-end',
    },
    otherMessageWrapper: {
        alignSelf: 'flex-start',
    },
    messageBubble: {
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
    },
    myMessageBubble: {
        backgroundColor: theme.primary,
        borderBottomRightRadius: 2,
    },
    otherMessageBubble: {
        backgroundColor: theme.surface,
        borderBottomLeftRadius: 2,
    },
    messageText: {
        fontSize: theme.typography.fontSize.base,
    },
    myMessageText: {
        color: '#fff',
    },
    otherMessageText: {
        color: theme.text,
    },
    authorName: {
        fontSize: theme.typography.fontSize.xs,
        fontWeight: theme.typography.fontWeight.medium,
        marginBottom: 2,
        marginLeft: 4,
    },
    timestamp: {
        fontSize: 10,
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    myTimestamp: {
        color: 'rgba(255, 255, 255, 0.7)',
    },
    otherTimestamp: {
        color: theme.textSecondary,
    },
    inputArea: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: theme.spacing.sm,
        backgroundColor: theme.surface,
        borderTopWidth: 1,
        borderTopColor: theme.border,
    },
    input: {
        flex: 1,
        backgroundColor: theme.inputBackground,
        color: theme.text,
        borderRadius: theme.borderRadius.full,
        paddingHorizontal: theme.spacing.base,
        paddingVertical: 8,
        marginRight: theme.spacing.sm,
        fontSize: theme.typography.fontSize.base,
        maxHeight: 100,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: theme.disabled,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.background,
    },
    errorText: {
        color: theme.error,
        marginBottom: theme.spacing.md,
        textAlign: 'center',
    },
    retryButton: {
        padding: theme.spacing.md,
        backgroundColor: theme.primary,
        borderRadius: theme.borderRadius.md,
    },
    retryButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
});
