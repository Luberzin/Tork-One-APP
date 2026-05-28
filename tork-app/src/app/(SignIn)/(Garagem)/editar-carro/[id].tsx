import { useEffect, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from "@/src/context/authContext";
import { useCarros } from "@/src/hooks/useCarros";
import { useIdioma } from "@/src/hooks/useIdioma";
import { useColorScheme } from "nativewind";
import { useTranslation } from "react-i18next";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "@/src/components/Header";
import InputFoto from "@/src/components/MinhaGaragem/InputFoto";
import InputUnderline from "@/src/components/InputUnderline";
import BotaoPadrao from "@/src/components/BotaoPadrao";
import FrameUploadImagens from "@/src/components/MinhaGaragem/FrameUploadImagens";
import Modelos from "@/src/components/MinhaGaragem/Modelos";
import { ModeloFotoCarroId, getModeloById } from "@/src/constants/modelosFotoCarro";
import { Bluetooth, Trash2 } from "lucide-react-native";
import PopUp from "@/src/components/Popups/popup";
import api from "@/services/axios";

export default function EditarCarro() {
    const { colorScheme } = useColorScheme();
    const theme = colorScheme ?? "light";
    const { currentLanguage } = useIdioma();
    const { t } = useTranslation();
    const { user } = useAuth();
    const { updateCarroAsync, isUpdating, deleteCarroAsync, isDeleting, getCarroById, carros, isLoading } = useCarros();
    const router = useRouter();

    // Pegar o ID do carro dos parâmetros da rota
    const params = useLocalSearchParams();
    const carroId = params.id ? Number(params.id) : null;

    //atributos do carro
    const [Foto, setFoto] = useState<string | null>(null);
    const [modeloSelecionado, setModeloSelecionado] = useState<ModeloFotoCarroId | null>(null);
    const [nome, setNome] = useState("");
    const [dispositivosSalvos, setDispositivosSalvos] = useState<any[]>([]);

    // Estado para controlar a exibição do frame de upload
    const [showFrameUpload, setShowFrameUpload] = useState(false);
    const [showModelos, setShowModelos] = useState(false);

    //Estados para PopUp
    const [popupDelecao, setPopupDelecao] = useState(false); //popup de confirmação de deleção
    const [popupVisible, setPopupVisible] = useState(false);
    const [popupTexto, setPopupTexto] = useState("");
    const [popupCallback, setPopupCallback] = useState<(() => void) | null>(null);

    //Estados fundamentais
    const [loading, setLoading] = useState(true);
    const [isDeleted, setIsDeleted] = useState(false); // Controla se o item foi deletado intencionalmente
    const [fotoRemovida, setFotoRemovida] = useState(false); // Controla se a foto foi removida intencionalmente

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

    // Carregar os dados do carro quando a tela entrar em foco
    useFocusEffect(
        useCallback(() => {
            // Se o usuário acabou de deletar, interrompe a verificação para não expulsá-lo da tela
            if (isDeleted) return;

            if (carroId && carros) {
                const carro = getCarroById(carroId);
                if (carro) {
                    setNome(carro.NM_carro);
                    
                    // Se tem foto custom
                    if (carro.fotoCustomizada) {
                        setFoto(carro.fotoCustomizada.url);
                        setModeloSelecionado(null);
                    } 
                    // Se tem modelo predefinido
                    else if (carro.fotoModelo) {
                        setModeloSelecionado(carro.fotoModelo.modelo_id as ModeloFotoCarroId);
                        setFoto(null);
                    }

                    // Buscar dispositivos salvos novamente sempre que entrar na tela
                    api.get(`/carro/${carroId}/dispositivos-salvos`)
                        .then(response => {
                            setDispositivosSalvos(response.data.dispositivos || []);
                        })
                        .catch(error => {
                            console.error('Erro ao buscar dispositivos salvos:', error);
                        });
                    
                    setLoading(false);
                } else {
                    // Só executa o back automático se NÃO for um processo de deleção
                    showPopup(t('Veículo não encontrado'), () => {
                        router.back();
                    });
                }
            }
        }, [carroId, carros, isDeleted])
    );

    const handlePressCameraIcon = () => {
        setShowFrameUpload(true);
    }; 
                   



    const pickImage = async () => {
        try {
            // Solicita permissão para acessar a galeria
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            
            if (status !== 'granted') {
                showPopup(t('Precisamos de permissão para acessar suas fotos'));
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 1,
            });

            if (!result.canceled) {
                setFoto(result.assets[0].uri);
                setModeloSelecionado(null); // Limpa o modelo se selecionar foto custom
                setFotoRemovida(false); // Reseta o estado de foto removida
                setShowFrameUpload(false);
            }
        } catch (error) {
            console.error('Erro ao selecionar imagem:', error);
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
                setFoto(result.assets[0].uri);
                setModeloSelecionado(null); // Limpa o modelo se tirar foto custom
                setFotoRemovida(false); // Reseta o estado de foto removida
                setShowFrameUpload(false);
            }
        } catch (error) {
            console.error('Erro ao tirar foto:', error);
            showPopup(t('Erro ao acessar a câmera'));
        }
    };

    const handleFazerUpload = () => {
        setShowFrameUpload(false);
        // Mostra opções de câmera ou galeria
        Alert.alert(
            t('Fazer upload de foto'),
            t('Escolha uma opção:'),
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
        setFoto(null); // Limpa a foto custom se selecionar modelo
        setFotoRemovida(false); // Reseta o estado de foto removida
    };

    const handleRemoverFotoLocal = () => {
        setFoto(null);
        setModeloSelecionado(null);
        setFotoRemovida(true); // Marca que a foto foi removida intencionalmente
        setShowFrameUpload(false);
    };

    const handlePopupDelecao = () => {
        setPopupDelecao(!popupDelecao);
    };

    const handleDeletarCarro = async () => {
        setPopupDelecao(false);
        setLoading(true);
        if(!carroId) {
            showPopup(t('Veículo não encontrado'));
            setLoading(false);
            return;
        }
        try{
            setIsDeleted(true); // Marca como deletado para evitar efeitos colaterais
            await deleteCarroAsync(carroId);
            showPopup(t('Veículo deletado com sucesso!'), () => {
                router.back();
            });
        } catch (error: any) {
            setIsDeleted(false);
            showPopup(error?.response?.data?.message || error?.message || t('Erro ao deletar veículo'));
        } finally {
            setLoading(false);
        }
    };

    const handleSalvarDispositivoBluetooth = () => {
        if (!carroId) {
            showPopup(t('Nenhum carro selecionado'));
            return;
        }

        router.push({
            pathname: '../saveBluetooth',
            params: { id_carro: String(carroId) },
        });
    };

    const handleDeleteDispositivoSalvo = async (device: any, index: number) => {
        if (!carroId) return;
        try {
            await api.patch(`/carro/${carroId}/desvincular-bluetooth`, {
                tipoDispositivo: device.tipo
            });
            setDispositivosSalvos((prev) => prev.filter((_, i) => i !== index));
            // Opcional: mostrar um alerta de sucesso silêncioso ou via showPopup
        } catch (error: any) {
            showPopup(error?.response?.data?.message || t('Erro ao remover o dispositivo.'));
        }
    };

    const handleEditarCarro = async () => {
        setLoading(true);
        if (!carroId) {
            showPopup(t('Veículo não encontrado'));
            setLoading(false);
            return;
        }

        if(!nome.trim()) {
            showPopup(t('Por favor, insira um nome para o veículo'));
            setLoading(false);
            return;
        }

        try{
            // Prepara os dados para atualização
            let arquivoFoto: any = undefined;
            let modelo_id: ModeloFotoCarroId | undefined = undefined;
            let apagarFoto: boolean | undefined = undefined;

            // Se a foto foi removida intencionalmente (sem selecionar modelo)
            if (fotoRemovida) {
                apagarFoto = true;
            }
            // Se selecionou uma nova foto custom (URI local, não URL do servidor)
            else if (Foto && !Foto.startsWith('http')) {
                arquivoFoto = {
                    uri: Foto,
                    type: 'image/jpeg',
                    name: `carro_${Date.now()}.jpg`,
                } as any;
            } 
            // Se selecionou um modelo (backend trata a remoção de foto custom automaticamente)
            else if (modeloSelecionado) {
                modelo_id = modeloSelecionado;
            }
            
            await updateCarroAsync({
                id: carroId,
                data: {
                    NM_carro: nome,
                    ...(arquivoFoto && { arquivoFoto }),
                    ...(modelo_id && { modelo_id }),
                    ...(apagarFoto !== undefined && { apagarFoto }),
                }
            });

            showPopup(t('Alterações salvas com sucesso!'), () => {
                router.back();
            });
        } catch (error: any) {
            showPopup(error?.response?.data?.message || error?.message || t('Erro ao atualizar veículo'));
        } finally {
            setLoading(false);
        }
        };

    return(
        <SafeAreaView className='flex-1 bg-[#FAFAFA] dark:bg-tork-bg-dark'>
            <Header titulo={t('Editar veículo')} botaoEsquerda="back" />
            <View className='flex flex-1 flex-col justify-between items-center px-6 py-8'>

                <View className='gap-2 w-full items-center'>

                    {/* Card Branco */}
                    <View className="flex flex-col items-center bg-white dark:bg-tork-dark-gray px-6 py-8 rounded-2xl w-full">
                        {/* Input de Foto */}
                        <View className='w-[40%] mb-6'>
                            <InputFoto 
                                imageUri={Foto}
                                imageSource={modeloSelecionado ? getModeloById(modeloSelecionado)?.imagemLocal : undefined}
                                onPressCameraIcon={handlePressCameraIcon}
                            />
                        </View>

                        {/* Input Nome */}
                        <View className='flex w-[60%] items-center mb-6'>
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
                            {dispositivosSalvos.length > 0 ? (
                                dispositivosSalvos.map((device, index) => (
                                    <View key={index} className="flex-row items-center justify-between w-full mb-2 pr-4">
                                        <View className="flex-row items-center">
                                            <Bluetooth size={16} color={theme === 'dark' ? '#ffffff' : '#000000'} />
                                            <Text className="text-black dark:text-white font-saira-medium ml-2">
                                                {device.nome || device.id} ({device.tipo})
                                            </Text>
                                        </View>
                                        <TouchableOpacity 
                                            onPress={() => handleDeleteDispositivoSalvo(device, index)}
                                            className="p-1"
                                        >
                                            <Trash2 size={16} color={'#FF0000'} />
                                        </TouchableOpacity>
                                    </View>
                                ))
                            ) : (
                                <Text className="text-gray-500 font-saira-medium mb-2">
                                    {t('Nenhum dispositivo salvo.')}
                                </Text>
                            )}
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
                    <TouchableOpacity 
                        className='flex flex-row justify-center items-center mt-2 w-[40%] ' 
                        onPress={handlePopupDelecao}
                        disabled={isDeleting || loading}
                        >
                        <Trash2 size={18} color={'#FF0000'}/>
                        <Text className='text-tork-red font-saira-medium text-xl ml-1 pt-1'>
                            {isDeleting ? t('Deletando...') : t('Deletar veículo')}
                        </Text>
                    </TouchableOpacity>
                    <Text className='text-center text-gray-500 text-xs mt-1'>
                        {t('Ao deletar um veículo, todos os dados relacionados a ele serão perdidos.')}
                    </Text>
                </View>

                {/* Botão Salvar */}
                <View className='w-full h-[10%]'>
                    <BotaoPadrao
                        onPress={handleEditarCarro}
                        varianteBackgroundLight="black"
                        varianteBackgroundDark="dark-gray"
                        varianteFonte="roboto"
                        varianteTextColor="white"
                        varianteTextColorBlack="white"
                        disabled={isUpdating}
                        isLoading={isUpdating}
                    >
                        {t('Salvar')}
                    </BotaoPadrao>
                </View>
            </View>

            {/* Bottom Sheet de Seleção de Imagem */}
            <FrameUploadImagens
                visible={showFrameUpload}
                onClose={() => setShowFrameUpload(false)}
                onFazerUpload={handleFazerUpload}
                onEscolherModelos={handleEscolherModelos}
                onRemoverFoto={handleRemoverFotoLocal}
                hasFoto={!!Foto || !!modeloSelecionado}
            />

            {/* Bottom Sheet de Modelos */}
            <Modelos
                visible={showModelos}
                onClose={() => setShowModelos(false)}
                onSelectModelo={handleSelectModelo}
            />
            {/*PopUp Geral*/}
            <PopUp
                isVisible={popupVisible}
                toggleModal={handleClosePopup}
                textoPrincipal={popupTexto}
                botaoTexto="OK"
                onPress={handleClosePopup}
            />
            {/* PopUp de Deleção */}
            <PopUp
                isVisible={popupDelecao}
                toggleModal={handlePopupDelecao}
                textoPrincipal={t('Tem certeza que deseja deletar este veículo?')}
                botaoTexto={t('Não')}
                botaoDoisTexto={t('Sim, desejo')}
                onPress={handlePopupDelecao}
                onPressDois={handleDeletarCarro}
                botaoVariante="black"
                botaoDoisVariante="red"
            />
        </SafeAreaView>
    )
}