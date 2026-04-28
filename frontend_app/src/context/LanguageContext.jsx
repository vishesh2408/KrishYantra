import React, { createContext, useState, useContext } from 'react';
import { translations } from '../utils/translations'; // Import your translations

const LanguageContext = createContext({
    language: 'en',
    toggleLanguage: () => {},
    translations: translations['en'],
});

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState('en');

    const toggleLanguage = () => {
        setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'));
    };

    const value = {
        language,
        toggleLanguage,
        translations: translations[language], // Provide the correct translation object
    };

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    return useContext(LanguageContext);
};

export default LanguageContext;
