import LoadingSpinner from "@/src/components/LoadingSpinner";
import TorkLogo from "@/src/components/TorkLogo";
import InputFoto from "@/src/components/MinhaGaragem/InputFoto";
import { useAuth } from "@/src/context/authContext";
import { useCarros } from "@/src/hooks/useCarros";
import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView, View, Text, TouchableOpacity } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { getModeloById } from "@/src/constants/modelosFotoCarro";
import { LogOut } from "lucide-react-native";
import PopUp from "@/src/components/Popups/popup";
import { useState, useEffect, useRef } from "react";
import { useCarroSelecionado } from "@/src/context/carroSelecionadoContext";

export default function Garagem() {
    const insets = useSafeAreaInsets();
    const { theme } = useAppTheme();
    const { currentLanguage } = useIdioma();
    const { t } = useTranslation();
    const router = useRouter();
    const { signOut } = useAuth();
    const { selecionarCarro, limparCarro } = useCarroSelecionado();
    const navegandoRef = useRef(false);

    //estado para controle do popup geral e popup logout
    const [popupVisible, setPopupVisible] = useState(false);
    const [popupLogoutVisible, setPopupLogoutVisible] = useState(false);
    const [popupTexto, setPopupTexto] = useState('');

    const handleClosePopup = () => {
        setPopupVisible(false);
        setPopupLogoutVisible(false);
        setPopupTexto('');
    };
    
    //buscar carros do usuário logado
    const { carros, isLoading, isError, error } = useCarros();

    // useEffect para monitorar erros ao buscar carros
    useEffect(() => {
        if (isError && error) {
            const mensagemErro = error instanceof Error 
                ? error.message 
                : t("Erro ao carregar seus veículos. Tente novamente.");
            setPopupTexto(mensagemErro);
            setPopupVisible(true);
        }
    }, [isError, error, t]);

    const handleCarroPress = async (carro: any) => {
        // Evitar toque duplo que empilha múltiplas telas
        if (navegandoRef.current) return;
        navegandoRef.current = true;

        const fotoUri = carro.fotoCustomizada?.url || null;
        const fotoModeloId = carro.fotoModelo?.modelo_id || null;

        console.log('🚗 Garagem: selecionando carro', {
            id: carro.id,
            nome: carro.NM_carro,
            fotoUri,
            fotoModeloId,
        });

        // Salvar no context e AsyncStorage (aguardar para garantir persistência)
        // Incluir dispositivos BLE vinculados para reconexão automática na Home
        await selecionarCarro({
            id: carro.id,
            nome: carro.NM_carro,
            ...(fotoUri && { fotoUrl: fotoUri }),
            ...(fotoModeloId && { fotoModeloId }),
            ...(carro.dispositivos?.length > 0 && { dispositivos: carro.dispositivos }),
        });

        router.replace('/(SignIn)/home');
    }

    const handleLogout = async () => {
        await limparCarro();
        await signOut();
        // Usar replace para o index primeiro, que vai redirecionar para login
        router.replace('/');
    };

    return(
        <SafeAreaView className='flex-1 bg-tork-bg-light dark:bg-tork-bg-dark'>
            {/* Botão de Logout no canto superior direito */}
            <View
                pointerEvents="box-none"
                className='absolute right-6 z-50'
                style={{ top: insets.top + 8 }}
            >
                <TouchableOpacity
                    onPress={() => setPopupLogoutVisible(true)}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    activeOpacity={0.7}
                    className='p-2'
                >
                    <LogOut size={28} color={'#FF0000'} />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 64, paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Logo */}
                <TorkLogo showChevron={false} />

                {/* Título */}
                <Text className='text-black dark:text-white text-2xl font-saira-bold text-center mb-12'>
                    {t("Qual carro você vai dirigir hoje?")}
                </Text>

                {/* Loading ou erro */}
                {isLoading ? (
                    <View className='items-center justify-center py-20'>
                        <LoadingSpinner size="large" color="#FF0000" />
                    </View>
                ) : (
                    <>
                        {/* Grid de carros */}
                        <View className='flex-row flex-wrap justify-center gap-8 mb-8'>
                            {carros && carros.length > 0 ? (
                                carros.map((carro: any) => {
                                    const fotoUri = carro.fotoCustomizada?.url || null;
                                    const fotoModelo = carro.fotoModelo ? getModeloById(carro.fotoModelo.modelo_id) : null;
                                    const imageSource = fotoModelo?.imagemLocal;

                                    return (
                                        <TouchableOpacity 
                                            key={carro.id}
                                            onPress={() => handleCarroPress(carro)}
                                            className='items-center'
                                            style={{ width: 140 }}
                                        >
                                            <View style={{ width: 120, height: 120 }}>
                                                <InputFoto
                                                    imageUri={fotoUri}
                                                    imageSource={imageSource}
                                                    onPressCameraIcon={() => {}}
                                                    showCamera={false}
                                                />
                                            </View>
                                            <Text className='text-tork-bg-dark dark:text-white text-lg font-saira-medium mt-3 text-center'>
                                                {carro.NM_carro}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })
                            ) : (
                                <View className='items-center justify-center py-10'>
                                    <Text className='text-gray-500 dark:text-gray-400 text-center'>
                                        {t("Nenhum carro encontrado")}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </>
                )}
            </ScrollView>

            {/* Botão adicionar novo veículo - fixo na parte inferior */}
            <View className='items-center py-6 '>
                <TouchableOpacity 
                    onPress={() => router.push('/(SignIn)/(Garagem)/criar-carro')}
                >
                    <Text className='text-tork-red text-lg font-saira-medium'>
                        {t("Adicionar novo veículo")}
                    </Text>
                </TouchableOpacity>
            </View>
            {/*PopUp Geral*/}
            <PopUp
                isVisible={popupVisible}
                toggleModal={handleClosePopup}
                textoPrincipal={popupTexto}
                botaoTexto="OK"
                onPress={handleClosePopup}
            />
            {/*PopUp Logout*/}
            <PopUp
                isVisible={popupLogoutVisible}
                toggleModal={handleClosePopup}
                textoPrincipal={t("Tem certeza que deseja sair?")}
                botaoTexto={t("Não")}
                onPress={handleClosePopup}
                botaoDoisTexto={t("Sim, desejo")}
                onPressDois={handleLogout}
            />
        </SafeAreaView>
    )
}