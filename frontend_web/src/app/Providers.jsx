import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from '../features/auth/context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { SettingsProvider } from '../context/SettingsContext';
import ErrorBoundary from '../components/common/ErrorBoundary';
import { HelmetProvider } from 'react-helmet-async';

import { LanguageProvider } from '../context/LanguageContext';
import { PdfProvider } from '../context/PdfContext';
import { PlotProvider } from '../context/PlotContext';

const Providers = ({ children }) => {
    return (
        <ErrorBoundary>
            <HelmetProvider>
                <ThemeProvider>
                    <SettingsProvider>
                        <LanguageProvider>
                            <ToastProvider>
                                <Router>
                                    <PdfProvider>
                                        <AuthProvider>
                                            <PlotProvider>
                                                {children}
                                            </PlotProvider>
                                        </AuthProvider>
                                    </PdfProvider>
                                </Router>
                            </ToastProvider>
                        </LanguageProvider>
                    </SettingsProvider>
                </ThemeProvider>
            </HelmetProvider>
        </ErrorBoundary>
    );
};

export default Providers;
