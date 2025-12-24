import React from 'react';
import { View, Text, Button } from 'react-native';
import { useAppTheme } from '../hooks/useTemaTom';
import { useIdioma } from '../hooks/useIdioma';
import { SelectButton } from '../components/Configuracoes/SelectButton';
import { Moon, Languages } from 'lucide-react-native';
import InputBar from '../components/InputBar';
import BotaoPadrao from '../components/BotaoPadrao';
import './../../utils/idiomas/i18n';
import { useTranslation } from 'react-i18next'

export default function TestScreen() {
  const { toggleTheme, theme } = useAppTheme();
  const { toggleLanguage, currentLanguage } = useIdioma();
  const {t, i18n} = useTranslation();

  return (
    // "flex-1": Ocupa a tela toda (resolve o problema de ficar no canto)
    // "justify-center items-center": Centraliza tudo
    // "bg-white dark:bg-neutral-900": Muda o fundo automaticamente
    <View className="flex-1 justify-center items-center bg-white dark:bg-zinc-800 px-5">
      
      {/* Texto muda de cor automaticamente */}
      <Text className="text-3xl font-bold mb-2 text-red-700 dark:text-red-600">
        {t('Tema:')} {theme?.toUpperCase()}
      </Text>

      <Text className="text-base mb-10 opacity-70 text-black dark:text-gray-300">
        {t('Agora usando classes do Tailwind!')}
      </Text>

      <View className="w-[50%] gap-4">
        <SelectButton 
          onPress={toggleTheme}
          icon={Moon}
        >
          {theme === 'dark' ? 'Claro' : 'Escuro'}
        </SelectButton>  
        
        <SelectButton 
          onPress={toggleLanguage}
          icon={Languages}
        >
          {currentLanguage?.toUpperCase() || 'PT'}
        </SelectButton>
        
        <InputBar
          label={t('Nome')}
          placeholder={t('Digite seu nome')}
          onChangeText={() => {}}
        />
        <BotaoPadrao 
        className = 'bg-white border-2 border-tork-red dark:bg-tork-md-gray dark:border-tork-red'
        textClassName = 'text-tork-red dark:text-tork-red'
        >{t('Botão')}</BotaoPadrao>
      </View>

    </View>
  );
}