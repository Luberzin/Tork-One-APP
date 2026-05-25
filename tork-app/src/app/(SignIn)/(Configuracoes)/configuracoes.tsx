import { SelectButton } from "@/src/components/Configuracoes/SelectButton";
import { Toggle } from "@/src/components/Configuracoes/Toggle";
import Header from "@/src/components/Header";
import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useWidget } from "@/src/context/widgetContext";
import { useConfiguracoes } from "@/src/context/configuracoesContext";
import { useRouter } from "expo-router";
import { AppWindow, ArrowUpDown, FileText, Globe, Languages, SunMoon } from "lucide-react-native"; //ArrowUpDown, SunMoon, Globe, AppWindow,FileText
import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import React from "react";
import SideBar from "@/src/components/SideBar";
import Constants from "expo-constants";

export default function Configuracoes() {
    const router = useRouter();
     const { t } = useTranslation();
    const {theme = "light", toggleTheme} = useAppTheme();
    const {currentLanguage, toggleLanguage} = useIdioma();
    const {currentWidget, toggleWidget} = useWidget();
    const {autoStop, setAutoStop} = useConfiguracoes();
    const [isSidebarVisible, setSidebarVisible] = React.useState(false);
    const appVersion = Constants.expoConfig?.version ?? '1.0.0';

    return (
        <>
            <SafeAreaView className='flex-1 bg-tork-bg-light dark:bg-tork-bg-dark' key={theme}>
                <Header titulo={t("Configurações")} botaoEsquerda="menu" onMenuPress={() => setSidebarVisible(true)} />

                <ScrollView className='flex-1 bg-tork-bg-light dark:bg-tork-bg-dark px-6' showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow:1 }}>
                    {/*Abrir na tela*/}
                    <View className="w-full mt-10">
                        <Text className="text-2xl font-saira-semibold text-black dark:text-white mb-4">
                           {t('Abrir na tela:')}
                        </Text> 
                        <View className='w-[60%]'>
                            <SelectButton icon={ArrowUpDown} onPress={toggleWidget} variantFonte="Saira" >
                                {currentWidget === 'Pedal Chip' ? 'Pedal Chip' : 'Piggyback'}
                            </SelectButton>  
                        </View>
                    </View>    
                    {/*Preferencias*/}
                    <View className=" mt-6">
                        <Text className="text-2xl font-saira-semibold text-tork-bg-dark dark:text-white mb-2">
                            {t('Preferências')}
                        </Text>

                        <Text className="text-lg font-saira-semibold text-tork-dark-gray dark:text-white mb-2">
                            {t('Tema')}
                        </Text>
                        <View className='w-[60%] mb-4'>
                            <SelectButton icon={SunMoon} onPress={toggleTheme} variantFonte="Inter" >
                                {theme === 'light' ? t('Claro') : t('Escuro')}
                            </SelectButton>  
                        </View>
                        <Text className='text-lg font-saira-semibold text-tork-dark-gray dark:text-white mb-2'>
                            {t('Idioma')}
                        </Text>
                        <View className='w-[60%]'>
                            <SelectButton onPress={() => toggleLanguage()} icon={Globe} variantFonte="Inter" >
                               {currentLanguage?.toUpperCase() || 'PT'}
                            </SelectButton>
                        </View>
                    </View>

                    {/*Dispositivo*/}
                    <View className=" mt-6">
                        <Text className='text-2xl font-saira-semibold text-tork-bg-dark dark:text-white'>
                            {t('Dispositivo')}
                        </Text>
                        <Text className='text-lg font-saira-semibold text-tork-dark-gray dark:text-[#999999] mt-2'>
                            {t('Ativar função Auto-Stop (Cruze Turbo)')}
                        </Text>
                        <View className='w-[20%] md:w-[14%] mt-1'>
                            <Toggle 
                            value={autoStop} 
                            onValueChange={setAutoStop} 
                            />
                        </View>
                        <SelectButton icon={AppWindow} onPress={() => router.push('/(SignIn)/(Configuracoes)/meu-setup')} className="mt-4 w-full py-2" varianteArrow="right" iconSize="large" >
                            {t('Meus setups')}
                        </SelectButton>
                    </View>

                    {/*Auxílio*/}
                    <View className='mt-6'>
                        <Text className='text-2xl font-saira-semibold text-tork-bg-dark dark:text-white'>
                            {t('Auxílio')}
                        </Text>
                        <SelectButton icon={FileText} onPress={() => router.push('/(SignIn)/(Configuracoes)/(Manual)/manual')} className="mt-4 w-full py-2" varianteArrow="right" iconSize="large" >
                            {t('Manual')}
                        </SelectButton>
                    </View>

                    {/*Versão*/}
                    <View className='mt-auto items-center '>
                        <Text className='text-base font-saira-medium text-[#999999] my-5 '>
                            {t('Versão')} {appVersion}
                        </Text>
                    </View>
                    
                </ScrollView>
                <SideBar 
                    isVisible={isSidebarVisible}
                    onClose={() => setSidebarVisible(false)}
                />
            </SafeAreaView> 
        </>
    );
}