import React, { useEffect, useState, useCallback, useRef } from 'react';
import Header from "@/src/components/Header";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, Image, ActivityIndicator, ScrollView, Pressable, TouchableOpacity } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from "@/src/context/authContext";
import { useFavoritos } from "@/src/context/favoritosContext";
import { useConfiguracoes } from "@/src/context/configuracoesContext";
import { useWidget } from "@/src/context/widgetContext";
import { useBLEContext } from "@/src/context/BLEContext";
import { Bluetooth, Leaf, KeyRound, LockKeyholeOpen, Power } from 'lucide-react-native';
import BottomBar from '@/src/components/BottomBarHome';
import SideBar from '@/src/components/SideBar';
import ModosBar, { ModoConfig } from '@/src/components/ModosBar';
import { useTranslation } from 'react-i18next';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import PopUpBlock from '@/src/components/Popups/popupBlock';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import { useRouter } from 'expo-router';
import { GtoP, PtoG, MODO_STRING_TO_BYTE, BYTE_TO_MODO_STRING, LETTER_BYTE_TO_MAP, isValidLetterByte } from '@/utils/MapConverter';
import { getModeloById, ModeloFotoCarroId } from '@/src/constants/modelosFotoCarro';
import { useCarroSelecionado } from '@/src/context/carroSelecionadoContext';
import { State } from 'react-native-ble-plx';

const STORAGE_KEYS = {
    PEDALCHIP_MAP: '@tork_pedalchip_map',
    PIGGYBACK_MAP: '@tork_piggyback_map',
    MODO_SELECIONADO: '@tork_modo_selecionado',
    SETUP_SELECIONADO: '@tork_setup_selecionado',
};

