import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import Header from "@/src/components/Header";
import { View, Text, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import InputUnderline from "@/src/components/InputUnderline";
import NumberSelect from "@/src/components/NumberSelect";
import { useState } from "react";
import BotaoPadrao from "@/src/components/BotaoPadrao";
import { router } from "expo-router";
import { useSetups } from "@/src/hooks/useSetups";
import { useAuth } from "@/src/context/authContext";


export default function CriarSetup() {
    const { toggleTheme, theme } = useAppTheme();
    const { toggleLanguage, currentLanguage } = useIdioma();
    const {t, i18n} = useTranslation();
    const { user } = useAuth();
    const { createSetupAsync, isCreating } = useSetups();
    
    const [nome, setNome] = useState("");
    const [pedalChip, setPedalChip] = useState(0);
    const [piggyback, setPiggyback] = useState(0);

    const handleCriarSetup = async () => {
    
        console.log('📝 Dados:', { nome, pedalChip, piggyback, userId: user?.id });
        
        // Validação
        if (!nome.trim()) {
            Alert.alert(t('Erro'), t('Por favor, insira um nome para o setup'));
            return;
        }

        if (!user?.id) {
            console.log('❌ Usuário não autenticado');
            Alert.alert(t('Erro'), t('Usuário não autenticado'));
            return;
        }

        try {
            console.log('🚀 Enviando requisição...');
            const resultado = await createSetupAsync({
                NM_setup: nome,
                map_pedalchip: pedalChip,
                map_piggyback: piggyback,
                id_usuario: user.id
            });
            
            console.log('✅ Setup criado:', resultado);
            Alert.alert(t('Sucesso'), t('Setup criado com sucesso!'));
            router.back();
        } catch (error: any) {
            console.log('❌ Erro ao criar setup:', error);
            console.log('📦 Response:', error?.response);
            Alert.alert(
                t('Erro'), 
                error?.response?.data?.message || error?.message || t('Erro ao criar setup')
            );
        }
    };

    return(
        <SafeAreaView className='flex-1 bg-[#FAFAFA] dark:bg-tork-bg-dark '>
            <Header titulo={t("Criar Setup")} botaoEsquerda='back'/>
            <View className="flex flex-1 bg-[#FAFAFA] dark:bg-tork-bg-dark flex-col items-center justify-start">
                <View className='flex flex-col items-center justify-start bg-white dark:bg-tork-dark-gray m-5 px-[25px] py-[32px] rounded-2xl w-[90%]'>
                    <InputUnderline 
                        placeholder="Nome"
                        value={nome}
                        onChangeText={setNome}
                    />
                    <View className='flex flex-row justify-around w-full gap-18 mt-6'>
                        <NumberSelect 
                            label="Pedal Chip"
                            value={pedalChip}
                            onValueChange={setPedalChip}
                        />
                        <NumberSelect 
                            label="Piggyback"
                            value={piggyback}
                            onValueChange={setPiggyback}
                        />
                    </View>
                </View>
            </View>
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
        </SafeAreaView>
    )
}