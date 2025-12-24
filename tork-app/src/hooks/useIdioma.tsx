import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from 'react-i18next';

type Language = 'pt' | 'en' | 'es';

interface LanguageContextType {
  currentLanguage: Language;
  changeLanguage: (language: Language) => Promise<void>;
  toggleLanguage: () => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const { i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState<Language>('pt');

  // 1. CARREGAR IDIOMA SALVO
  useEffect(() => {
    const loadLanguage = async () => {
      const savedLanguage = await AsyncStorage.getItem("user_language_preference");
      if (savedLanguage && (savedLanguage === "pt" || savedLanguage === "en" || savedLanguage === "es")) {
        setCurrentLanguage(savedLanguage as Language);
        i18n.changeLanguage(savedLanguage);
      }
    };
    loadLanguage();
  }, []);

  // 2. FUNÇÃO PARA MUDAR IDIOMA
  const changeLanguage = async (language: Language) => {
    await i18n.changeLanguage(language);
    setCurrentLanguage(language);
    await AsyncStorage.setItem("user_language_preference", language);
  };

  // 3. FUNÇÃO PARA ALTERNAR ENTRE IDIOMAS (PT -> EN -> ES -> PT)
  const toggleLanguage = async () => {
    let newLang: Language = 'pt';
    
    if (currentLanguage === 'pt') {
      newLang = 'en';
    } else if (currentLanguage === 'en') {
      newLang = 'es';
    } else {
      newLang = 'pt';
    }
    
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
