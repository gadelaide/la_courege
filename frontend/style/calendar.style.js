import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const DAY_SIZE = width / 7;

export const getCalendarStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    header: {
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.sd,
        backgroundColor: theme.surface,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
        ...theme.shadows.sm,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    headerTitle: {
        fontSize: theme.typography.fontSize.xl2,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginLeft: theme.spacing.md,
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: theme.inputBackground,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.xs,
    },
    tab: {
        flex: 1,
        paddingVertical: theme.spacing.sm,
        alignItems: 'center',
        borderRadius: theme.borderRadius.sm,
    },
    activeTab: {
        backgroundColor: theme.surface,
        ...theme.shadows.sm,
    },
    tabText: {
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.medium,
        color: theme.textSecondary,
    },
    activeTabText: {
        color: theme.primary,
        fontWeight: theme.typography.fontWeight.bold,
    },
    content: {
        flex: 1,
    },
    // FAB Styles
    fabContainer: {
        position: 'absolute',
        bottom: theme.spacing.xl,
        right: theme.spacing.xl,
        alignItems: 'center',
        zIndex: 10,
    },
    fab: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: theme.primary,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.lg,
    },
    miniFabContainer: {
        position: 'absolute',
        bottom: 0,
        alignItems: 'center',
    },
    miniFab: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.md,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: theme.overlayLight,
        zIndex: 1,
    },
    labelTag: {
        position: 'absolute',
        right: 60,
        backgroundColor: theme.surface,
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: theme.spacing.xs,
        borderRadius: theme.borderRadius.sm,
        width: 100,
        alignItems: 'center',
        ...theme.shadows.sm,
    },
    labelText: {
        color: theme.text,
        fontSize: theme.typography.fontSize.xs,
        fontWeight: theme.typography.fontWeight.bold,
    },
});

export const getCustomCalendarStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: theme.spacing.lg,
        backgroundColor: theme.surface,
    },
    headerCenter: {
        alignItems: 'center',
    },
    monthTitle: {
        fontSize: theme.typography.fontSize.xl,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        textTransform: 'capitalize',
    },
    todayBtn: {
        marginTop: theme.spacing.xs,
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.xs,
        backgroundColor: theme.primary,
        borderRadius: theme.borderRadius.full,
    },
    todayBtnText: {
        color: '#FFFFFF',
        fontSize: theme.typography.fontSize.xs,
        fontWeight: theme.typography.fontWeight.bold,
    },
    arrowBtn: {
        padding: theme.spacing.md,
    },
    weekHeader: {
        flexDirection: 'row',
        paddingVertical: theme.spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
        backgroundColor: theme.background,
    },
    weekHeaderText: {
        flex: 1,
        textAlign: 'center',
        color: theme.textSecondary,
        fontWeight: theme.typography.fontWeight.bold,
        fontSize: theme.typography.fontSize.xs,
        textTransform: 'uppercase',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.overlay,
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.surface,
        borderTopLeftRadius: theme.borderRadius.xl,
        borderTopRightRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        ...theme.shadows.lg,
    },
    modalTitle: {
        fontSize: theme.typography.fontSize.xl,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginBottom: theme.spacing.lg,
        textAlign: 'center',
    },
    modalText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.text,
        marginBottom: theme.spacing.sm,
        lineHeight: theme.typography.fontSize.base * 1.5,
    },
    commentBlock: {
        fontStyle: 'italic',
        marginTop: theme.spacing.md,
        backgroundColor: theme.inputBackground,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        color: theme.textSecondary,
    },
    eventItem: {
        marginBottom: theme.spacing.md,
        padding: theme.spacing.md,
        backgroundColor: theme.background,
        borderRadius: theme.borderRadius.md,
        borderLeftWidth: 4,
        borderLeftColor: theme.events,
        ...theme.shadows.sm,
    },
    eventHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: theme.spacing.xs,
    },
    eventTitle: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        flex: 1,
    },
    eventSub: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.textSecondary,
        fontStyle: 'italic',
        marginBottom: theme.spacing.xs,
    },
    eventCreator: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.textTertiary,
        textAlign: 'right',
        marginTop: theme.spacing.sm,
    },
    taskItem: {
        borderLeftColor: theme.primary,
    },
    eventItem: {
        backgroundColor: theme.surface,
        borderLeftWidth: 4,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.md,
        marginBottom: theme.spacing.sm,
    },

    eventTitle: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.text,
    },
    taskTitle: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.semibold,
    },
    taskFooter: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.primary,
        fontStyle: 'italic',
        textAlign: 'right',
        marginTop: theme.spacing.xs,
    },
    actionIcons: {
        flexDirection: 'row',
    },
    iconBtn: {
        marginLeft: theme.spacing.md,
        padding: theme.spacing.xs,
    },
    emptyEventText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.textSecondary,
        fontStyle: 'italic',
        textAlign: 'center',
        marginVertical: theme.spacing.xl,
    },
    closeBtn: {
        backgroundColor: theme.primary,
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
        marginTop: theme.spacing.md,
    },
    closeBtnText: {
        color: '#FFFFFF',
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.bold,
    },
});

export const getWeekRowStyles = (theme) => StyleSheet.create({
    container: {
        backgroundColor: theme.surface,
        borderBottomWidth: 1,
        borderBottomColor: theme.borderLight,
    },
    bgColumn: {
        flex: 1,
        borderRightWidth: 1,
        borderRightColor: theme.borderLight,
    },
    gridContainer: {
        flexDirection: 'row',
        height: 60,
    },
    dayColumn: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dayCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    todayCircle: {
        backgroundColor: theme.primary,
    },
    dayText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.textSecondary,
        fontWeight: theme.typography.fontWeight.medium,
    },
    todayText: {
        color: '#FFFFFF',
        fontWeight: theme.typography.fontWeight.bold,
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        height: 6,
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        marginHorizontal: 1,
    },
    presencesLayer: {
        paddingVertical: 4,
    },
    presenceBar: {
        position: 'absolute',
        height: 20,
        justifyContent: 'center',
        paddingHorizontal: 6,
        ...theme.shadows.sm,
    },
    barLabel: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: theme.typography.fontWeight.bold,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowRadius: 2,
    },
});

export const getMyPresencesStyles = (theme) => StyleSheet.create({
    card: {
        backgroundColor: theme.surface,
        borderRadius: theme.borderRadius.lg,
        marginHorizontal: theme.spacing.base,
        marginVertical: theme.spacing.sm,
        padding: theme.spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
        ...theme.shadows.md,
    },
    date: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.text,
        marginBottom: 4,
    },
    comment: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.textSecondary,
        fontStyle: 'italic',
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconBtn: {
        marginLeft: theme.spacing.lg,
        padding: theme.spacing.xs,
    },
    empty: {
        fontSize: theme.typography.fontSize.base,
        color: theme.textSecondary,
        textAlign: 'center',
        marginTop: theme.spacing.xl2,
        fontStyle: 'italic',
    },
});
