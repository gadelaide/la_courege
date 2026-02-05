import React, { createContext, useContext, useState, ReactNode } from "react";
import { AlertModal } from "../components/AlertModal";

interface AlertConfig {
    title?: string;
    message: string;
    buttons?: Array<{ text: string; onPress: () => void; variant?: "default" | "cancel" | "destructive" }>;
}

interface AlertContextType {
    showAlert: (config: AlertConfig) => void;
}

const AlertContext = createContext<AlertContextType | null>(null);

interface AlertProviderProps {
    children: ReactNode;
}

export function AlertProvider({ children }: AlertProviderProps) {
    const [alert, setAlert] = useState<AlertConfig | null>(null);

    const showAlert = (config: AlertConfig) => setAlert(config);
    const hideAlert = () => setAlert(null);

    return (
        <AlertContext.Provider value={{ showAlert }}>
            {children}
            {alert && <AlertModal visible={!!alert} {...(alert as any)} onClose={hideAlert} />}
        </AlertContext.Provider>
    );
}

export const useAlert = () => useContext(AlertContext);

export default AlertProvider;
