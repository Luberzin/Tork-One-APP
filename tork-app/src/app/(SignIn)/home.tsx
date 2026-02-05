import React, { useEffect, useState, useCallback } from 'react';
import Header from "@/src/components/Header";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, Image, ActivityIndicator, ScrollView, Pressable, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from "@/src/context/authContext";
import { useFavoritos } from "@/src/context/favoritosContext";
import { useConfiguracoes } from "@/src/context/configuracoesContext";
import { useBLEContext } from "@/src/context/bleContext";
import api from "@/services/axios";
import { Bluetooth, Leaf, KeyRound, LockKeyholeOpen, Power  } from 'lucide-react-native';
import BottomBar from '@/src/components/BottomBarHome';
import SideBar from '@/src/components/SideBar';
import ModosBar, { ModoConfig } from '@/src/components/ModosBar';
import { useTranslation } from 'react-i18next';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import PopUp from '@/src/components/Popups/popup';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import PopUpBlock from '@/src/components/Popups/popupBlock';
import { useRouter } from 'expo-router';
import { GtoP, PtoG, MODO_STRING_TO_BYTE, BYTE_TO_MODO_STRING, LETTER_BYTE_TO_MAP, isValidLetterByte } from '@/utils/MapConverter';

interface Carro {
    id: number;
    NM_carro: string;
    foto?: {
        url: string;
    };
}

interface SetupBackend {
    id: number;
    NM_setup: string;
    map_piggyback: number;
    map_pedalchip: number;
    id_usuario: number;
}

