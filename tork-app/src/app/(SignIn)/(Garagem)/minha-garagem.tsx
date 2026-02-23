import Header from "@/src/components/Header";
import LoadingSpinner from "@/src/components/LoadingSpinner";
import CardCarro from "@/src/components/MinhaGaragem/CardCarro";
import SideBar from "@/src/components/SideBar";
import { useAuth } from "@/src/context/authContext";
import { useCarros } from "@/src/hooks/useCarros";
import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


export default function MeuCarro() {
    const { theme } = useAppTheme();
    const { currentLanguage } = useIdioma();
    const { t } = useTranslation();
    const { user } = useAuth();
    const router = useRouter();

    //estados gerais
    const [isSidebarVisible, setSidebarVisible] = useState(false);

    //buscar carros do usuário logado
    const { carros, isLoading, isError } = useCarros();
    return(
        <SafeAreaView className='flex-1 bg-[#FAFAFA] dark:bg-tork-bg-dark'>
            <Header titulo={t("Minha garagem")} botaoEsquerda='menu' onMenuPress={() => setSidebarVisible(true)} />
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ gap: 16, padding: 20, paddingTop: 32 }}
                showsVerticalScrollIndicator={false}
            >
                {isLoading ? (
                    <View className='items-center justify-center py-20'>
                        <LoadingSpinner size="large" color="#FF0000" />
                    </View>
                ) : isError || !carros || carros.length === 0 ? (
                    <View className='items-center justify-center py-20'>
                        <Text className='text-gray-500 dark:text-gray-400'>{t("Nenhum carro encontrado")}</Text>
                    </View>
                ) : (
                    carros.map((carro: any) => (
                        <CardCarro
                            key={carro.id}
                            id={carro.id}
                            nome={carro.NM_carro}
                            fotoCustomizada={carro.fotoCustomizada?.url || ''}
                            fotoModelo={carro.fotoModelo?.url || ''}
                        />
                    ))
                )}
            </ScrollView>

            <View className = 'flex-1 justify-end items-center mb-6'>
                <Text 
                    onPress={() => router.push('/(SignIn)/(Garagem)/criar-carro')} 
                    className='text-tork-red text-lg font-saira-medium'
                >
                    {t("Adicionar novo veículo")}
                </Text>
            </View>
            <SideBar
                isVisible={isSidebarVisible}
                onClose={() => setSidebarVisible(false)}
            />
        </SafeAreaView>
    )
}
        
        