import React, { useEffect, useState } from 'react';
import Header from "@/src/components/Header";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, Image, ActivityIndicator, ScrollView, Pressable, TouchableOpacity } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/src/context/authContext";
import { useFavoritos } from "@/src/context/favoritosContext";
import { useConfiguracoes } from "@/src/context/configuracoesContext";
import api from "@/services/axios";
import { Bluetooth, Zap, Flame, Settings, Trophy, Leaf, KeyRound, LockKeyholeOpen, Power  } from 'lucide-react-native';
import BottomBar from '@/src/components/BottomBarHome';
import SideBar from '@/src/components/SideBar';
import ModosBar, { ModoConfig } from '@/src/components/ModosBar';
import { useTranslation } from 'react-i18next';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import PopUp from '@/src/components/Popups/popup';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import PopUpBlock from '@/src/components/Popups/popupBlock';

interface Carro {
    id: number;
    NM_carro: string;
    foto?: {
        url: string;
    };
}

export default function Home() {
    const { user } = useAuth();
    const { theme = "light" } = useAppTheme();
    const { favoritos } = useFavoritos();
    const { autoStop } = useConfiguracoes();
    const [ carros, setCarros ] = useState<Carro[]>([]);
    const [ loading, setLoading ] = useState(true);
    const [ setupSelecionado, setSetupSelecionado ] = useState<number | null>(null);
    const [ isSidebarVisible, setSidebarVisible ] = React.useState(false);
    const [ dispositivoSelecionado, setDispositivoSelecionado ] = useState<"pedalchip" | "piggyback" | null>("pedalchip");
    const [ showBlockPopup, setShowBlockPopup ] = useState(false);

    // Estados para botão selecionado de cada dispositivo
    const [ pedalchipSelecionado, setPedalchipSelecionado ] = useState<string | null>(null);
    const [ piggybackSelecionado, setPiggybackSelecionado ] = useState<string | null>(null);

    // Estado para modo selecionado
    const [ modoSelecionado, setModoSelecionado ] = useState<string | null>("eco");

    const { t } = useTranslation();

    // Configuração dos modos disponíveis
    const modos: ModoConfig[] = [
        { id: "eco", titulo: "Eco", icon: Leaf, iconColor: "#00FF00" }, // Verde
        { id: "Valet", titulo: "Valet", icon: KeyRound, iconColor: "#0000FF" }, // Azul
        { id: "Block", titulo: "Block", icon: LockKeyholeOpen, iconColor: "#FF0000" }, // Vermelho
    ];

    // Adicionar modo AutoStop se estiver ativo e dispositivo for pedalchip
    if (autoStop && dispositivoSelecionado === "pedalchip") {
        modos.push({ id: "AutoStop", titulo: "AutoStop", icon: Power, iconColor: "#FF0000" });
    }

    const handleModoPress = (modoId: string) => {
        // Se o modo já está selecionado, desselecionar
        if (modoSelecionado === modoId) {
            setModoSelecionado(null);
            return;
        }
        
        // Se for o modo Block, mostrar popup de confirmação
        if (modoId === "Block") {
            setShowBlockPopup(true);
        } else {
            setModoSelecionado(modoId);
        }
    };

    const confirmarBlock = () => {
        setModoSelecionado("Block");
        setShowBlockPopup(false);
    };

    useEffect(() => {
        buscarCarros();
    }, [user]);

    const buscarCarros = async () => {
        try {
            setLoading(true);
            const response = await api.get('/carro');
            // Filtrar apenas os carros do usuário logado
            const carrosDoUsuario = response.data.filter(
                (carro: any) => carro.id_usuario === user?.id
            );
            setCarros(carrosDoUsuario);
        } catch (error) {
            console.error('Erro ao buscar carros:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView key={theme} className="flex-1 bg-white dark:bg-tork-bg-dark">
            <Header titulo="Painel de controle" botaoEsquerda="menu" showInfoButton onMenuPress={() => setSidebarVisible(true)}/>
            <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 100 }}>
                <View className="mt-6">
                    {loading ? (
                        <View className="items-center justify-center py-10">
                            <ActivityIndicator size="large" color="#e70606" />
                        </View>
                    ) : carros.length === 0 ? (
                        <View className="items-center justify-center py-10">
                            <Text className="text-gray-500 dark:text-gray-400">
                                Carro nao encontrado
                            </Text>
                        </View>
                    ) : (
                        carros.map((carro) => (
                            <View
                                key={carro.id}
                                className="bg-white dark:bg-tork-bg-dark p-4 mb-4"
                            >
                                {/* Foto do carro em círculo */}
                                <View className="flex-row w-full items-center">
                                    <View className="w-20 h-20 rounded-full overflow-hidden border border-red-600 bg-gray-200 dark:bg-gray-700 items-center justify-center mr-4">
                                        {carro.foto?.url ? (
                                            <Image
                                                source={{ uri: carro.foto.url }}
                                                style={{ width: 80, height: 80 }}
                                                resizeMode="cover"
                                            />
                                        ) : (
                                            <Ionicons name="car" size={32} color="#666" />
                                        )}
                                    </View>

                                    {/* Nome e descrição do carro */}
                                    <View className="flex-1 mt-3">
                                        <Text className="text-lg font-bold dark:text-white">
                                            {dispositivoSelecionado 
                                                ? dispositivoSelecionado === "pedalchip" 
                                                    ? "Pedalchip" 
                                                    : "Piggyback"
                                                : carro.NM_carro
                                            }
                                        </Text>
                                        <Text className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            {dispositivoSelecionado 
                                                ? carro.NM_carro
                                                : "Carro cadastrado"
                                            }
                                        </Text>
                                    </View>
                                    <TouchableOpacity>
                                        <Bluetooth
                                            color="#FF0000"
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    )}
                </View>

                {/* Barra de setups favoritados */}
                <View className="items-center mt-4 mb-7">
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                    >
                        <View className="flex-row bg-gray-100 dark:bg-tork-dark-gray rounded-full p-2">
                            {favoritos.length === 0 ? (
                                <View className="px-6 py-3">
                                    <Text className="text-gray-400 text-base">
                                        Nenhum setup favoritado
                                    </Text>
                                </View>
                            ) : (
                                favoritos.map((setup) => (
                                    <TouchableOpacity
                                        key={setup.id}
                                        onPress={() => setSetupSelecionado(
                                            setupSelecionado === setup.id ? null : setup.id
                                        )}
                                        className={`px-6 py-3 rounded-full ${
                                            setupSelecionado === setup.id
                                                ? 'bg-white dark:bg-tork-bg-dark shadow-sm'
                                                : ''
                                        }`}
                                    >
                                        <Text
                                            className={`text-base font-saira-semibold ${
                                                setupSelecionado === setup.id
                                                    ? 'text-tork-red'
                                                    : 'text-gray-600 dark:text-gray-300'
                                            }`}
                                        >
                                            {setup.titulo}
                                        </Text>
                                    </TouchableOpacity>
                                ))
                            )}
                        </View>
                    </ScrollView>
                </View>

                {/* Painel dos botões */}
                <View className="items-center mt-4 mb-4">
                    <View className="w-[95%] max-w-[400px]">
                        {/* Botao Off */}
                        <View className="w-full h-14 mb-5">
                            {(() => {
                                const isOffSelected = dispositivoSelecionado === "pedalchip" 
                                    ? pedalchipSelecionado === null 
                                    : piggybackSelecionado === null;
                                return (
                                    <BotaoPadrao 
                                        onPress={() => {
                                            if (dispositivoSelecionado === "pedalchip") {
                                                setPedalchipSelecionado(null);
                                            } else if (dispositivoSelecionado === "piggyback") {
                                                setPiggybackSelecionado(null);
                                            }
                                        }}
                                        varianteBackgroundLight={isOffSelected ? "red" : "black"} 
                                        varianteBackgroundDark={isOffSelected ? "red" : "dark-gray"}
                                    >
                                        OFF
                                    </BotaoPadrao>
                                );
                            })()}
                        </View>

                        {/* Grid de botões MAP - usando flexbox */}
                        <View className="flex-row flex-wrap justify-between gap-2">
                            {["MAP1", "MAP2", "MAP3", "MAP4", "MAP5", "MAP6"].map((map) => {
                                const isSelected = dispositivoSelecionado === "pedalchip" 
                                    ? pedalchipSelecionado === map 
                                    : piggybackSelecionado === map;
                                
                                return (
                                    <View key={map} className="w-[48%] h-14 mb-3">
                                        <BotaoPadrao 
                                            onPress={() => {
                                                if (dispositivoSelecionado === "pedalchip") {
                                                    setPedalchipSelecionado(map);
                                                } else if (dispositivoSelecionado === "piggyback") {
                                                    setPiggybackSelecionado(map);
                                                }
                                            }}
                                            varianteBackgroundLight={isSelected ? "red" : "black"} 
                                            varianteBackgroundDark={isSelected ? "red" : "dark-gray"}
                                        >
                                            {map}
                                        </BotaoPadrao>
                                    </View>
                                );
                            })}
                        </View>

                        {/* Interface de modos (Para pedalchip) */}
                        {dispositivoSelecionado === "pedalchip" && (
                            <View className="mt-6 w-full">
                                <ModosBar
                                    modos={modos}
                                    modoSelecionado={modoSelecionado}
                                    onModoPress={handleModoPress}
                                />
                            </View>
                        )}
                    </View>
                </View>
            </ScrollView>
            <BottomBar
                active={dispositivoSelecionado}
                onPressPedalchip={() => setDispositivoSelecionado("pedalchip")}
                onPressPiggyback={() => setDispositivoSelecionado("piggyback")}
            />
            <SideBar 
                isVisible={isSidebarVisible}
                onClose={() => setSidebarVisible(false)}
            />
            
            {/* Popup de confirmação para Block */}
            <PopUpBlock
                isVisible={showBlockPopup}
                toggleModal={() => setShowBlockPopup(false)}
                textoPrincipal="Importante! Ao ativar essa função, o pedal do acelerador será desabilitado, impossibilitando a condução do veículo. Nunca ative com o veículo em movimento"
                botaoTexto="Cancelar"
                botaoDoisTexto="Ativar"
                onPress={() => setShowBlockPopup(false)}
                onPressDois={confirmarBlock}
            />
        </SafeAreaView>
    );
}