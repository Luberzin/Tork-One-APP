import { SelectButton } from "@/src/components/Configuracoes/SelectButton";
import Header from "@/src/components/Header";
import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useWidget } from "@/src/hooks/useWidget";
import { t } from "i18next";
import { ArrowUpDown, SunMoon } from "lucide-react-native";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Configuracoes() {
    const {theme, toggleTheme} = useAppTheme();
    const {currentLanguage, toggleLanguage} = useIdioma();
    const {currentWidget, toggleWidget} = useWidget();

    return (
        <>
            <SafeAreaView className='flex-1 bg-white dark:bg-tork-bg-dark'>
                <Header titulo="Configurações" botaoEsquerda="menu" />

                <View className='flex-1 bg-tork-bg-light dark:bg-tork-bg-dark px-6'>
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
                    <View className="w-full mt-8">
                        <Text className="text-2xl font-saira-bold text-black dark:text-white mb-4">
                            {t('Preferências')}
                        </Text>
                        <Text className="text-base font-medium text-black dark:text-white mb-2">
                            {t('Tema')}
                        </Text>
                        <View className='w-[60%] mb-6'>
                            <SelectButton icon={SunMoon} onPress={toggleTheme} variantFonte="Inter" >
                                {theme === 'light' ? t('Claro') : t('Escuro')}
                            </SelectButton>  
                        </View>

                    </View>
                </View>
            </SafeAreaView> 
        </>
    );
}