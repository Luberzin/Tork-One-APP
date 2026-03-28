import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import Header from "@/src/components/Header";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import InputUnderline from "@/src/components/InputUnderline";
import NumberSelect from "@/src/components/NumberSelect";
import { useState } from "react";
import BotaoPadrao from "@/src/components/BotaoPadrao";
import { router } from "expo-router";
import { useSetups } from "@/src/hooks/useSetups";
import { useAuth } from "@/src/context/authContext";
import PopUp from "@/src/components/Popups/popup";


export default function CriarSetup() {
    const { toggleTheme, theme } = useAppTheme();
    const { toggleLanguage, currentLanguage } = useIdioma();
    const {t, i18n} = useTranslation();
    const { user } = useAuth();
    const { createSetupAsync, isCreating } = useSetups();
    
    const [nome, setNome] = useState("");
    const [pedalChip, setPedalChip] = useState(0);
    const [piggyback, setPiggyback] = useState(0);

    // Estados para o PopUp
    const [popupVisible, setPopupVisible] = useState(false);
    const [popupTexto, setPopupTexto] = useState("");
    const [popupCallback, setPopupCallback] = useState<(() => void) | null>(null);

    const normalizarTextoPopup = (texto: unknown, fallback: string): string => {
        if (Array.isArray(texto)) {
            return texto.map((item) => String(item)).join('\n');
        }
        if (typeof texto === 'string') {
            return texto;
        }
        if (texto && typeof texto === 'object') {
            return JSON.stringify(texto);
        }
        return fallback;
    };

    const showPopup = (texto: unknown, callback?: () => void) => {
        setPopupTexto(normalizarTextoPopup(texto, t('Erro ao processar solicitação')));
        setPopupCallback(() => callback || null);
        setPopupVisible(true);
    };

    const handleClosePopup = () => {
        setPopupVisible(false);
        if (popupCallback) {
            popupCallback();
        }
    };

    const handleCriarSetup = async () => {
    
        console.log('📝 Dados:', { nome, pedalChip, piggyback, userId: user?.id });
        
        // Validação
        if (!nome.trim()) {
            showPopup(t('Por favor, insira um nome para o setup'));
            return;
        }

        if (!user?.id) {
            console.log('❌ Usuário não autenticado');
            showPopup(t('Usuário não autenticado'));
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
            showPopup(t('Setup criado com sucesso!'), () => {
                router.back();
            });
        } catch (error: any) {
            console.log('❌ Erro ao criar setup:', error);
            console.log('📦 Response:', error?.response);
            showPopup(
                normalizarTextoPopup(error?.response?.data?.message || error?.message, t('Erro ao criar setup'))
            );
        }
    };

    return(
        <SafeAreaView className='flex-1 bg-tork-bg-light dark:bg-tork-bg-dark '>
            <Header titulo={t("Criar Setup")} botaoEsquerda='back'/>
            <View className="flex flex-1 bg-[#FAFAFA] dark:bg-tork-bg-dark flex-col items-center justify-start">
                <View className='flex flex-col items-center justify-start bg-white dark:bg-tork-dark-gray m-5 px-[25px] py-[32px] rounded-2xl w-[90%]'>
                    <View className='w-[60%] mb-10'>
                        <InputUnderline 
                            placeholder={t("Nome")}
                            value={nome}
                            onChangeText={setNome}
                        />
                    </View>

                    <View className='flex flex-row justify-around w-full gap-18 mt-6'>
                        <NumberSelect 
                            label="Pedal Chip"
                            value={pedalChip}
                            onValueChange={setPedalChip}
                            isPedalChip
                        />
                        <NumberSelect 
                            label="Piggyback"
                            value={piggyback}
                            onValueChange={setPiggyback}
                        />
                    </View>
                </View>
            </View>
            
            <View className='px-5 py-10 bg-[#FAFAFA] dark:bg-tork-bg-dark'>
                <View className='h-[50px]'>
                    <BotaoPadrao 
                        onPress={handleCriarSetup}
                        varianteBackgroundDark='dark-gray'
                        varianteBackgroundLight='black'
                        varianteFonte='saira-medium'
                        varianteTextColor='white'
                        disabled={isCreating}
                    >
                        {isCreating ? t('Criando...') : t('Criar setup')}
                    </BotaoPadrao>
                </View>
            </View>

            {/* PopUp */}
            <PopUp
                isVisible={popupVisible}
                toggleModal={handleClosePopup}
                textoPrincipal={popupTexto}
                botaoTexto="OK"
                onPress={handleClosePopup}
            />
        </SafeAreaView>
    )
}