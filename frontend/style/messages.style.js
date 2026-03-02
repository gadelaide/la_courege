import { StyleSheet } from 'react-native';

export const getMessagesStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.messageBackground,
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
        backgroundColor: theme.messageMine.background,
        borderBottomRightRadius: 2,
    },
    otherMessageBubble: {
        backgroundColor: theme.messageOther.background,
        borderBottomLeftRadius: 2,
    },
    messageText: {
        fontSize: theme.typography.fontSize.base,
    },
    myMessageText: {
        color: theme.messageMine.text,
    },
    otherMessageText: {
        color: theme.messageOther.text,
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
        color: theme.messageMine.timestamp,
    },
    otherTimestamp: {
        color: theme.messageOther.timestamp,
    },
    inputArea: {
        flexDirection: 'column',
        padding: theme.spacing.sm,
        backgroundColor: theme.surface,
        borderTopWidth: 1,
        borderTopColor: theme.border,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
    },
    input: {
        flex: 1,
        backgroundColor: theme.inputBackground,
        color: theme.text,
        borderRadius: theme.borderRadius.xl,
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
    replyContainer: {
        backgroundColor: theme.messageReply.background,
        padding: 5,
        borderRadius: 4,
        marginBottom: 5,
        borderLeftWidth: 3,
        borderLeftColor: theme.messageReply.borderLeftColor,
    },
    replyAuthor: {
        fontSize: 11,
        color: theme.messageReply.author,
        fontWeight: 'bold',
    },
    replyText: {
        fontSize: 12,
        color: theme.messageReply.text,
    },
    myReplyText: {
        color: theme.messageMine.text,
    },
    replyInputContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: theme.inputBackground,
        padding: 8,
        marginHorizontal: 10,
        marginTop: 10,
        borderRadius: 8,
        borderLeftWidth: 4,
        borderLeftColor: theme.messageReply.borderLeftColor,
    },
    scrollToBottomButton: {
        position: 'absolute',
        bottom: 80, // Above input area
        right: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    dateSeparatorWrapper: {
        alignItems: 'center',
        marginVertical: 10,
        flexDirection: 'row',
    },
    dateSeparatorLine: {
        flex: 1,
        height: 1,
        backgroundColor: theme.messageDateSeparator.line,
    },
    dateSeparatorLabel: {
        fontSize: 11,
        color: theme.messageDateSeparator.text,
        marginHorizontal: 10,
    },
});
