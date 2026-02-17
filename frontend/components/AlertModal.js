import { Modal, View, Text, Pressable, TouchableWithoutFeedback } from "react-native";
import { useTheme } from "../context/ThemeContext";

export function AlertModal({ visible, title, message, buttons = [], onClose }) {
    const { theme } = useTheme();

    const isHorizontal = buttons.length <= 2;

    // Fonction pour simuler "Annuler"
    const handleCancel = () => {
        const cancelBtn = buttons.find(btn => btn.variant === "cancel");
        if (cancelBtn) cancelBtn.onPress?.();
        onClose?.();
    };

    return (
        <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
            <TouchableWithoutFeedback onPress={handleCancel}>
                <View style={{ flex: 1, backgroundColor: theme.overlay, justifyContent: "center", alignItems: "center", padding: theme.spacing.md }}>
                    <TouchableWithoutFeedback>
                        <View
                            style={{
                                backgroundColor: theme.surface,
                                padding: theme.spacing.base,
                                borderRadius: theme.borderRadius.md,
                                minWidth: 280,
                                maxWidth: "90%",
                                alignItems: "center",
                            }}
                        >
                            {title && (
                                <Text
                                    style={{
                                        color: theme.text,
                                        fontSize: theme.typography.fontSize.xl2,
                                        fontWeight: "bold",
                                        marginBottom: theme.spacing.sm,
                                        textAlign: "center",
                                    }}
                                >
                                    {title}
                                </Text>
                            )}

                            {message && (
                                <Text
                                    style={{
                                        color: theme.textSecondary,
                                        fontSize: theme.typography.fontSize.lg,
                                        marginBottom: theme.spacing.md,
                                        textAlign: "center",
                                    }}
                                >
                                    {message}
                                </Text>
                            )}

                            <View
                                style={{
                                    flexDirection: isHorizontal ? "row" : "column",
                                    justifyContent: "space-between",
                                    width: "100%",
                                    marginTop: theme.spacing.sm,
                                }}
                            >
                                {buttons.map((btn, i) => (
                                    <Pressable
                                        key={i}
                                        onPress={() => {
                                            btn.onPress?.();
                                            if (btn.autoClose !== false) {
                                                onClose?.();
                                            }
                                        }}
                                        style={{
                                            flex: isHorizontal ? 1 : 0,
                                            backgroundColor: btn.variant === "destructive" ? theme.buttonDelete : theme.buttonAdd,
                                            paddingVertical: theme.spacing.sm,
                                            marginHorizontal: isHorizontal ? theme.spacing.xs / 2 : 0,
                                            marginVertical: isHorizontal ? 0 : theme.spacing.xs,
                                            borderRadius: theme.borderRadius.sm,
                                            shadowColor: theme.shadowColor,
                                            shadowOffset: { width: 0, height: 2 },
                                            shadowOpacity: 0.2,
                                            shadowRadius: 2,
                                            elevation: 2,
                                            width: isHorizontal ? undefined : "100%",
                                            minWidth: isHorizontal ? undefined : 120,
                                        }}
                                    >
                                        <Text
                                            style={{
                                                color: theme.surface,
                                                textAlign: "center",
                                                fontWeight: "600",
                                                fontSize: theme.typography.fontSize.base,
                                            }}
                                        >
                                            {btn.text}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}
