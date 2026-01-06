import React from 'react';
import { View, Text, Button, Alert } from 'react-native';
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
import { Link, router } from 'expo-router';
import { ScrollView } from 'react-native-gesture-handler';
import { useFavoritos } from '../context/favoritosContext';

export default function TestScreen() {
  const { toggleTheme, theme } = useAppTheme();
  const { toggleLanguage, currentLanguage } = useIdioma();
  const [ isSidebarVisible, setSidebarVisible ] = React.useState(false);
  const {t, i18n} = useTranslation();
  const [isPopupVisible, setIsPopupVisible] = React.useState(false);
  const [buttonColor, setButtonColor] = React.useState<'red' | 'black'>('red');
  const { clearAllFavoritos, favoritos } = useFavoritos();

  const handleClearCache = async () => {
    await clearAllFavoritos();
    Alert.alert('Sucesso', 'Cache de favoritos limpo!');
  };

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
          <Text className="text-3xl font-bold mb-2 text-red-700 dark:text-red-600 py-5">
            {t('Tema:')} {theme?.toUpperCase()}
          </Text>

          <Text className="text-base mb-10 opacity-70 text-black dark:text-gray-300">
            {t('Agora usando classes do Tailwind!')}
          </Text>

          <View className="w-[50%] gap-4">
            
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

            <SelectButton 
              onPress={toggleTheme}
              icon={Moon}
            >
              {theme === 'dark' ? 'Claro' : 'Escuro'}
            </SelectButton>  
            <Text className="text-center font-saira-bold text-black dark:text-white">Tela de navegação</Text>
            
            {/*Tela de navegação */}
            <View className='w-full h-[250px] border border-gray-300 dark:border-gray-600 rounded-lg'>
              <ScrollView 
                className='flex-1 w-full'
                contentContainerStyle={{ gap: 16, paddingVertical: 8, paddingHorizontal: 8 }}
                showsVerticalScrollIndicator={true}
              >
               
                  <BotaoPadrao 
                    onPress={() => router.push({pathname: '/(SignOut)/cadastro2', params: { token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjI5LCJlbWFpbCI6ImNocnlzb3N0b21vbWF0ZXVzQGdtYWlsLmNvbSIsImlhdCI6MTc2NzcyNDg4NSwiZXhwIjoxNzY3NzI2Njg1fQ.JT-vgzSsEk5SobbvB7CMeQaqGw40jVbYvxuw_Gk4i74' }})}
                    varianteBackgroundDark='dark-gray'
                    varianteBackgroundLight='black'
                    varianteFonte='roboto'
                    varianteTextColor='white'
                    >
                      Cadastro2
                  </BotaoPadrao>

                  <BotaoPadrao 
                    onPress={() => router.push('/(SignOut)/cadastro1')}
                    varianteBackgroundDark='dark-gray'
                    varianteBackgroundLight='black'
                    varianteFonte='roboto'
                    varianteTextColor='white'
                    >
                    {t('Cadastro')}
                  </BotaoPadrao>
                  <BotaoPadrao 
                  onPress={() => router.push('/(SignIn)/(Configuracoes)/meu-setup')}
                  varianteBackgroundDark='dark-gray'
                  varianteBackgroundLight='black'
                  varianteFonte='roboto'
                  varianteTextColor='white'>
                    {t('Meu Setup')}
                  </BotaoPadrao>


                  <BotaoPadrao  
                    onPress={() => router.push('/(SignOut)/login')}
                    varianteBackgroundDark='dark-gray'
                    varianteBackgroundLight='black'
                    varianteFonte='roboto'
                    varianteTextColor='white'
                    >
                    {t('Login')}
                  </BotaoPadrao>


                <BotaoPadrao 
                  onPress={handleClearCache}
                  varianteBackgroundDark='dark-gray'
                  varianteBackgroundLight='black'
                  varianteFonte='roboto'
                  varianteTextColor='white'
                >
                  Limpar Cache Favoritos ({favoritos.length})
                </BotaoPadrao>
              </ScrollView>
            </View>

            <BotaoPadrao 
              onPress={togglePopup}
              varianteBackgroundDark='dark-gray'
              varianteBackgroundLight='black'
              varianteFonte='saira-medium'
              varianteTextColor='white'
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