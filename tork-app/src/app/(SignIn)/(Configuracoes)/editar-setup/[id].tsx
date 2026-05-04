import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import Header from "@/src/components/Header";
import { View, Text, ActivityIndicator, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import InputUnderline from "@/src/components/InputUnderline";
import NumberSelect from "@/src/components/NumberSelect";
import { useState, useEffect } from "react";
import BotaoPadrao from "@/src/components/BotaoPadrao";
import { router, useLocalSearchParams } from "expo-router";
import { useSetups } from "@/src/hooks/useSetups";
import { useAuth } from "@/src/context/authContext";
import { Trash2 } from "lucide-react-native";
import PopUp from "@/src/components/Popups/popup";
import { useFavoritos } from "@/src/context/favoritosContext";

export default function EditarSetup() {
    const { toggleTheme, theme } = useAppTheme();
    const { toggleLanguage, currentLanguage } = useIdioma();
    const { t } = useTranslation();
    const { user } = useAuth();
    const { updateSetupAsync, isUpdating, deleteSetupAsync, isDeleting, getSetupById, setups, isLoading } = useSetups();
    const { removeFavoritoById, updateFavorito } = useFavoritos();
    
    // Pegar o ID do setup dos parâmetros da rota
    const params = useLocalSearchParams();
    const setupId = params.id ? Number(params.id) : null;
    
    const [nome, setNome] = useState("");
    const [pedalChip, setPedalChip] = useState(0);
    const [piggyback, setPiggyback] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isPopupVisible, setIsPopupVisible] = useState(false);
    const [isSuccessPopupVisible, setIsSuccessPopupVisible] = useState(false);
    const [isUpdateSuccessPopupVisible, setIsUpdateSuccessPopupVisible] = useState(false);
    
    //Estados para PopUp
    const [popupVisible, setPopupVisible] = useState(false);
    const [popupTexto, setPopupTexto] = useState("");
    const [popupCallback, setPopupCallback] = useState<(() => void) | null>(null);
    
    // NOVO: Estado para controlar se o item foi deletado intencionalmente
    const [isDeleted, setIsDeleted] = useState(false);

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

    // Carregar os dados do setup quando o componente montar
    useEffect(() => {
        // Se o usuário acabou de deletar, interrompe a verificação para não expulsá-lo da tela
        if (isDeleted) return;

        if (setupId && setups) {
            const setup = getSetupById(setupId);
            if (setup) {
                setNome(setup.NM_setup);
                setPedalChip(setup.map_pedalchip);
                setPiggyback(setup.map_piggyback);
                setLoading(false);
            } else {
                // Só executa o back automático se NÃO for um processo de deleção
                showPopup(t('Setup não encontrado'), () => router.back());
            }
        }
    }, [setupId, setups, isDeleted]); // Adicionado isDeleted nas dependências

    const handleEditarSetup = async () => {
        console.log('🔵 Botão de editar clicado!');
        console.log('📝 Dados:', { id: setupId, nome, pedalChip, piggyback });
        
        // Validação
        if (!nome.trim()) {
            showPopup(t('Por favor, insira um nome para o setup'));
            return;
        }

        if (!setupId) {
            showPopup(t('ID do setup não encontrado'));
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
            
            // Atualizar também nos favoritos do AsyncStorage (caso ele esteja favoritado)
            updateFavorito(setupId, {
                titulo: nome,
                pedalChip: pedalChip,
                piggyBack: piggyback,
            });
            
            console.log('✅ Setup atualizado:', resultado);
            setIsUpdateSuccessPopupVisible(true);
        } catch (error: any) {
            console.log('❌ Erro ao atualizar setup:', error);
            console.log('📦 Response:', error?.response);
            showPopup(normalizarTextoPopup(error?.response?.data?.message || error?.message, t('Erro ao atualizar setup')));
        }
    };

    const handleDeletarSetup = async () => {
        setIsPopupVisible(true);
    };

    const confirmarDelecao = async () => {
        if (!setupId) return;
        
        setIsPopupVisible(false); // Fecha popup de confirmação imediatamente
        
        try {
            // Marca como deletado para travar o useEffect
            setIsDeleted(true);

            await deleteSetupAsync(setupId);
            console.log('✅ Setup deletado com sucesso');
            
            // Remover dos favoritos se estiver favoritado
            removeFavoritoById(setupId);
            
            // Mostra popup de sucesso e aguarda interação do usuário
            setIsSuccessPopupVisible(true);
        } catch (error: any) {
            setIsDeleted(false); // Reseta caso dê erro
            console.log('❌ Erro ao deletar setup:', error);
            showPopup(normalizarTextoPopup(error?.response?.data?.message || error?.message, t('Erro ao deletar setup')));
        }
    };

    const handleSuccessPopupClose = () => {
        setIsSuccessPopupVisible(false);
        router.back();
    };

    const handleUpdateSuccessPopupClose = () => {
        setIsUpdateSuccessPopupVisible(false);
        router.back();
    };

    // Mostrar loading enquanto carrega os dados
    if (loading || isLoading) {
        return (
            <SafeAreaView className='flex-1 bg-[#FAFAFA] dark:bg-tork-bg-dark justify-center items-center'>
                <ActivityIndicator size="large" color="#dc2626" />
                <Text className="text-gray-600 dark:text-gray-400 mt-4">{t('Carregando...')}</Text>
            </SafeAreaView>
        );
    }

    return(
        <SafeAreaView className='flex-1 bg-tork-bg-light dark:bg-tork-bg-dark '>
            <Header titulo={t("Editar Setup")} botaoEsquerda='back'/>
            <View className="flex flex-1 bg-[#FAFAFA] dark:bg-tork-bg-dark flex-col items-center justify-start ">
                <View className='flex flex-col justify-start bg-white dark:bg-tork-dark-gray m-7 px-[25px] py-[32px] rounded-2xl w-[90%]'>
                    <View className='w-[60%] mb-10 mx-auto'>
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
                
                {/* Botão de deletar */}
                <TouchableOpacity 
                    onPress={handleDeletarSetup}
                    disabled={isDeleting}
                    className="flex-row items-center justify-center"
                >
                    <Trash2 size={20} color="#dc2626" />
                    <Text className="text-red-600 ml-2 text-base font-saira">
                        {isDeleting ? t('Deletando...') : t('Deletar setup')}
                    </Text>
                </TouchableOpacity>
            </View>
            <View className='px-5 py-6 bg-[#FAFAFA] dark:bg-tork-bg-dark'>
                <View className='h-[50px]'>
                    <BotaoPadrao 
                        onPress={handleEditarSetup}
                        disabled={isUpdating}
                        varianteBackgroundDark='dark-gray'
                        varianteBackgroundLight='black'
                        varianteFonte='saira-medium'
                        varianteTextColor='white'
                    >
                        {isUpdating ? <ActivityIndicator color="#FFF" /> : t('Confirmar edição')}
                    </BotaoPadrao>
                </View>
            </View>

            <PopUp
                isVisible={isPopupVisible}
                toggleModal={() => setIsPopupVisible(false)}
                textoPrincipal={t('Tem certeza que deseja deletar este setup?')}
                botaoTexto={t('Cancelar')}
                botaoDoisTexto={t('Deletar')}
                onPress={() => setIsPopupVisible(false)}
                onPressDois={confirmarDelecao}
                botaoVariante="black"
                botaoDoisVariante="red"
            />

            <PopUp
                isVisible={isSuccessPopupVisible}
                // Garante que voltar/clicar fora também redirecione para home
                toggleModal={handleSuccessPopupClose} 
                textoPrincipal={t('Setup deletado com sucesso!')}
                botaoTexto="OK"
                onPress={handleSuccessPopupClose}
                botaoVariante="red"
            />

            <PopUp
                isVisible={isUpdateSuccessPopupVisible}
                toggleModal={handleUpdateSuccessPopupClose}
                textoPrincipal={t('Setup atualizado com sucesso!')}
                botaoTexto="OK"
                onPress={handleUpdateSuccessPopupClose}
                botaoVariante="red"
            />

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