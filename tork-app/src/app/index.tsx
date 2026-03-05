import React from 'react';
import { View, Text, Alert, ScrollView } from 'react-native';
import { useAppTheme } from '../hooks/useTemaTom';
import { useIdioma } from '../hooks/useIdioma';
import { useWidget } from '@/src/context/widgetContext';
import { SelectButton } from '../components/Configuracoes/SelectButton';
import { Moon, Languages, Palette } from 'lucide-react-native';
import BotaoPadrao from '../components/BotaoPadrao';
import PopUp from '../components/Popups/popup';
import './../../utils/idiomas/i18n';
import { useTranslation } from 'react-i18next';
import Header from '../components/Header';
import { SafeAreaView } from 'react-native-safe-area-context';
import SideBar from '../components/SideBar';
import { router } from 'expo-router';
import { useFavoritos } from '../context/favoritosContext';
import { useConfiguracoes } from '../context/configuracoesContext';

export default function TestScreen() {
  const { toggleTheme, theme = "light" } = useAppTheme();
  const { toggleLanguage, currentLanguage } = useIdioma();
  const { currentWidget , isLoading} = useWidget();
  const { autoStop } = useConfiguracoes();
  const [isSidebarVisible, setSidebarVisible] = React.useState(false);
  const { t } = useTranslation();
  const [isPopupVisible, setIsPopupVisible] = React.useState(false);
  const [buttonColor, setButtonColor] = React.useState<'red' | 'black'>('red');
  const { clearAllFavoritos, favoritos } = useFavoritos();

  const handleClearCache = async () => {
    await clearAllFavoritos();
    Alert.alert('Sucesso', 'Cache de favoritos limpo!');
  };

  const togglePopup = () => setIsPopupVisible(!isPopupVisible);
  const toggleButtonColor = () => setButtonColor(buttonColor === 'red' ? 'black' : 'red');

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-black">
      {/* Header fixo no topo */}
      <Header 
        titulo={t("Painel de Controle")} 
        botaoEsquerda='menu' 
        showInfoButton 
        onMenuPress={() => setSidebarVisible(true)}
      />

      {/* ScrollView Principal (Tela inteira) */}
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1, alignItems: 'center', paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        
        {/* Textos de Feedback de Tema */}
        <View className="items-center py-8">
          <Text className="text-3xl font-bold mb-2 text-red-700 dark:text-red-600 text-center">
            {t('Tema:')} {theme?.toUpperCase()}
          </Text>
          <Text className="text-base opacity-70 text-black dark:text-gray-300">
            {t('Agora usando classes do Tailwind!')}
          </Text>
        </View>

        {/* Container de Controles e Botões */}
        <View className="w-full max-w-[400px] gap-y-4">
          
          {/* Seletores de Configuração */}
            <SelectButton onPress={toggleLanguage} icon={Languages}>
              {currentLanguage?.toUpperCase() || 'PT'}
            </SelectButton>

            <SelectButton onPress={toggleButtonColor} icon={Palette}>
              {buttonColor === 'red' ? 'Vermelho' : 'Preto'}
            </SelectButton>

            <SelectButton onPress={toggleTheme} icon={Moon}>
              {theme === 'dark' ? 'Claro' : 'Escuro'}
            </SelectButton>

            <View className="h-[1px] bg-gray-200 dark:bg-gray-700 my-4" />

            {/* Exibição do Auto-Stop */}
            <View className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <Text className="text-center font-saira-semibold text-black dark:text-white">
                Auto-Stop: <Text className="text-red-600 dark:text-red-400">{autoStop ? 'True' : 'False'}</Text>
              </Text>
            </View>

            {/* Exibição do Widget Atual */}
            <View className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <Text className="text-center font-saira-semibold text-black dark:text-white">
                Widget Selecionado: <Text className="text-red-600 dark:text-red-400">{isLoading ? 'Carregando...' : currentWidget }</Text>
              </Text>
            </View>

            <View className="h-[1px] bg-gray-200 dark:bg-gray-700 my-4" />

            <Text className="text-center font-saira-bold text-black dark:text-white mb-2">
              {t('Navegação do App')}
            </Text>

            {/* --- ÁREA DE NAVEGAÇÃO COM TAMANHO DEFINIDO --- */}
            {/* Altere o h-[350px] abaixo para mudar a altura da janela de botões */}
            <View className="h-[350px] w-full border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900">
                <ScrollView 
                    nestedScrollEnabled={true} // Permite scroll interno no Android
                    className="flex-1 p-4"
                    contentContainerStyle={{ gap: 12, paddingBottom: 20 }} // Espaçamento entre os botões
                    showsVerticalScrollIndicator={true}
                >
                  <View className="h-[50px]">
                    <BotaoPadrao
                        onPress={() => router.push('/(SignOut)/login')}
                        varianteBackgroundDark='dark-gray'
                        varianteBackgroundLight='black'
                        varianteFonte='roboto'
                        varianteTextColor='white'
                    >
                        {t('Login')}
                    </BotaoPadrao>
                  </View>
                  <View className="h-[50px]">
                    <BotaoPadrao
                        onPress={() => router.push('/(SignIn)/(Configuracoes)/meu-setup')}
                        varianteBackgroundDark='dark-gray'
                        varianteBackgroundLight='black'
                        varianteFonte='roboto'
                        varianteTextColor='white'
                    >
                        {t('Meu Setup')}
                    </BotaoPadrao>
                  </View>
                  <View className="h-[50px]">
                    <BotaoPadrao
                        onPress={handleClearCache}
                        varianteBackgroundDark='dark-gray'
                        varianteBackgroundLight='black'
                        varianteFonte='roboto'
                        varianteTextColor='white'
                    >
                        Limpar Cache ({favoritos.length})
                    </BotaoPadrao>
                  </View>
                  <View className="h-[50px]">
                    <BotaoPadrao
                        onPress={togglePopup}
                        varianteBackgroundDark='dark-gray'
                        varianteBackgroundLight='black'
                        varianteFonte='saira-medium'
                        varianteTextColor='white'
                    >
                        {t('Abrir Login (Popup)')}
                    </BotaoPadrao>
                  </View>
                  <View className="h-[50px]">
                    <BotaoPadrao
                        onPress={() => router.push('/(SignIn)/(Configuracoes)/configuracoes')}
                        varianteBackgroundDark='dark-gray'
                        varianteBackgroundLight='black'
                        varianteFonte='saira-medium'
                        varianteTextColor='white'
                    >
                        {t('Abrir Configurações')}
                    </BotaoPadrao>
                  </View>
                  <View className="h-[50px]">
                    <BotaoPadrao
                        onPress={() => router.push('/(SignIn)/home')}
                        varianteBackgroundDark='dark-gray'
                        varianteBackgroundLight='black'
                        varianteFonte='saira-medium'
                        varianteTextColor='white'
                    >
                        {t('Home')}
                    </BotaoPadrao>
                  </View>
                  <View className="h-[50px]">
                    <BotaoPadrao
                        onPress={() => router.push('/(SignIn)/bluetoothConnect')}
                        varianteBackgroundDark='dark-gray'
                        varianteBackgroundLight='black'
                        varianteFonte='saira-medium'
                        varianteTextColor='white'
                    >
                        {t('Bluetooth')}
                    </BotaoPadrao>
                  </View>
                </ScrollView>
            </View>
            <View className='h-[20%]'>
              <BotaoPadrao
                onPress={() => router.push('/(SignIn)/(Garagem)/minha-garagem')}
                varianteBackgroundDark='dark-gray'
                varianteBackgroundLight='black'
                varianteFonte='saira-medium'
                varianteTextColor='white'
                >
                {t('Abrir Meu Carro')}
              </BotaoPadrao>
            </View>
            <View className='h-[20%]'>
              <BotaoPadrao
                onPress={() => router.push('/(SignIn)/garagem-netflix')}
                varianteBackgroundDark='dark-gray'
                varianteBackgroundLight='black'
                varianteFonte='saira-medium'
                varianteTextColor='white'
                >
                {t('Abrir Garagem Netflix')}
              </BotaoPadrao>
            </View>
          </View>
      </ScrollView>

      {/* Componentes de Sobreposição (Modais/Sidebar) */}
      <PopUp
        isVisible={isPopupVisible}
        toggleModal={togglePopup}
        textoPrincipal={t('Este é um popup de teste!')}
        botaoTexto={t('Fechar')}
        onPress={togglePopup}
        botaoDoisTexto={t('Abrir')}
        botaoDoisVariante='black'
      />
      
      <SideBar 
        isVisible={isSidebarVisible}
        onClose={() => setSidebarVisible(false)}
      />
    </SafeAreaView>
  );
}