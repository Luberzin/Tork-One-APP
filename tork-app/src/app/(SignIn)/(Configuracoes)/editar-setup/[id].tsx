import { useIdioma } from "@/hooks/useIdioma";
import { useAppTheme } from "@/hooks/useTemaTom";
import Header from "@/src/components/Header";
import { View, Text, Alert, ActivityIndicator } from "react-native";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import InputUnderline from "@/src/components/InputUnderline";
import NumberSelect from "@/src/components/NumberSelect";
import { useState, useEffect } from "react";
import BotaoPadrao from "@/src/components/BotaoPadrao";
import { router, useLocalSearchParams } from "expo-router";
import { useSetups } from "@/hooks/useSetups";
import { useAuth } from "@/context/authContext";

export default function EditarSetup() {
    const { toggleTheme, theme } = useAppTheme();
    const { toggleLanguage, currentLanguage } = useIdioma();
    const {t, i18n} = useTranslation();
    const { user } = useAuth();
    const { updateSetupAsync, isUpdating, getSetupById, setups, isLoading } = useSetups();
    
    // Pegar o ID do setup dos parâmetros da rota
    const params = useLocalSearchParams();
    const setupId = params.id ? Number(params.id) : null;
    
    const [nome, setNome] = useState("");
    const [pedalChip, setPedalChip] = useState(0);
    const [piggyback, setPiggyback] = useState(0);
    const [loading, setLoading] = useState(true);

    // Carregar os dados do setup quando o componente montar
    useEffect(() => {
        if (setupId && setups) {
            const setup = getSetupById(setupId);
            if (setup) {
                setNome(setup.NM_setup);
                setPedalChip(setup.map_pedalchip);
                setPiggyback(setup.map_piggyback);
                setLoading(false);
            } else {
                Alert.alert(t('Erro'), t('Setup não encontrado'));
                router.back();
            }
        }
    }, [setupId, setups]);

    const handleEditarSetup = async () => {
        console.log('🔵 Botão de editar clicado!');
        console.log('📝 Dados:', { id: setupId, nome, pedalChip, piggyback });
        
        // Validação
        if (!nome.trim()) {
            Alert.alert(t('Erro'), t('Por favor, insira um nome para o setup'));
            return;
        }

        if (!setupId) {
            Alert.alert(t('Erro'), t('ID do setup não encontrado'));
            return;
        }

        try {
            console.log('🚀 Enviando requisição de atualização...');
            const resultado = await updateSetupAsync({
                id: setupId,
                data: {
                    NM_setup: nome,
                    map_pedalchip: pedalChip,
                    map_piggyback: piggyback,
                }
            });
            
            console.log('✅ Setup atualizado:', resultado);
            Alert.alert(t('Sucesso'), t('Setup atualizado com sucesso!'));
            router.back();
        } catch (error: any) {
            console.log('❌ Erro ao atualizar setup:', error);
            console.log('📦 Response:', error?.response);
            Alert.alert(
                t('Erro'), 
                error?.response?.data?.message || error?.message || t('Erro ao atualizar setup')
            );
        }
    };

    // Mostrar loading enquanto carrega os dados
    if (loading || isLoading) {
        return (
            <SafeAreaView className='flex-1 bg-[#FAFAFA] dark:bg-tork-bg-gray justify-center items-center'>
                <ActivityIndicator size="large" color="#dc2626" />
                <Text className="text-gray-600 dark:text-gray-400 mt-4">{t('Carregando...')}</Text>
            </SafeAreaView>
        );
    }

    return(
        <SafeAreaView className='flex-1 bg-[#FAFAFA] dark:bg-tork-bg-gray '>
            <Header titulo={t("Editar Setup")} botaoEsquerda='back'/>
            <View className="flex flex-1 bg-[#FAFAFA] dark:tork-bg-gray flex-col items-center justify-start">
                <View className='flex flex-col justify-start bg-white dark:tork-md-gray m-5 px-[25px] py-[32px] rounded-2xl'>
                    <InputUnderline 
                        placeholder="Nome"
                        value={nome}
                        onChangeText={setNome}
                    />
                    <View className='flex flex-row justify-between w-full gap-20 mt-6'>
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
            <View className='w-full px-7 h-[125px]'>
                <BotaoPadrao 
                    onPress={handleEditarSetup}
                    variante="black"
                    contorno="black"
                    disabled={isUpdating}
                >
                    {isUpdating ? t('Salvando...') : t('Salvar Alterações')}
                </BotaoPadrao>
            </View>
        </SafeAreaView>
    )
}