export default function Home() {
    const { user } = useAuth();
    const { theme = "light" } = useAppTheme();
    const { favoritos } = useFavoritos();
    const { autoStop } = useConfiguracoes();
    const { currentWidget, isLoading: isWidgetLoading } = useWidget();
    const { carroSelecionado, carregando: carregandoCarro, limparCarro } = useCarroSelecionado();

    const carroId = carroSelecionado?.id?.toString();
    const carroNome = carroSelecionado?.nome;
    const carroFotoUrl = carroSelecionado?.fotoUrl;
    const carroFotoModeloId = carroSelecionado?.fotoModeloId;

    const carroSelecionadoFotoSource = carroFotoModeloId
        ? getModeloById(carroFotoModeloId as ModeloFotoCarroId)?.imagemLocal
        : undefined;

    const [setupSelecionado, setSetupSelecionado] = useState<number | null>(null);
    const [isSidebarVisible, setSidebarVisible] = React.useState(false);
    const [dispositivoSelecionado, setDispositivoSelecionado] = useState<"pedalchip" | "piggyback" | null>(null);
    const [showBlockPopup, setShowBlockPopup] = useState(false);
    const router = useRouter();

    const [pedalchipSelecionado, setPedalchipSelecionado] = useState<string | null>(null);
    const [piggybackSelecionado, setPiggybackSelecionado] = useState<string | null>(null);
    const [modosCarregados, setModosCarregados] = useState(false);
    const [modoSelecionado, setModoSelecionado] = useState<string | null>("eco");

    const [debugData, setDebugData] = useState<{ base64: string; text: string; bytes: number[]; timestamp: Date } | null>(null);
    const [isReading, setIsReading] = useState(false);
    const [readError, setReadError] = useState<string | null>(null);
    const [pedalchipMapLido, setPedalchipMapLido] = useState<number | null>(null);
    const [piggybackMapLido, setPiggybackMapLido] = useState<number | null>(null);
    const [isReadingPedalchip, setIsReadingPedalchip] = useState(false);
    const [isReadingPiggyback, setIsReadingPiggyback] = useState(false);
    const [pedalchipModoLido, setPedalchipModoLido] = useState<string | null>(null);
    const [pedalchipBytesLidos, setPedalchipBytesLidos] = useState<number[]>([]);
    const [piggybackBytesLidos, setPiggybackBytesLidos] = useState<number[]>([]);

    const { t } = useTranslation();

    const {
        connectedDevices,
        isConnected,
        connectionStatus,
        writeByteToDevice,
        readFromDevice,
        connectToDevice,
        isDeviceConnected,
        bluetoothState,
    } = useBLEContext();

    // ─────────────────────────────────────────────────────────────────────────
    // AUTO-CONEXÃO AOS DISPOSITIVOS SALVOS NO CARRO
    //
    // Dispara uma única vez quando:
    //   1. O carregamento do carro terminou (carregando = false)
    //   2. Há um carro selecionado com dispositivos vinculados
    //   3. O Bluetooth está ligado (PoweredOn)
    //
    // Usa uma ref para garantir que a tentativa ocorra apenas uma vez por
    // montagem do componente, mesmo que os estados dependentes mudem.
    // ─────────────────────────────────────────────────────────────────────────
    const autoConnectTentado = useRef(false);

    useEffect(() => {
        // Aguarda BT e carregamento do carro
        if (bluetoothState !== State.PoweredOn) return;
        if (carregandoCarro) return;
        if (autoConnectTentado.current) return;

        const dispositivos = carroSelecionado?.dispositivos;
        if (!dispositivos || dispositivos.length === 0) return;

        autoConnectTentado.current = true;

        const tentarConectar = async () => {
            console.log(`🔵 Home: tentando reconectar ${dispositivos.length} dispositivo(s) salvo(s)...`);

            for (const dispositivo of dispositivos) {
                // Pula se já estiver conectado
                if (isDeviceConnected(dispositivo.id)) {
                    console.log(`✅ Home: ${dispositivo.nome ?? dispositivo.id} já conectado, pulando`);
                    continue;
                }

                try {
                    console.log(`🔌 Home: conectando a ${dispositivo.nome ?? dispositivo.id} (${dispositivo.tipo})`);
                    await connectToDevice({
                        id: dispositivo.id,
                        name: dispositivo.nome ?? null,
                        rssi: null,
                    });
                    console.log(`✅ Home: ${dispositivo.nome ?? dispositivo.id} conectado`);
                } catch (error) {
                    // Falha silenciosa — o usuário pode conectar manualmente pela tela de BT
                    console.warn(`⚠️ Home: falha ao conectar ${dispositivo.id}:`, error);
                }
            }
        };

        tentarConectar();
    }, [
        bluetoothState,
        carregandoCarro,
        carroSelecionado,
        connectToDevice,
        isDeviceConnected,
    ]);

    // Reseta a flag quando o carro selecionado muda (usuário trocou de carro)
    useEffect(() => {
        autoConnectTentado.current = false;
    }, [carroSelecionado?.id]);

    // ─────────────────────────────────────────────────────────────────────────
    // RESTANTE DA LÓGICA (inalterado)
    // ─────────────────────────────────────────────────────────────────────────

    const encontrarDispositivoBLE = useCallback((tipo: "pedalchip" | "piggyback" | null) => {
        if (!connectedDevices || connectedDevices.length === 0) return null;

        const nomesPedalchip = ['G PEDAL', 'PEDALCHIP'];
        const nomesPiggyback = ['P TORK', 'PIGGYBACK'];
        const nomesParaBuscar = tipo === 'pedalchip' ? nomesPedalchip : nomesPiggyback;

        const dispositivo = connectedDevices.find(d => {
            const nome = d.device.name?.toUpperCase() || '';
            return nomesParaBuscar.some(prefixo => nome.includes(prefixo));
        });

        if (dispositivo) return dispositivo.device.id;
        return connectedDevices[0]?.device.id || null;
    }, [connectedDevices]);

    const handleReadDebug = useCallback(async (deviceId?: string) => {
        try {
            setIsReading(true);
            setReadError(null);
            const result = await readFromDevice(deviceId);
            setDebugData({ ...result, timestamp: new Date() });
        } catch (error: any) {
            setReadError(error?.message || "Erro ao ler do dispositivo");
        } finally {
            setIsReading(false);
        }
    }, [readFromDevice]);

    const lerMapaDoDispositivo = useCallback(async (tipo: "pedalchip" | "piggyback") => {
        const deviceId = encontrarDispositivoBLE(tipo);
        if (!deviceId) return null;

        try {
            tipo === 'pedalchip' ? setIsReadingPedalchip(true) : setIsReadingPiggyback(true);

            const result = await readFromDevice(deviceId);

            tipo === 'pedalchip'
                ? setPedalchipBytesLidos(result.bytes)
                : setPiggybackBytesLidos(result.bytes);

            if (result.bytes.length > 0) {
                let byteRecebido = result.bytes[0];
                let mapaConvertido: number | null = null;
                let modoConvertido: string | null = null;

                if (tipo === 'pedalchip') {
                    const isValidPedalchip = (b: number) => b >= 20 && b <= 29;
                    if (!isValidPedalchip(byteRecebido)) {
                        for (let i = 0; i < result.bytes.length; i++) {
                            if (isValidPedalchip(result.bytes[i])) { byteRecebido = result.bytes[i]; break; }
                        }
                    }
                    if (byteRecebido >= 20 && byteRecebido <= 26) {
                        mapaConvertido = PtoG(byteRecebido);
                    } else if (byteRecebido >= 27 && byteRecebido <= 29) {
                        modoConvertido = BYTE_TO_MODO_STRING[byteRecebido];
                    }
                } else {
                    const isValidPiggybackByte = (b: number) => b >= 20 && b <= 26;
                    if (isValidLetterByte(byteRecebido)) {
                        mapaConvertido = LETTER_BYTE_TO_MAP[byteRecebido];
                    } else if (isValidPiggybackByte(byteRecebido)) {
                        mapaConvertido = PtoG(byteRecebido);
                    } else {
                        for (let i = 1; i < result.bytes.length; i++) {
                            const b = result.bytes[i];
                            if (isValidLetterByte(b)) { mapaConvertido = LETTER_BYTE_TO_MAP[b]; break; }
                            if (isValidPiggybackByte(b)) { mapaConvertido = PtoG(b); break; }
                        }
                    }
                }

                if (tipo === 'pedalchip') {
                    setPedalchipMapLido(mapaConvertido);
                    setPedalchipModoLido(modoConvertido);
                } else {
                    setPiggybackMapLido(mapaConvertido);
                }

                return { mapa: mapaConvertido, modo: modoConvertido };
            }
            return null;
        } catch (error: any) {
            console.error(`Erro ao ler mapa do ${tipo}:`, error?.message);
            return null;
        } finally {
            tipo === 'pedalchip' ? setIsReadingPedalchip(false) : setIsReadingPiggyback(false);
        }
    }, [encontrarDispositivoBLE, readFromDevice]);

    const lerTodosMapas = useCallback(async () => {
        await Promise.all([
            lerMapaDoDispositivo('pedalchip'),
            lerMapaDoDispositivo('piggyback'),
        ]);
    }, [lerMapaDoDispositivo]);

    const enviarComandoMapa = useCallback(async (mapNumber: number | null, tipo: "pedalchip" | "piggyback" | null) => {
        if (!isConnected) return false;
        const deviceId = encontrarDispositivoBLE(tipo);
        if (!deviceId) return false;

        try {
            if (mapNumber === null || mapNumber === 0) {
                await writeByteToDevice(20, deviceId);
            } else {
                await writeByteToDevice(GtoP(mapNumber), deviceId);
            }
            return true;
        } catch (error) {
            console.error('Erro ao enviar comando BLE:', error);
            return false;
        }
    }, [isConnected, writeByteToDevice, encontrarDispositivoBLE]);

    const carregarModosLocais = useCallback(async () => {
        try {
            const [pedalchipMap, piggybackMap, modo, setup] = await Promise.all([
                AsyncStorage.getItem(STORAGE_KEYS.PEDALCHIP_MAP),
                AsyncStorage.getItem(STORAGE_KEYS.PIGGYBACK_MAP),
                AsyncStorage.getItem(STORAGE_KEYS.MODO_SELECIONADO),
                AsyncStorage.getItem(STORAGE_KEYS.SETUP_SELECIONADO),
            ]);
            if (pedalchipMap !== null) setPedalchipSelecionado(pedalchipMap === 'null' ? null : pedalchipMap);
            if (piggybackMap !== null) setPiggybackSelecionado(piggybackMap === 'null' ? null : piggybackMap);
            if (modo !== null) setModoSelecionado(modo === 'null' ? null : modo);
            if (setup !== null) setSetupSelecionado(setup === 'null' ? null : parseInt(setup));
        } catch (error) {
            console.error('Erro ao carregar modos locais:', error);
        } finally {
            setModosCarregados(true);
        }
    }, []);

    const salvarPedalchipMap = async (map: string | null) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.PEDALCHIP_MAP, map ?? 'null');
            setPedalchipSelecionado(map);
            if (modoSelecionado) {
                await AsyncStorage.setItem(STORAGE_KEYS.MODO_SELECIONADO, 'null');
                setModoSelecionado(null);
            }
            const mapNumber = map ? parseInt(map.replace('MAP', '')) : null;
            await enviarComandoMapa(mapNumber, 'pedalchip');
        } catch (error) {
            console.error('Erro ao salvar pedalchip map:', error);
            setPedalchipSelecionado(map);
        }
    };

    const salvarPiggybackMap = async (map: string | null) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.PIGGYBACK_MAP, map ?? 'null');
            setPiggybackSelecionado(map);
            const mapNumber = map ? parseInt(map.replace('MAP', '')) : null;
            await enviarComandoMapa(mapNumber, 'piggyback');
        } catch (error) {
            console.error('Erro ao salvar piggyback map:', error);
            setPiggybackSelecionado(map);
        }
    };

    const salvarModoSelecionado = async (modo: string | null) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.MODO_SELECIONADO, modo ?? 'null');
            setModoSelecionado(modo);
            if (modo && isConnected) {
                const deviceId = encontrarDispositivoBLE('pedalchip');
                if (deviceId) {
                    const byteModo = MODO_STRING_TO_BYTE[modo];
                    if (byteModo !== undefined) await writeByteToDevice(byteModo, deviceId);
                }
            }
        } catch (error) {
            console.error('Erro ao salvar modo selecionado:', error);
            setModoSelecionado(modo);
        }
    };

    const salvarSetupSelecionado = async (setupId: number | null) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.SETUP_SELECIONADO, setupId?.toString() ?? 'null');
            setSetupSelecionado(setupId);
        } catch (error) {
            console.error('Erro ao salvar setup selecionado:', error);
            setSetupSelecionado(setupId);
        }
    };

    const handleButtonBluetooth = async () => {
        router.push({ pathname: "./bluetoothConnect" });
    };

    const handleNetflix = async () => {
        router.push({ pathname: "./garagem-netflix" });
    };

    useEffect(() => {
        carregarModosLocais();
    }, [carregarModosLocais]);

    useEffect(() => {
        if (isWidgetLoading) return;
        if (currentWidget === 'Pedal Chip') setDispositivoSelecionado('pedalchip');
        else if (currentWidget === 'Piggyback') setDispositivoSelecionado('piggyback');
    }, [currentWidget, isWidgetLoading]);

    const modos: ModoConfig[] = [
        { id: "eco", titulo: "Eco", icon: Leaf, iconColor: "#00FF00" },
        { id: "Valet", titulo: "Valet", icon: KeyRound, iconColor: "#0000FF" },
        { id: "Block", titulo: "Block", icon: LockKeyholeOpen, iconColor: "#FF0000" },
    ];

    if (autoStop && dispositivoSelecionado === "pedalchip") {
        modos.unshift({ id: "AutoStop", titulo: "AutoStop", icon: Power, iconColor: "#FF0000" });
    }

    const handleModoPress = (modoId: string) => {
        if (modoSelecionado === modoId) { salvarModoSelecionado(null); return; }
        if (modoId === "Block") { setShowBlockPopup(true); }
        else { salvarModoSelecionado(modoId); }
    };

    const confirmarBlock = async () => {
        await salvarModoSelecionado("Block");
        setShowBlockPopup(false);
    };

    const aplicarSetup = async (setupId: number) => {
        const favorito = favoritos.find(f => f.id === setupId);
        if (favorito) {
            const mapPedalchip = favorito.pedalChip > 0 && favorito.pedalChip <= 6 ? `MAP${favorito.pedalChip}` : null;
            const mapPiggyback = favorito.piggyBack > 0 ? `MAP${favorito.piggyBack}` : null;
            const modoEspecialPedalchip =
                favorito.pedalChip === 7 ? 'eco' :
                favorito.pedalChip === 8 ? 'Valet' : null;
            await salvarPedalchipMap(mapPedalchip);
            if (modoEspecialPedalchip) await salvarModoSelecionado(modoEspecialPedalchip);
            await salvarPiggybackMap(mapPiggyback);
        }
    };

    const handleSetupPress = (setupId: number) => {
        if (setupSelecionado === setupId) { salvarSetupSelecionado(null); }
        else { salvarSetupSelecionado(setupId); aplicarSetup(setupId); }
    };

    // ─────────────────────────────────────────────────────────────────────────
    // RENDER
    // ─────────────────────────────────────────────────────────────────────────

    return (
        <SafeAreaView key={theme} className="flex-1 bg-tork-bg-light dark:bg-tork-bg-dark">
            <Header titulo={t('Painel De Controle')} botaoEsquerda="menu" showInfoButton onMenuPress={() => setSidebarVisible(true)} />
            <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 100 }}>

                {/* Carro selecionado */}
                <View className="mt-6">
                    {carregandoCarro ? (
                        <View className="items-center justify-center py-10">
                            <ActivityIndicator size="large" color="#e70606" />
                        </View>
                    ) : carroId && carroNome ? (
                        <View className="bg-white dark:bg-tork-bg-dark p-4 mb-4">
                            <View className="flex-row w-full items-center">
                                <Pressable onPress={handleNetflix} className="mr-4" hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                                    <View className="w-20 h-20 rounded-full overflow-hidden border border-red-600 bg-gray-200 dark:bg-gray-700 items-center justify-center mr-4">
                                        {carroSelecionadoFotoSource ? (
                                            <Image source={carroSelecionadoFotoSource} style={{ width: 80, height: 80 }} resizeMode="contain" />
                                        ) : carroFotoUrl ? (
                                            <Image source={{ uri: carroFotoUrl }} style={{ width: 80, height: 80 }} resizeMode="cover" />
                                        ) : (
                                            <Ionicons name="car" size={32} color="#666" />
                                        )}
                                    </View>
                                </Pressable>

                                <View className="flex-1 mt-3">
                                    <Text className="text-lg font-bold dark:text-white">
                                        {dispositivoSelecionado
                                            ? dispositivoSelecionado === "pedalchip" ? "Pedalchip" : "Piggyback"
                                            : carroNome}
                                    </Text>
                                    <Text className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        {dispositivoSelecionado ? carroNome : t('Carro selecionado')}
                                    </Text>
                                    
                                    {/* Indicador sutil de dispositivos vinculados */}
                                    {carroSelecionado?.dispositivos && carroSelecionado.dispositivos.length > 0 && (
                                        <View className="flex-row mt-1 gap-1">
                                            {carroSelecionado.dispositivos.map(d => (
                                                <View
                                                    key={d.tipo}
                                                    className={`
                                                        flex-row items-center px-1.5 py-0.5 rounded-full
                                                        ${isDeviceConnected(d.id)
                                                            ? 'bg-green-100 dark:bg-green-900/30'
                                                            : 'bg-gray-100 dark:bg-gray-800'}
                                                    `}
                                                >
                                                    <View className={`w-1.5 h-1.5 rounded-full mr-1 ${isDeviceConnected(d.id) ? 'bg-green-500' : 'bg-gray-400'}`} />
                                                    <Text className={`text-xs ${isDeviceConnected(d.id) ? 'text-green-700 dark:text-green-400' : 'text-gray-500'}`}>
                                                        {d.tipo === 'G_PEDAL' ? 'G Pedal' : 'P Tork'}
                                                    </Text>
                                                </View>
                                            ))}
                                        </View>
                                    )}
                                </View>

                                <Pressable hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }} style={{ zIndex: 99 }} onPress={handleButtonBluetooth}>
                                    <Bluetooth color={isConnected ? "#10b981" : "#FF0000"} />
                                    {isConnected && (
                                        <View className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-white dark:border-tork-bg-dark" />
                                    )}
                                </Pressable>
                            </View>
                        </View>
                    ) : (
                        <View className="items-center justify-center py-10">
                            <Text className="text-gray-500 dark:text-gray-400">{t('Nenhum carro selecionado')}</Text>
                            <Pressable
                                className="mt-4 bg-tork-red px-6 py-3 rounded-full"
                                onPress={() => router.push('/(SignIn)/garagem-netflix')}
                            >
                                <Text className="text-white font-saira-semibold">{t('Selecionar carro')}</Text>
                            </Pressable>
                        </View>
                    )}
                </View>

                {/* Setups favoritados */}
                <View className="items-center mt-3 mb-5">
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
                        <View className="flex-row bg-tork-gray-pannel dark:bg-tork-dark-gray rounded-full px-1.5 py-1.5">
                            {favoritos.length === 0 ? (
                                <View className="px-4 py-2">
                                    <Pressable onPress={() => router.push('/(SignIn)/(Configuracoes)/meu-setup')} className="items-center justify-center">
                                        <Text className="text-gray-400 text-sm">{t('Nenhum setup favoritado')}</Text>
                                    </Pressable>
                                </View>
                            ) : (
                                favoritos.map((setup) => {
                                    const isSelected = setupSelecionado === setup.id;
                                    return (
                                        <TouchableOpacity
                                            key={setup.id}
                                            onPress={() => handleSetupPress(setup.id)}
                                            activeOpacity={0.7}
                                            className={`px-4 py-2 rounded-full mx-0.5 ${isSelected ? 'bg-tork-red' : 'bg-transparent'}`}
                                            style={{ minWidth: 70, alignItems: 'center' }}
                                        >
                                            <Text className={`text-sm font-saira-semibold ${isSelected ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`} numberOfLines={1}>
                                                {setup.titulo}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })
                            )}
                        </View>
                    </ScrollView>
                </View>

                {/* Painel dos botões */}
                <View className="items-center mt-4 mb-4">
                    <View className="w-[95%] max-w-[400px]">
                        <View className="w-full h-14 mb-5">
                            {(() => {
                                const isOffSelected = dispositivoSelecionado === "pedalchip" ? pedalchipSelecionado === null : piggybackSelecionado === null;
                                return (
                                    <BotaoPadrao
                                        onPress={() => {
                                            if (dispositivoSelecionado === "pedalchip") salvarPedalchipMap(null);
                                            else if (dispositivoSelecionado === "piggyback") salvarPiggybackMap(null);
                                        }}
                                        varianteFonte={"saira-medium"}
                                        varianteBackgroundLight={isOffSelected ? "red" : "gray"}
                                        varianteTextColor={isOffSelected ? "white" : "black"}
                                        varianteTextColorBlack={isOffSelected ? "white" : "white"}
                                        varianteBackgroundDark={isOffSelected ? "red" : "dark-gray"}
                                        border={isOffSelected ? "gray" : "gray"}
                                        borderBlack={isOffSelected ? "red" : "gray"}
                                    >
                                        OFF
                                    </BotaoPadrao>
                                );
                            })()}
                        </View>

                        <View className="flex-row flex-wrap justify-between gap-2">
                            {["MAP1", "MAP2", "MAP3", "MAP4", "MAP5", "MAP6"].map((map) => {
                                const isSelected = dispositivoSelecionado === "pedalchip" ? pedalchipSelecionado === map : piggybackSelecionado === map;
                                return (
                                    <View key={map} className="w-[48%] h-14 mb-3">
                                        <BotaoPadrao
                                            onPress={() => {
                                                if (dispositivoSelecionado === "pedalchip") salvarPedalchipMap(map);
                                                else if (dispositivoSelecionado === "piggyback") salvarPiggybackMap(map);
                                            }}
                                            varianteFonte={"saira-medium"}
                                            varianteBackgroundLight={isSelected ? "red" : "gray"}
                                            varianteTextColor={isSelected ? "white" : "black"}
                                            varianteTextColorBlack={isSelected ? "white" : "white"}
                                            varianteBackgroundDark={isSelected ? "red" : "dark-gray"}
                                            border={isSelected ? "gray" : "gray"}
                                            borderBlack={isSelected ? "red" : "gray"}
                                        >
                                            {map}
                                        </BotaoPadrao>
                                    </View>
                                );
                            })}
                        </View>

                        {dispositivoSelecionado === "pedalchip" && (
                            <View className="mt-6 w-full">
                                <ModosBar modos={modos} modoSelecionado={modoSelecionado} onModoPress={handleModoPress} />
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
            <SideBar isVisible={isSidebarVisible} onClose={() => setSidebarVisible(false)} />
            <PopUpBlock
                isVisible={showBlockPopup}
                toggleModal={() => setShowBlockPopup(false)}
                textoPrincipal={t("Importante! Ao ativar essa função, o pedal do acelerador será desabilitado, impossibilitando a condução do veículo. Nunca ative com o veículo em movimento")}
                botaoTexto={t("Cancelar")}
                botaoDoisTexto={t("Ativar")}
                onPress={() => setShowBlockPopup(false)}
                onPressDois={confirmarBlock}
            />
        </SafeAreaView>
    );
}