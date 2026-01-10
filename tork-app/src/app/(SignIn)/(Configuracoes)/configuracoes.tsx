import Header from "@/src/components/Header";
import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useTranslation } from "react-i18next";
import { StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Configuracoes() {
    const { toggleTheme, theme } = useAppTheme();
    const { toggleLanguage, currentLanguage } = useIdioma();
    const {t, i18n} = useTranslation();
    return (
        <>
            <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
            <SafeAreaView key={theme} className="flex-1 bg-white dark:bg-black">
                <Header titulo={t('Configurações')} botaoEsquerda="menu" />
                <View className="flex-1 px-6">
                    
                </View>
            </SafeAreaView>
        </>
    )
}