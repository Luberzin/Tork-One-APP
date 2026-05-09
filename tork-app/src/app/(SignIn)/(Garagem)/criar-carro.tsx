import { useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from "@/src/context/authContext";
import { useCarros } from "@/src/hooks/useCarros";
import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "@/src/components/Header";
import InputFoto from "@/src/components/MinhaGaragem/InputFoto";
import InputUnderline from "@/src/components/InputUnderline";
import BotaoPadrao from "@/src/components/BotaoPadrao";
import FrameUploadImagens from "@/src/components/MinhaGaragem/FrameUploadImagens";
import Modelos from "@/src/components/MinhaGaragem/Modelos";
import { ModeloFotoCarroId, getModeloById } from "@/src/constants/modelosFotoCarro";
import { Bluetooth } from "lucide-react-native";
import PopUp from "@/src/components/Popups/popup";
import { useCarroSelecionado } from "@/src/context/carroSelecionadoContext";

export default function CriarCarro() {
    const { toggleTheme, theme } = useAppTheme();
    const { toggleLanguage, currentLanguage } = useIdioma();
    const { t, i18n } = useTranslation();
    const { user } = useAuth();
    const { carroSelecionado } = useCarroSelecionado();
    const { createCarroAsync, isCreating } = useCarros();
    const router = useRouter();

    //atributos do carro
    const [isFoto, setIsFoto] = useState<string | null>(null);
    const [modeloSelecionado, setModeloSelecionado] = useState<ModeloFotoCarroId | null>(null);
    const [nome, setNome] = useState("");

    // Estado para controlar a exibição do frame de upload
    const [showFrameUpload, setShowFrameUpload] = useState(false);
    const [showModelos, setShowModelos] = useState(false);

    //Estados para PopUp
    const [popupVisible, setPopupVisible] = useState(false);
    const [popupTexto, setPopupTexto] = useState("");
    const [popupCallback, setPopupCallback] = useState<(() => void) | null>(null);

    const showPopup = (texto: string, callback?: () => void) => {
        setPopupTexto(texto);
        setPopupCallback(() => callback || null);
        setPopupVisible(true);
    };
    const handleClosePopup = () => {
        setPopupVisible(false);
        if (popupCallback) {
            popupCallback();
        }
    };

    const handlePressCameraIcon = () => {
        setShowFrameUpload(true);
    };

    const pickImage = async () => {
        try {
            // Solicita permissão para acessar a galeria
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            
            if (status !== 'granted') {
                showPopup(t('Precisamos de permissão para acessar a galeria'));
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 1,
            });

            if (!result.canceled) {
                setIsFoto(result.assets[0].uri);
                setModeloSelecionado(null); // Limpa o modelo se selecionar foto custom
                setShowFrameUpload(false);
            }
        } catch (error) {
            showPopup(t('Erro ao acessar a galeria'));
        }
    };

    const takePicture = async () => {
        try {
            // Solicita permissão para acessar a câmera
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            
            if (status !== 'granted') {
                showPopup(t('Precisamos de permissão para usar a câmera'));
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 1,
            });

            if (!result.canceled) {
                setIsFoto(result.assets[0].uri);
                setModeloSelecionado(null); // Limpa o modelo se tirar foto custom
                setShowFrameUpload(false);
            }
        } catch (error) {
            showPopup(t('Erro ao acessar a câmera'));
        }
    };

    const handleFazerUpload = () => {
        setShowFrameUpload(false);
        // Mostra opções de câmera ou galeria
        Alert.alert(
            t('Fazer upload de foto'),
            t('Escolha uma opção'),
            [
                {
                    text: t('CÂMERA'),
                    onPress: takePicture,
                },
                {
                    text: t('GALERIA'),
                    onPress: pickImage,
                },
                {
                    text: t('CANCELAR'),
                    style: 'cancel',
                },
            ]
        );
    };

    const handleEscolherModelos = () => {
        setShowFrameUpload(false);
        setShowModelos(true);
    };

    const handleSelectModelo = (modeloId: ModeloFotoCarroId) => {
        setModeloSelecionado(modeloId);
        setIsFoto(null); // Limpa a foto custom se selecionar modelo
    };

    const handleRemoverFoto = () => {
        setIsFoto(null);
        setModeloSelecionado(null);
        setShowFrameUpload(false);
    };

    const handleCriarCarro = async () => {
        if (!nome.trim()) {
            showPopup(t('Por favor, insira um nome para o veículo'));
            return;
        }

        if (!user?.id) {
            showPopup(t('Usuário não identificado'));
            return;
        }

        try {
            // Prepara o arquivo de foto se houver
            let arquivoFoto: any = undefined;
            let modelo_id: ModeloFotoCarroId | undefined = undefined;

            if (isFoto) {
                arquivoFoto = {
                    uri: isFoto,
                    type: 'image/jpeg',
                    name: `carro_${Date.now()}.jpg`,
                } as any;
            } else if (modeloSelecionado) {
                modelo_id = modeloSelecionado;
            }

            const response = await createCarroAsync({
                NM_carro: nome,
                id_usuario: parseInt(user.id),
                arquivoFoto,
                modelo_id,
            });

            showPopup(t('Veículo adicionado com sucesso!'), () => {
                router.back();
            });
        } catch (error:any) {
            showPopup(error?.response?.data?.message || error?.message || t('Erro ao criar setup'));
        }
    };

    const handleSalvarDispositivoBluetooth = async () => {
        if (!nome.trim()) {
            showPopup(t('Por favor, insira um nome para o veículo antes de salvar um dispositivo.'));
            return;
        }

        if (!user?.id) {
            showPopup(t('Usuário não identificado'));
            return;
        }

        try {
            // Prepara o arquivo de foto se houver
            let arquivoFoto: any = undefined;
            let modelo_id: ModeloFotoCarroId | undefined = undefined;

            if (isFoto) {
                arquivoFoto = {
                    uri: isFoto,
                    type: 'image/jpeg',
                    name: `carro_${Date.now()}.jpg`,
                } as any;
            } else if (modeloSelecionado) {
                modelo_id = modeloSelecionado;
            }

            const response = await createCarroAsync({
                NM_carro: nome,
                id_usuario: parseInt(user.id),
                arquivoFoto,
                modelo_id,
            });

            // Redirect to saveBluetooth with router.replace so they don't come back to creating it twice
            router.replace({
                pathname: './saveBluetooth',
                params: { id_carro: String(response.id) },
            });
        } catch (error:any) {
            showPopup(error?.response?.data?.message || error?.message || t('Erro ao criar veículo'));
        }
    };

    return(
        <SafeAreaView className='flex-1 bg-[#FAFAFA] dark:bg-tork-bg-dark'>
            <Header titulo={t('Adicionar Veículo')} botaoEsquerda="back" />
            <View className='flex flex-1 flex-col justify-between items-center px-6 py-8'>
                <View className='gap-2 w-full'>

                    {/* Card Branco */}
                    <View className="flex flex-col items-center bg-white dark:bg-tork-dark-gray px-6 py-8 rounded-2xl w-full">
                        {/* Input de Foto */}
                        <View className='w-[40%] mb-6'>
                            <InputFoto 
                                imageUri={isFoto}
                                imageSource={modeloSelecionado ? getModeloById(modeloSelecionado)?.imagemLocal : undefined}
                                onPressCameraIcon={handlePressCameraIcon}
                            />
                        </View>

                        {/* Input Nome */}
                        <View className='w-[60%] mb-6'>
                            <InputUnderline
                                placeholder={t('Nome')}
                                value={nome}
                                onChangeText={setNome}
                            />
                        </View>

                        {/* Seção de Dispositivos */}
                        <View className='w-full items-start'>
                            <Text className='text-black dark:text-white font-saira-regular text-base mb-4'>
                                {t('Dispositivos do veículo:')}
                            </Text>
                            <Text className="text-gray-500 font-saira-medium mb-2">
                                {t('Nenhum dispositivo salvo.')}
                            </Text>
                        </View>
                    </View>
                    <TouchableOpacity 
                        className='flex flex-row justify-center items-center mt-2' 
                        onPress={handleSalvarDispositivoBluetooth}
                    >
                        <Bluetooth size={18} color={'#FF0000'}/>
                        <Text className='text-tork-red font-saira-medium text-xl ml-1 pt-1'>
                            {t('Salvar Dispositivo Bluetooth')}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Botão Adicionar */}
                <View className='w-full h-[10%]'>
                    <BotaoPadrao
                        onPress={handleCriarCarro}
                        varianteBackgroundLight="black"
                        varianteBackgroundDark="dark-gray"
                        varianteFonte="roboto"
                        varianteTextColor="white"
                        varianteTextColorBlack="white"
                        disabled={isCreating}
                        isLoading={isCreating}
                    >
                        {t('Adicionar')}
                    </BotaoPadrao>
                </View>
            </View>

            {/* Bottom Sheet de Seleção de Imagem */}
            <FrameUploadImagens
                visible={showFrameUpload}
                onClose={() => setShowFrameUpload(false)}
                onFazerUpload={handleFazerUpload}
                onEscolherModelos={handleEscolherModelos}
                onRemoverFoto={handleRemoverFoto}
                hasFoto={!!isFoto || !!modeloSelecionado}
            />

            {/* Bottom Sheet de Modelos */}
            <Modelos
                visible={showModelos}
                onClose={() => setShowModelos(false)}
                onSelectModelo={handleSelectModelo}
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