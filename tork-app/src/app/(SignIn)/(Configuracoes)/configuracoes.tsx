import { SelectButton } from "@/src/components/Configuracoes/SelectButton";
import { Toggle } from "@/src/components/Configuracoes/Toggle";
import Header from "@/src/components/Header";
import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useWidget } from "@/src/context/widgetContext";
import { useConfiguracoes } from "@/src/context/configuracoesContext";
import { useRouter } from "expo-router";
import { AppWindow, ArrowUpDown, FileText, Globe, Languages, SunMoon, Trash } from "lucide-react-native"; //ArrowUpDown, SunMoon, Globe, AppWindow,FileText
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import React from "react";
import SideBar from "@/src/components/SideBar";
import Constants from "expo-constants";
import PopUp from "@/src/components/Popups/popup";
import api from "@/services/axios";
import { useAuth } from "@/src/context/authContext";

export default function Configuracoes() {
    const router = useRouter();
     const { t } = useTranslation();
    const {theme = "light", toggleTheme} = useAppTheme();
    const {currentLanguage, toggleLanguage} = useIdioma();
    const {currentWidget, toggleWidget} = useWidget();
    const {autoStop, setAutoStop} = useConfiguracoes();
    const [isSidebarVisible, setSidebarVisible] = React.useState(false);
    const appVersion = Constants.expoConfig?.version ?? '1.0.0';
    const { user, signOut } = useAuth();
    const [isDeletePopUpVisible, setIsDeletePopUpVisible] = React.useState(false);
    const [isDeleting, setIsDeleting] = React.useState(false);

    const handleDeleteAccount = () => {
        setIsDeletePopUpVisible(true);
    };

    const confirmDeleteAccount = async () => {
        try {
            setIsDeleting(true);
            await api.delete(`/usuario/${user?.id}`);
            setIsDeletePopUpVisible(false);
            await signOut();
            router.replace('/(SignOut)/login');
        } catch (error) {
            Alert.alert(t("Erro"), t("Nao foi possivel deletar a conta. Tente novamente mais tarde."));
        } finally {
            setIsDeleting(false);
        }
    };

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
                        <Pressable
                            onPress={handleDeleteAccount}
                            className="flex-row items-center justify-center gap-2 mt-6 px-2 py-3"
                            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                        >
                            <Trash size={22} color="#EF4444" />
                            <Text className="text-lg font-saira-medium text-red-500 mt-1">
                                {t('Deletar conta')}
                            </Text>
                        </Pressable>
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
            <PopUp
                isVisible={isDeletePopUpVisible}
                toggleModal={() => setIsDeletePopUpVisible(false)}
                textoPrincipal={t("Tem certeza que deseja deletar a conta?")}
                botaoTexto={t("Deletar conta")}
                onPress={confirmDeleteAccount}
                botaoDoisTexto={t("Cancelar")}
                onPressDois={() => setIsDeletePopUpVisible(false)}
                isLoading={isDeleting}
            />
        </>
    );
}