import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import pt from './pt.json';
import es from './es.json';

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    compatibilityJSON: 'v4',      // ← era 'v3', Hermes exige 'v4'
    lng: 'pt',
    fallbackLng: 'pt',            // ← adicionado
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
    initImmediate: false,         // ← adicionado: init síncrono em produção
  });
}

export default i18n;