import React from 'react';
import { AuthProvider } from '../features/auth/context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { SettingsProvider } from '../context/SettingsContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LanguageProvider } from '../context/LanguageContext';
import { PdfProvider } from '../context/PdfContext';
import { PlotProvider } from '../context/PlotContext';

const Providers = ({ children }) => {
    return (
        <SafeAreaProvider>
            <LanguageProvider>
                <ThemeProvider>
                    <SettingsProvider>
                        <ToastProvider>
                            <AuthProvider>
                                <PlotProvider>
                                    <PdfProvider>
                                        {children}
                                    </PdfProvider>
                                </PlotProvider>
                            </AuthProvider>
                        </ToastProvider>
                    </SettingsProvider>
                </ThemeProvider>
            </LanguageProvider>
        </SafeAreaProvider>
    );
};

export default Providers;
