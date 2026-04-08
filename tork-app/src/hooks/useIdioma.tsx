import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from 'react-i18next';
import i18n from "../../utils/idiomas/i18n"; 

type Language = 'pt' | 'en' | 'es';

interface LanguageContextType {
  currentLanguage: Language;
  changeLanguage: (language: Language) => Promise<void>;
  toggleLanguage: () => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const { i18n: i18nHook } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState<Language>(
    (i18n.language as Language) || 'pt'  // ← inicializa do i18n já carregado
  );

  // Carrega idioma salvo
  useEffect(() => {
    const loadLanguage = async () => {
      const savedLanguage = await AsyncStorage.getItem("user_language_preference");
      if (savedLanguage && ['pt', 'en', 'es'].includes(savedLanguage)) {
        setCurrentLanguage(savedLanguage as Language);
        await i18n.changeLanguage(savedLanguage);
      }
    };
    loadLanguage();
  }, []);

  // ← NOVO: listener para sincronizar estado quando o i18n mudar
  useEffect(() => {
    const handleLanguageChange = (lng: string) => {
      if (['pt', 'en', 'es'].includes(lng)) {
        setCurrentLanguage(lng as Language);
      }
    };

    i18n.on('languageChanged', handleLanguageChange);
    
    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, []);

  const changeLanguage = async (language: Language) => {
    setCurrentLanguage(language);                                     // React state primeiro
    await AsyncStorage.setItem("user_language_preference", language); // persiste
    await i18n.changeLanguage(language);                              // i18n por último
  };

  const toggleLanguage = async () => {
    const order: Language[] = ['pt', 'en', 'es'];
    const currentIndex = order.indexOf(currentLanguage);
    const newLang = order[(currentIndex + 1) % order.length];
    await changeLanguage(newLang);
  };

  return (
    <LanguageContext.Provider value={{ currentLanguage, changeLanguage, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useIdioma = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useIdioma deve ser usado dentro de um LanguageProvider');
  }
  return context;
};