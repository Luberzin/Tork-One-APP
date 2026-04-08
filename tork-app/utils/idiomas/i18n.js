import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import pt from './pt.json';
import es from './es.json';

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    lng: 'pt',
    fallbackLng: 'pt',
    resources: {
      en: { translation: en },
      pt: { translation: pt },
      es: { translation: es }
    },
    react: {
      useSuspense: false,
    },
    interpolation: {
      escapeValue: false,
    },
    initImmediate: false,
  });
}

export default i18n;