// Chaves do AsyncStorage para persistência local dos modos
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
    const [ carros, setCarros ] = useState<Carro[]>([]);
    const [ loading, setLoading ] = useState(true);
    const [ setupSelecionado, setSetupSelecionado ] = useState<number | null>(null);
    const [ isSidebarVisible, setSidebarVisible ] = React.useState(false);
    const [ dispositivoSelecionado, setDispositivoSelecionado ] = useState<"pedalchip" | "piggyback" | null>("pedalchip");
    const [ showBlockPopup, setShowBlockPopup ] = useState(false);
    const [ setupsBackend, setSetupsBackend ] = useState<SetupBackend[]>([]);
    const [ loadingSetups, setLoadingSetups ] = useState(false);
    const router = useRouter()

    // Estados para botão selecionado de cada dispositivo
    const [ pedalchipSelecionado, setPedalchipSelecionado ] = useState<string | null>(null);
    const [ piggybackSelecionado, setPiggybackSelecionado ] = useState<string | null>(null);
    const [ modosCarregados, setModosCarregados ] = useState(false);

    // Estado para modo selecionado
    const [ modoSelecionado, setModoSelecionado ] = useState<string | null>("eco");

    // Estado para debug de leitura BLE
    const [debugData, setDebugData] = useState<{
        base64: string;
        text: string;
        bytes: number[];
        timestamp: Date;
    } | null>(null);
    const [isReading, setIsReading] = useState(false);
    const [readError, setReadError] = useState<string | null>(null);
    
    // Estado para mapas lidos dos dispositivos
    const [pedalchipMapLido, setPedalchipMapLido] = useState<number | null>(null);
    const [piggybackMapLido, setPiggybackMapLido] = useState<number | null>(null);
    const [isReadingPedalchip, setIsReadingPedalchip] = useState(false);
    const [isReadingPiggyback, setIsReadingPiggyback] = useState(false);
    
    // Estado para modos especiais lidos dos dispositivos (Valet, eco, Block)
    const [pedalchipModoLido, setPedalchipModoLido] = useState<string | null>(null);
    
    // Estado para bytes brutos lidos (debug)
    const [pedalchipBytesLidos, setPedalchipBytesLidos] = useState<number[]>([]);
    const [piggybackBytesLidos, setPiggybackBytesLidos] = useState<number[]>([]);

    const { t } = useTranslation();

    // Contexto do Bluetooth
    const {
        connectedDevices,
        isConnected,
        connectionStatus,
        writeByteToDevice,
        readFromDevice,
    } = useBLEContext();

    // Função para encontrar o dispositivo BLE correto baseado no tipo selecionado
    const encontrarDispositivoBLE = useCallback((tipo: "pedalchip" | "piggyback" | null) => {
        if (!connectedDevices || connectedDevices.length === 0) {
            return null;
        }

        // Mapear nomes de dispositivos para cada tipo
        // G PEDAL = pedalchip, P TORK = piggyback (ajuste conforme necessário)
        const nomesPedalchip = ['G PEDAL', 'PEDALCHIP'];
        const nomesPiggyback = ['P TORK', 'PIGGYBACK'];

        const nomesParaBuscar = tipo === 'pedalchip' ? nomesPedalchip : nomesPiggyback;

        // Procurar dispositivo que corresponda ao tipo selecionado
        const dispositivo = connectedDevices.find(d => {
            const nome = d.device.name?.toUpperCase() || '';
            return nomesParaBuscar.some(prefixo => nome.includes(prefixo));
        });

        if (dispositivo) {
            console.log(`🔍 Dispositivo encontrado para ${tipo}: ${dispositivo.device.name} (${dispositivo.device.id})`);
            return dispositivo.device.id;
        }

        // Se não encontrou dispositivo específico, usa o primeiro conectado
        console.log(`⚠️ Dispositivo específico para ${tipo} não encontrado, usando primeiro disponível`);
        return connectedDevices[0]?.device.id || null;
    }, [connectedDevices]);

    // Função para ler dados do dispositivo BLE (debug)
    const handleReadDebug = useCallback(async (deviceId?: string) => {
        try {
            setIsReading(true);
            setReadError(null);
            
            console.log("🔍 DEBUG: Lendo dados do dispositivo...");
            
            const result = await readFromDevice(deviceId);
            
            setDebugData({
                ...result,
                timestamp: new Date(),
            });
            
            console.log("✅ DEBUG: Leitura concluída", result);
            
        } catch (error: any) {
            const errorMsg = error?.message || "Erro ao ler do dispositivo";
            console.error("❌ DEBUG: Erro na leitura:", errorMsg);
            setReadError(errorMsg);
        } finally {
            setIsReading(false);
        }
    }, [readFromDevice]);

    // Função para ler mapa atual de um dispositivo específico
    const lerMapaDoDispositivo = useCallback(async (tipo: "pedalchip" | "piggyback") => {
        const deviceId = encontrarDispositivoBLE(tipo);
        
        if (!deviceId) {
            console.log(`⚠️ Nenhum dispositivo ${tipo} encontrado para leitura`);
            return null;
        }

        try {
            if (tipo === 'pedalchip') {
                setIsReadingPedalchip(true);
            } else {
                setIsReadingPiggyback(true);
            }
            
            console.log(`📖 Lendo mapa do ${tipo} (${deviceId})...`);
            
            const result = await readFromDevice(deviceId);
            
            console.log(`📊 ${tipo} - Resultado completo:`, {
                bytes: result.bytes,
                base64: result.base64,
                text: result.text,
                bytesLength: result.bytes.length
            });
            
            // Armazenar bytes brutos para debug
            if (tipo === 'pedalchip') {
                setPedalchipBytesLidos(result.bytes);
            } else {
                setPiggybackBytesLidos(result.bytes);
            }
            
            if (result.bytes.length > 0) {
                let byteRecebido = result.bytes[0];
                let mapaConvertido: number | null = null;
                let modoConvertido: string | null = null;
                
                if (tipo === 'pedalchip') {
                    // PEDALCHIP: usa bytes 20-29
                    // 20 = OFF, 21-26 = MAP1-6, 27 = Valet, 28 = Eco, 29 = Block
                    const isValidPedalchip = (b: number) => b >= 20 && b <= 29;
                    
                    if (!isValidPedalchip(byteRecebido)) {
                        console.log(`⚠️ ${tipo}: Byte[0]=${byteRecebido} fora do range 20-29, verificando outros bytes...`);
                        for (let i = 0; i < result.bytes.length; i++) {
                            if (isValidPedalchip(result.bytes[i])) {
                                console.log(`✅ ${tipo}: Encontrado byte válido na posição [${i}]: ${result.bytes[i]}`);
                                byteRecebido = result.bytes[i];
                                break;
                            }
                        }
                    }
                    
                    if (byteRecebido >= 20 && byteRecebido <= 26) {
                        // É um mapa (20-26 -> MAP 0-6)
                        mapaConvertido = PtoG(byteRecebido);
                        console.log(`✅ ${tipo}: Byte ${byteRecebido} -> MAP ${mapaConvertido}`);
                    } else if (byteRecebido >= 27 && byteRecebido <= 29) {
                        // É um modo especial (27=Valet, 28=Eco, 29=Block)
                        modoConvertido = BYTE_TO_MODO_STRING[byteRecebido];
                        console.log(`✅ ${tipo}: Byte ${byteRecebido} -> Modo ${modoConvertido}`);
                    } else {
                        console.log(`⚠️ ${tipo}: Byte ${byteRecebido} não reconhecido`);
                    }
                } else {
                    // PIGGYBACK: pode retornar bytes 20-26 OU letras ASCII (z=OFF, a-f=MAP1-6)
                    const isValidPiggybackByte = (b: number) => b >= 20 && b <= 26;
                    
                    if (isValidLetterByte(byteRecebido)) {
                        // É uma letra ASCII
                        mapaConvertido = LETTER_BYTE_TO_MAP[byteRecebido];
                        const letra = String.fromCharCode(byteRecebido);
                        console.log(`✅ ${tipo}: Byte ${byteRecebido} ('${letra}') -> MAP ${mapaConvertido}`);
                    } else if (isValidPiggybackByte(byteRecebido)) {
                        // É um byte numérico 20-26
                        mapaConvertido = PtoG(byteRecebido);
                        console.log(`✅ ${tipo}: Byte ${byteRecebido} -> MAP ${mapaConvertido}`);
                    } else {
                        // Procurar em outros bytes
                        console.log(`⚠️ ${tipo}: Byte[0]=${byteRecebido} não reconhecido, verificando outros bytes...`);
                        for (let i = 1; i < result.bytes.length; i++) {
                            const b = result.bytes[i];
                            if (isValidLetterByte(b)) {
                                mapaConvertido = LETTER_BYTE_TO_MAP[b];
                                const letra = String.fromCharCode(b);
                                console.log(`✅ ${tipo}: Encontrado byte válido na posição [${i}]: ${b} ('${letra}') -> MAP ${mapaConvertido}`);
                                break;
                            } else if (isValidPiggybackByte(b)) {
                                mapaConvertido = PtoG(b);
                                console.log(`✅ ${tipo}: Encontrado byte válido na posição [${i}]: ${b} -> MAP ${mapaConvertido}`);
                                break;
                            }
                        }
                        
                        if (mapaConvertido === null) {
                            console.log(`⚠️ ${tipo}: Nenhum byte válido encontrado`);
                        }
                    }
                }
                
                // Atualizar estados baseado no tipo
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
            console.error(`❌ Erro ao ler mapa do ${tipo}:`, error?.message);
            return null;
        } finally {
            if (tipo === 'pedalchip') {
                setIsReadingPedalchip(false);
            } else {
                setIsReadingPiggyback(false);
            }
        }
    }, [encontrarDispositivoBLE, readFromDevice]);

    // Função para ler mapas de ambos os dispositivos
    const lerTodosMapas = useCallback(async () => {
        console.log('🔄 Lendo mapas de todos os dispositivos...');
        await Promise.all([
            lerMapaDoDispositivo('pedalchip'),
            lerMapaDoDispositivo('piggyback'),
        ]);
    }, [lerMapaDoDispositivo]);

    // Função para enviar comando BLE do mapa selecionado
    const enviarComandoMapa = useCallback(async (mapNumber: number | null, tipo: "pedalchip" | "piggyback" | null) => {
        if (!isConnected) {
            console.log('⚠️ Dispositivo não conectado, comando não enviado');
            return false;
        }

        // Encontrar o dispositivo correto baseado no tipo selecionado
        const deviceId = encontrarDispositivoBLE(tipo);
        
        if (!deviceId) {
            console.log('⚠️ Nenhum dispositivo encontrado para enviar comando');
            return false;
        }

        try {
            if (tipo === 'pedalchip') {
                // PEDALCHIP: usa bytes 20-26
                // 20 = OFF, 21-26 = MAP1-6
                if (mapNumber === null || mapNumber === 0) {
                    console.log(`📤 Enviando comando OFF (byte 20) para ${tipo} (${deviceId})`);
                    await writeByteToDevice(20, deviceId);
                } else {
                    const bytePedal = GtoP(mapNumber);
                    console.log(`📤 Enviando MAP${mapNumber} (byte ${bytePedal}) para ${tipo} (${deviceId})`);
                    await writeByteToDevice(bytePedal, deviceId);
                }
            } else {
                // PIGGYBACK: usa bytes 20-26
                // 20 = OFF, 21-26 = MAP1-6
                if (mapNumber === null || mapNumber === 0) {
                    console.log(`📤 Enviando comando OFF (byte 20) para ${tipo} (${deviceId})`);
                    await writeByteToDevice(20, deviceId);
                } else {
                    const bytePedal = GtoP(mapNumber);
                    console.log(`📤 Enviando MAP${mapNumber} (byte ${bytePedal}) para ${tipo} (${deviceId})`);
                    await writeByteToDevice(bytePedal, deviceId);
                }
            }
            return true;
        } catch (error) {
            console.error('❌ Erro ao enviar comando BLE:', error);
            return false;
        }
    }, [isConnected, writeByteToDevice, encontrarDispositivoBLE]);

    // Carregar modos salvos do AsyncStorage ao iniciar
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

    // Salvar modo do pedalchip no AsyncStorage e enviar comando BLE
    const salvarPedalchipMap = async (map: string | null) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.PEDALCHIP_MAP, map ?? 'null');
            setPedalchipSelecionado(map);
            
            // Desselecionar modo quando um mapa for selecionado
            if (modoSelecionado) {
                await AsyncStorage.setItem(STORAGE_KEYS.MODO_SELECIONADO, 'null');
                setModoSelecionado(null);
            }
            
            // Extrair número do mapa (ex: "MAP3" -> 3) e enviar via BLE para o pedalchip
            const mapNumber = map ? parseInt(map.replace('MAP', '')) : null;
            await enviarComandoMapa(mapNumber, 'pedalchip');
        } catch (error) {
            console.error('Erro ao salvar pedalchip map:', error);
            setPedalchipSelecionado(map); // Atualiza estado mesmo se falhar o storage
        }
    };

    // Salvar modo do piggyback no AsyncStorage e enviar comando BLE
    const salvarPiggybackMap = async (map: string | null) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.PIGGYBACK_MAP, map ?? 'null');
            setPiggybackSelecionado(map);
            
            // Extrair número do mapa e enviar via BLE para o piggyback
            const mapNumber = map ? parseInt(map.replace('MAP', '')) : null;
            await enviarComandoMapa(mapNumber, 'piggyback');
        } catch (error) {
            console.error('Erro ao salvar piggyback map:', error);
            setPiggybackSelecionado(map);
        }
    };

    // Salvar modo especial (eco, valet, block, autostop) no AsyncStorage e enviar comando BLE
    const salvarModoSelecionado = async (modo: string | null) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.MODO_SELECIONADO, modo ?? 'null');
            setModoSelecionado(modo);
            
            // Enviar comando BLE para o Pedalchip se for um modo especial
            if (modo && isConnected) {
                const deviceId = encontrarDispositivoBLE('pedalchip');
                if (deviceId) {
                    const byteModo = MODO_STRING_TO_BYTE[modo];
                    if (byteModo !== undefined) {
                        console.log(`📤 Enviando modo ${modo} (byte ${byteModo}) para pedalchip (${deviceId})`);
                        await writeByteToDevice(byteModo, deviceId);
                    }
                }
            }
        } catch (error) {
            console.error('Erro ao salvar modo selecionado:', error);
            setModoSelecionado(modo);
        }
    };

    // Salvar setup selecionado no AsyncStorage
    const salvarSetupSelecionado = async (setupId: number | null) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.SETUP_SELECIONADO, setupId?.toString() ?? 'null');
            setSetupSelecionado(setupId);
        } catch (error) {
            console.error('Erro ao salvar setup selecionado:', error);
            setSetupSelecionado(setupId);
        }
    };

    // Ir para tela de escolher dispositivo conectado
    const handleButtonBluetooth = async () => {
        console.log("Botão conectar bluetooth clicado")
        router.push("/(SignIn)/bluetoothConnect")
        
    }

    // Carregar modos ao montar o componente
    useEffect(() => {
        carregarModosLocais();
    }, [carregarModosLocais]);

    // Configuração dos modos disponíveis
    const modos: ModoConfig[] = [
        { id: "eco", titulo: "Eco", icon: Leaf, iconColor: "#00FF00" }, // Verde
        { id: "Valet", titulo: "Valet", icon: KeyRound, iconColor: "#0000FF" }, // Azul
        { id: "Block", titulo: "Block", icon: LockKeyholeOpen, iconColor: "#FF0000" }, // Vermelho
    ];

    // Adicionar modo AutoStop se estiver ativo e dispositivo for pedalchip
    if (autoStop && dispositivoSelecionado === "pedalchip") {
        modos.unshift({ id: "AutoStop", titulo: "AutoStop", icon: Power, iconColor: "#FF0000" });
    }

    const handleModoPress = (modoId: string) => {
        // Se o modo já está selecionado, desselecionar
        if (modoSelecionado === modoId) {
            salvarModoSelecionado(null);
            return;
        }
        
        // Se for o modo Block, mostrar popup de confirmação
        if (modoId === "Block") {
            setShowBlockPopup(true);
        } else {
            salvarModoSelecionado(modoId);
        }
    };

    const confirmarBlock = async () => {
        await salvarModoSelecionado("Block");
        setShowBlockPopup(false);
    };

    // Buscar setups do backend
    const buscarSetups = useCallback(async () => {
        try {
            setLoadingSetups(true);
            const response = await api.get('/setup/usuario/meus-setups');
            setSetupsBackend(response.data);
        } catch (error) {
            console.error('Erro ao buscar setups:', error);
        } finally {
            setLoadingSetups(false);
        }
    }, []);

    useEffect(() => {
        buscarCarros();
        buscarSetups();
    }, [user, buscarSetups]);

    // Aplicar mapa do setup selecionado
    const aplicarSetup = async (setupId: number) => {
        // Primeiro, verificar nos setups do backend
        const setupBackend = setupsBackend.find(s => s.id === setupId);
        
        if (setupBackend) {
            // Converter valor do mapa para string "MAP1", "MAP2", etc.
            const mapPedalchip = setupBackend.map_pedalchip > 0 
                ? `MAP${setupBackend.map_pedalchip}` 
                : null;
            const mapPiggyback = setupBackend.map_piggyback > 0 
                ? `MAP${setupBackend.map_piggyback}` 
                : null;
            
            // Aplicar os mapas correspondentes e salvar no AsyncStorage
            await salvarPedalchipMap(mapPedalchip);
            await salvarPiggybackMap(mapPiggyback);
        } else {
            // Fallback: verificar nos favoritos locais
            const favorito = favoritos.find(f => f.id === setupId);
            if (favorito) {
                const mapPedalchip = favorito.pedalChip > 0 
                    ? `MAP${favorito.pedalChip}` 
                    : null;
                const mapPiggyback = favorito.piggyBack > 0 
                    ? `MAP${favorito.piggyBack}` 
                    : null;
                
                await salvarPedalchipMap(mapPedalchip);
                await salvarPiggybackMap(mapPiggyback);
            }
        }
    };

    // Handler para selecionar setup
    const handleSetupPress = (setupId: number) => {
        if (setupSelecionado === setupId) {
            // Desselecionar setup
            salvarSetupSelecionado(null);
        } else {
            // Selecionar setup e aplicar mapas
            salvarSetupSelecionado(setupId);
            aplicarSetup(setupId);
        }
    };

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
                                    <TouchableOpacity
                                        onPress={() => handleButtonBluetooth()}
                                        className="relative"
                                    >
                                        <Bluetooth
                                            color={isConnected ? "#10b981" : "#FF0000"}
                                        />
                                        {isConnected && (
                                            <View className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-white dark:border-tork-bg-dark" />
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    )}
                </View>

                {/* === SEÇÃO DE DEBUG - DISPOSITIVOS CONECTADOS === */}
                {connectedDevices.length > 0 && (
                    <View className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-lg mb-4 border border-yellow-400">
                        <Text className="text-yellow-800 dark:text-yellow-200 font-bold mb-2">
                            🔧 DEBUG - Dispositivos Conectados ({connectedDevices.length})
                        </Text>
                        {connectedDevices.map((deviceInfo, index) => (
                            <View 
                                key={deviceInfo.device.id} 
                                className="bg-white dark:bg-gray-800 p-2 rounded mb-2"
                            >
                                <Text className="text-gray-800 dark:text-gray-200 font-semibold">
                                    #{index + 1}: {deviceInfo.device.name || "Sem nome"}
                                </Text>
                                <Text className="text-gray-600 dark:text-gray-400 text-xs">
                                    ID: {deviceInfo.device.id}
                                </Text>
                                <Text className="text-gray-600 dark:text-gray-400 text-xs">
                                    Status: {deviceInfo.isReady ? "✅ Pronto" : "⏳ Sincronizando..."}
                                </Text>
                                <Text className="text-gray-600 dark:text-gray-400 text-xs">
                                    Services: {deviceInfo.services?.length || 0} encontrados
                                </Text>
                            </View>
                        ))}
                        <Text className="text-yellow-700 dark:text-yellow-300 text-xs mt-1">
                            Status conexão: {connectionStatus}
                        </Text>
                        
                        {/* Estado atual dos mapas */}
                        <View className="mt-3 pt-3 border-t border-yellow-400">
                            <View className="flex-row items-center justify-between mb-2">
                                <Text className="text-yellow-800 dark:text-yellow-200 font-bold">
                                    🎛️ Estado Atual dos Mapas
                                </Text>
                                <TouchableOpacity
                                    onPress={lerTodosMapas}
                                    disabled={isReadingPedalchip || isReadingPiggyback}
                                    className={`px-3 py-1 rounded bg-yellow-500 dark:bg-yellow-600 ${(isReadingPedalchip || isReadingPiggyback) ? 'opacity-50' : ''}`}
                                >
                                    {(isReadingPedalchip || isReadingPiggyback) ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <Text className="text-white text-xs font-bold">ATUALIZAR</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                            
                            <View className="flex-row justify-between">
                                {/* PEDALCHIP */}
                                <View className="flex-1 bg-blue-100 dark:bg-blue-900/40 p-2 rounded mr-1">
                                    <View className="flex-row items-center justify-between">
                                        <Text className="text-blue-800 dark:text-blue-200 font-semibold text-xs">
                                            PEDALCHIP
                                        </Text>
                                        <TouchableOpacity
                                            onPress={() => lerMapaDoDispositivo('pedalchip')}
                                            disabled={isReadingPedalchip}
                                            className="p-1"
                                        >
                                            {isReadingPedalchip ? (
                                                <ActivityIndicator size="small" color="#3b82f6" />
                                            ) : (
                                                <Text className="text-blue-500 text-xs">🔄</Text>
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                    
                                    {/* App (o que foi enviado) */}
                                    <View className="mt-1">
                                        <Text className="text-blue-600 dark:text-blue-300 text-xs">Enviado:</Text>
                                        <Text className="text-blue-900 dark:text-blue-100 font-bold text-lg">
                                            {pedalchipSelecionado || 'OFF'}
                                        </Text>
                                    </View>
                                    
                                    {/* Dispositivo (o que foi lido) */}
                                    <View className="mt-1 pt-1 border-t border-blue-300 dark:border-blue-700">
                                        <Text className="text-blue-600 dark:text-blue-300 text-xs">Dispositivo:</Text>
                                        <Text className={`font-bold text-lg ${pedalchipMapLido !== null ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                                            {pedalchipMapLido !== null 
                                                ? (pedalchipMapLido === 0 ? 'OFF' : `MAP${pedalchipMapLido}`)
                                                : '---'
                                            }
                                        </Text>
                                    </View>
                                    
                                    <Text className="text-blue-600 dark:text-blue-300 text-xs mt-1">
                                        Byte: {pedalchipSelecionado ? GtoP(parseInt(pedalchipSelecionado.replace('MAP', ''))) : 20}
                                        {pedalchipMapLido !== null && ` | Lido: ${GtoP(pedalchipMapLido)}`}
                                    </Text>
                                    
                                    {/* Bytes brutos para debug */}
                                    {pedalchipBytesLidos.length > 0 && (
                                        <Text className="text-blue-500 dark:text-blue-400 text-xs mt-1 font-mono">
                                            Raw: [{pedalchipBytesLidos.slice(0, 8).join(', ')}{pedalchipBytesLidos.length > 8 ? '...' : ''}]
                                        </Text>
                                    )}
                                </View>
                                
                                {/* PIGGYBACK */}
                                <View className="flex-1 bg-purple-100 dark:bg-purple-900/40 p-2 rounded ml-1">
                                    <View className="flex-row items-center justify-between">
                                        <Text className="text-purple-800 dark:text-purple-200 font-semibold text-xs">
                                            PIGGYBACK
                                        </Text>
                                        <TouchableOpacity
                                            onPress={() => lerMapaDoDispositivo('piggyback')}
                                            disabled={isReadingPiggyback}
                                            className="p-1"
                                        >
                                            {isReadingPiggyback ? (
                                                <ActivityIndicator size="small" color="#9333ea" />
                                            ) : (
                                                <Text className="text-purple-500 text-xs">🔄</Text>
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                    
                                    {/* App (o que foi enviado) */}
                                    <View className="mt-1">
                                        <Text className="text-purple-600 dark:text-purple-300 text-xs">Enviado:</Text>
                                        <Text className="text-purple-900 dark:text-purple-100 font-bold text-lg">
                                            {piggybackSelecionado || 'OFF'}
                                        </Text>
                                    </View>
                                    
                                    {/* Dispositivo (o que foi lido) */}
                                    <View className="mt-1 pt-1 border-t border-purple-300 dark:border-purple-700">
                                        <Text className="text-purple-600 dark:text-purple-300 text-xs">Dispositivo:</Text>
                                        <Text className={`font-bold text-lg ${piggybackMapLido !== null ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                                            {piggybackMapLido !== null 
                                                ? (piggybackMapLido === 0 ? 'OFF' : `MAP${piggybackMapLido}`)
                                                : '---'
                                            }
                                        </Text>
                                    </View>
                                    
                                    <Text className="text-purple-600 dark:text-purple-300 text-xs mt-1">
                                        Byte: {piggybackSelecionado ? GtoP(parseInt(piggybackSelecionado.replace('MAP', ''))) : 20}
                                        {piggybackMapLido !== null && ` | Lido: ${GtoP(piggybackMapLido)}`}
                                    </Text>
                                    
                                    {/* Bytes brutos para debug */}
                                    {piggybackBytesLidos.length > 0 && (
                                        <Text className="text-purple-500 dark:text-purple-400 text-xs mt-1 font-mono">
                                            Raw: [{piggybackBytesLidos.slice(0, 8).join(', ')}{piggybackBytesLidos.length > 8 ? '...' : ''}]
                                        </Text>
                                    )}
                                </View>
                            </View>
                            
                            <Text className="text-yellow-700 dark:text-yellow-300 text-xs mt-2">
                                Dispositivo ativo: {dispositivoSelecionado?.toUpperCase() || 'Nenhum'}
                            </Text>
                        </View>
                    </View>
                )}

                {/* Indicador quando não há dispositivos */}
                {connectedDevices.length === 0 && (
                    <View className="bg-red-100 dark:bg-red-900/30 p-3 rounded-lg mb-4 border border-red-400">
                        <Text className="text-red-800 dark:text-red-200 text-center">
                            🔴 Nenhum dispositivo BLE conectado
                        </Text>
                    </View>
                )}
                {/* === FIM SEÇÃO DE DEBUG === */}

                {/* Barra de setups favoritados */}
                <View className="items-center mt-3 mb-5">
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                    >
                        <View className="flex-row bg-tork-gray-pannel dark:bg-tork-dark-gray rounded-full px-1.5 py-1.5">
                            {loadingSetups ? (
                                <View className="px-4 py-2">
                                    <ActivityIndicator size="small" color="#e70606" />
                                </View>
                            ) : favoritos.length === 0 ? (
                                <View className="px-4 py-2">
                                    <Text className="text-gray-400 text-sm">
                                        Nenhum setup favoritado
                                    </Text>
                                </View>
                            ) : (
                                favoritos.map((setup) => {
                                    const isSelected = setupSelecionado === setup.id;
                                    return (
                                        <TouchableOpacity
                                            key={setup.id}
                                            onPress={() => handleSetupPress(setup.id)}
                                            activeOpacity={0.7}
                                            className={`px-4 py-2 rounded-full mx-0.5 ${
                                                isSelected
                                                    ? 'bg-tork-red'
                                                    : 'bg-transparent'
                                            }`}
                                            style={{
                                                minWidth: 70,
                                                alignItems: 'center',
                                            }}
                                        >
                                            <Text
                                                className={`text-sm font-saira-semibold ${
                                                    isSelected
                                                        ? 'text-white'
                                                        : 'text-gray-600 dark:text-gray-300'
                                                }`}
                                                numberOfLines={1}
                                            >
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
                                                salvarPedalchipMap(null);
                                            } else if (dispositivoSelecionado === "piggyback") {
                                                salvarPiggybackMap(null);
                                            }
                                        }}
                                        varianteFonte={"saira-medium"}
                                        varianteBackgroundLight={isOffSelected ? "red" : "gray"}
                                        varianteTextColor={isOffSelected? "white" : "black"}
                                        varianteTextColorBlack={isOffSelected? "white": "white"}
                                        varianteBackgroundDark={isOffSelected ? "red" : "dark-gray"}
                                        border={isOffSelected ? "gray" : "gray"}
                                        borderBlack={isOffSelected ? "red": "gray"}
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
                                                    salvarPedalchipMap(map);
                                                } else if (dispositivoSelecionado === "piggyback") {
                                                    salvarPiggybackMap(map);
                                                }
                                            }}
                                            varianteFonte={"saira-medium"}
                                            varianteBackgroundLight={isSelected ? "red" : "gray"}
                                            varianteTextColor={isSelected? "white" : "black"}
                                            varianteTextColorBlack={isSelected? "white": "white"}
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