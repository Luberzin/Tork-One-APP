import React from 'react';
import { View, Text, Button, ScrollView, ActivityIndicator } from 'react-native';
import { useAppTheme } from '../../../hooks/useTemaTom';
import { useIdioma } from '../../../hooks/useIdioma';
import { SelectButton } from '../../../components/Configuracoes/SelectButton';
import { Moon, Languages, Palette } from 'lucide-react-native';
import InputBar from '../../../components/InputBar';
import BotaoPadrao from '../../../components/BotaoPadrao';
import PopUp from '../../../components/Popups/popup';
import '../../../../utils/idiomas/i18n';
import { useTranslation } from 'react-i18next'
import Header from '../../../components/Header';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/src/context/authContext';
import CardSetup from '@/src/components/CardSetup';
import { router } from 'expo-router';
import { useSetups } from '@/src/hooks/useSetups';

export default function MeuSetup() {
    const { toggleTheme, theme } = useAppTheme();
    const { toggleLanguage, currentLanguage } = useIdioma();
    const {t, i18n} = useTranslation();

    const [isPopupVisible, setIsPopupVisible] = React.useState(false);
    const togglePopup = () => {
        setIsPopupVisible(!isPopupVisible);
    };

    const showLimitPopup = () => {
        setIsPopupVisible(true);
    };

    // Buscar setups do usuário logado
    const { setups, isLoading, isError } = useSetups();

    return(
        <SafeAreaView className='flex-1 bg-[#FAFAFA] dark:bg-tork-bg-dark'>
            <Header titulo={t("Meu Setup")} botaoEsquerda='back'/>
            
            <ScrollView 
                style={{ flex: 1 }}
                contentContainerStyle={{ gap: 16, padding: 20, paddingTop: 32 }}
                showsVerticalScrollIndicator={false}
            >
                {isLoading ? (
                    <View className='items-center justify-center py-20'>
                        <ActivityIndicator size="large" color="#FF0000" />
                    </View>
                ) : isError || !setups || setups.length === 0 ? (
                    <View className='items-center justify-center py-20'>
                        <Text className='text-gray-600 dark:text-gray-400 text-lg text-center'>
                            {t('Nenhum setup cadastrado')}
                        </Text>
                    </View>
                ) : (
                    setups.map((setup: any) => (
                        <CardSetup
                            key={setup.id}
                            id={setup.id}
                            titulo={setup.NM_setup}
                            pedalChip={setup.map_pedalchip}
                            piggyBack={setup.map_piggyback}
                            onShowPopup={showLimitPopup}
                        />
                    ))
                )}
            </ScrollView>
            <View className="flex h-[20%] flex-col justify-center align-center">
                <View className='h-[50%] px-5 pb-6 pt-4 bg-[#FAFAFA] dark:bg-tork-bg-dark'>
                    <BotaoPadrao 
                        onPress={() => router.push('/(SignIn)/(Configuracoes)/criar-setup')}
                        varianteBackgroundDark='dark-gray'
                        varianteBackgroundLight='black'
                        varianteFonte='saira-medium'
                        varianteTextColor='white'
                    >
                        {t('Criar Setup')}
                    </BotaoPadrao>
                </View>
            </View>

            <PopUp
                isVisible={isPopupVisible}
                toggleModal={togglePopup}
                textoPrincipal={t('Limite atingido! Você já possui 4 setups favoritados.')}
                botaoTexto="OK"
                onPress={togglePopup}
                botaoVariante="red"
            />
        </SafeAreaView>
    );
}

