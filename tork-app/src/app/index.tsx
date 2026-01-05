import React from 'react';
import { View, Text, Button } from 'react-native';
import { useAppTheme } from '../hooks/useTemaTom';
import { useIdioma } from '../hooks/useIdioma';
import { SelectButton } from '../components/Configuracoes/SelectButton';
import { Moon, Languages, Palette } from 'lucide-react-native';
import InputBar from '../components/InputBar';
import BotaoPadrao from '../components/BotaoPadrao';
import PopUp from '../components/Popups/popup';
import './../../utils/idiomas/i18n';
import { useTranslation } from 'react-i18next'
import Header from '../components/Header';
import { SafeAreaView } from 'react-native-safe-area-context';
import SideBar from '../components/SideBar';
import { router } from 'expo-router';

export default function TestScreen() {
  const { toggleTheme, theme } = useAppTheme();
  const { toggleLanguage, currentLanguage } = useIdioma();
  const [ isSidebarVisible, setSidebarVisible ] = React.useState(false);
  const {t, i18n} = useTranslation();
  const [isPopupVisible, setIsPopupVisible] = React.useState(false);
  const [buttonColor, setButtonColor] = React.useState<'red' | 'black'>('red');

  const togglePopup = () => {
    setIsPopupVisible(!isPopupVisible);
  };

  const toggleButtonColor = () => {
    setButtonColor(buttonColor === 'red' ? 'black' : 'red');
  };

  return (
    // "flex-1": Ocupa a tela toda (resolve o problema de ficar no canto)
    // "justify-center items-center": Centraliza tudo
    // "bg-white dark:bg-neutral-900": Muda o fundo automaticamente
    <SafeAreaView className="flex-1 bg-white dark:bg-zinc-800 px-5">
    
        <Header titulo={t("Painel de Controle")} botaoEsquerda='menu' showInfoButton onMenuPress={() => setSidebarVisible(true)}/>
        {/* Texto muda de cor automaticamente */}
        <View className='flex-1 flex-col justify-center items-center'>  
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

            <SelectButton 
              onPress={toggleButtonColor}
              icon={Palette}
            >
              {buttonColor === 'red' ? 'Vermelho' : 'Preto'}
            </SelectButton>
            
            <InputBar
              label={t('Nome')}
              placeholder={t('Digite seu nome')}
              onChangeText={() => {}}
            />
            <BotaoPadrao 
              className={`border-2 border-tork-red ${buttonColor === 'red' ? 'bg-tork-red' : 'bg-black'}`}
              textClassName='text-white'
            >
              {t('Botão')}
            </BotaoPadrao>

            <BotaoPadrao 
              onPress={togglePopup}
              className='bg-tork-red dark:bg-tork-red mb-5'
              textClassName='text-white dark:text-white'
            >
              {t('Abrir PopUp')}
            </BotaoPadrao>

            <BotaoPadrao 
              onPress={() => router.push('/(SignOut)/login')}
              className='bg-tork-red dark:bg-tork-red mb-5'
              textClassName='text-white dark:text-white'
            >
              {t('Abrir Login')}
            </BotaoPadrao>
          </View>

          <PopUp
            isVisible={isPopupVisible}
            toggleModal={togglePopup}
            textoPrincipal={t('Este é um popup de teste!')}
            botaoTexto={t('Fechar')}
            onPress={togglePopup}
            botaoDoisTexto={t('Abrir')}
            botaoDoisVariante='black'
          />
          </View>
          <SideBar 
              isVisible={isSidebarVisible}
              onClose={() => setSidebarVisible(false)}
          />
    </SafeAreaView>
  );
}