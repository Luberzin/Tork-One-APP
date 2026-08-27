import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import Header from "@/src/components/Header";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, Image, ActivityIndicator, ScrollView, Pressable, TouchableOpacity, Alert } from 'react-native';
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
import { identifyDeviceType } from '@/utils/deviceIdentifier';
import api from '@/services/axios';
import { useRouter, useFocusEffect } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { GtoP, PtoG, MODO_STRING_TO_BYTE, BYTE_TO_MODO_STRING, LETTER_BYTE_TO_MAP, isValidLetterByte, isValidDigitByte, digitByteToMap, digitByteToModo } from '@/utils/MapConverter';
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
    const { favoritos } = useFavoritos();
    const { autoStop } = useConfiguracoes();
    const { currentWidget, isLoading: isWidgetLoading } = useWidget();
    const { carroSelecionado, carregando: carregandoCarro, limparCarro, selecionarCarro } = useCarroSelecionado();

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
    const [modoSelecionado, setModoSelecionado] = useState<string | null>(null);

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
        writeBytesToDevice,
        readFromDevice,
        connectToDevice,
        isDeviceConnected,
        bluetoothState,
        scanForDevices,
        stopScanning,
        allDevices,
        isScanning,
        lastNotificationData,
    } = useBLEContext();

    // ─────────────────────────────────────────────────────────────────────────
    // AUTO-CONEXÃO AOS DISPOSITIVOS SALVOS NO CARRO
    //
    // Fluxo:
    //   1. Quando BT está ligado e há dispositivos salvos no carro, inicia scan
    //   2. Ao encontrar dispositivos salvos no scan, mostra popup ao usuário
    //   3. Só conecta se o usuário confirmar
    //
    // Usa refs para garantir que a tentativa ocorra apenas uma vez por
    // montagem do componente.
    // ─────────────────────────────────────────────────────────────────────────
    const autoConnectTentado = useRef(false);
    const scanAutoConnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [showAutoConnectPopup, setShowAutoConnectPopup] = useState(false);
    const [autoReconnectDismissed, setAutoReconnectDismissed] = useState(false);
    const [dispositivosEncontrados, setDispositivosEncontrados] = useState<
        { id: string; nome: string | null }[]
    >([]);
    const [isAutoConnecting, setIsAutoConnecting] = useState(false);
    const [indiceDispositivoAtual, setIndiceDispositivoAtual] = useState(0);
    const dispositivosFetched = useRef(false);

    // ── Fallback: buscar dispositivos do backend quando não estão no contexto ──
    // Isso cobre o cenário de cold start onde o carro é restaurado do AsyncStorage
    // sem o array de dispositivos (campo undefined).
    // ── Sync com backend ao focar na tela ──
    // Garante que a tela inicial sempre mostre o status atual de dispositivos
    // caso tenha sido alterado em outra tela e não tenha sincronizado corretamente.
    useFocusEffect(
        useCallback(() => {
            if (carregandoCarro || !carroSelecionado?.id) return;

            let isActive = true;

            const fetchDispositivos = async () => {
                try {
                    console.log(`🔎 Home: verificando dispositivos salvos no backend para carro ${carroSelecionado.id}...`);
                    const response = await api.get(`/carro/${carroSelecionado.id}/dispositivos-salvos`);
                    const dispositivos = response?.data?.dispositivos ?? [];

                    if (!isActive) return;

                    // Compara se mudou para evitar loop de re-render
                    const currentIds = (carroSelecionado.dispositivos || []).map((d: any) => d.id).sort().join(',');
                    const newIds = dispositivos.map((d: any) => d.id).sort().join(',');

                    if (currentIds !== newIds) {
                        console.log(`🔄 Home: atualizando contexto com dados do backend (Mudança detectada)`);
                        await selecionarCarro({
                            ...carroSelecionado,
                            dispositivos,
                        });
                    }
                } catch (error) {
                    console.warn('⚠️ Home: falha ao buscar dispositivos do backend:', error);
                }
            };

            fetchDispositivos();

            return () => {
                isActive = false;
            };
        }, [carregandoCarro, carroSelecionado?.id, selecionarCarro])
    );

    // Reseta o flag de fetch quando o carro muda
    useEffect(() => {
        dispositivosFetched.current = false;
    }, [carroSelecionado?.id]);

    // Inicia o scan quando BT está ligado e existem dispositivos salvos
    useEffect(() => {
        if (bluetoothState !== State.PoweredOn) return;
        if (carregandoCarro) return;
        if (autoReconnectDismissed) return;

        const dispositivos = carroSelecionado?.dispositivos;
        if (!dispositivos || dispositivos.length === 0) return;

        // Só tenta uma vez por ciclo (aguarda dispositivos existirem antes de marcar)
        if (autoConnectTentado.current) return;

        // Verifica se todos já estão conectados
        const todosConectados = dispositivos.every(d => isDeviceConnected(d.id));
        if (todosConectados) {
            autoConnectTentado.current = true;
            return;
        }

        autoConnectTentado.current = true;
        console.log('🔍 Home: iniciando scan para reconexão automática...');
        console.log('🔍 Home: dispositivos salvos:', dispositivos.map(d => `${d.nome ?? 'sem nome'} (${d.id})`).join(', '));

        // Aguarda um pouco e inicia o scan
        scanAutoConnectTimeout.current = setTimeout(() => {
            console.log('🔍 Home: executando scanForDevices...');
            scanForDevices();
        }, 1500);

        return () => {
            if (scanAutoConnectTimeout.current) {
                clearTimeout(scanAutoConnectTimeout.current);
            }
        };
    }, [
        bluetoothState,
        carregandoCarro,
        carroSelecionado,
        isDeviceConnected,
        scanForDevices,
    ]);

    // Monitora os resultados do scan para encontrar dispositivos salvos
    const dispositivosSalvos = carroSelecionado?.dispositivos ?? [];

    const dispositivosSalvosEncontrados = useMemo(() => {
        if (dispositivosSalvos.length === 0 || allDevices.length === 0) return [];

        const encontrados = dispositivosSalvos.filter(salvo => {
            // Não incluir se já está conectado
            if (isDeviceConnected(salvo.id)) return false;
            // Verificar se apareceu no scan
            return allDevices.some(scanned => scanned.id === salvo.id);
        });

        if (allDevices.length > 0) {
            console.log(`🔍 Home: scan encontrou ${allDevices.length} dispositivo(s):`,
                allDevices.map(d => `${d.name ?? 'sem nome'} (${d.id})`).join(', ')
            );
            console.log(`🔍 Home: match com salvos: ${encontrados.length}`);
        }

        return encontrados;
    }, [dispositivosSalvos, allDevices, isDeviceConnected]);

    // Quando encontrar dispositivos salvos no scan, aguarda um tempo para
    // capturar todos os dispositivos antes de exibir o popup sequencial.
    const popupMostrado = useRef(false);
    const isFocused = useIsFocused();

    useEffect(() => {
        if (!isFocused) return; // Não exibe popup se a Home não estiver ativa (ex: na tela de gerenciar dispositivos)

        if (dispositivosSalvosEncontrados.length > 0 && !autoReconnectDismissed) {
            setDispositivosEncontrados(prev => {
                const novos = dispositivosSalvosEncontrados.filter(
                    novo => !prev.some(existente => existente.id === novo.id)
                );
                if (novos.length > 0) {
                    const atualizados = [...prev, ...novos.map(d => ({ id: d.id, nome: d.nome }))];
                    console.log(`📡 Home: Adicionando ${novos.length} novo(s) dispositivo(s) salvo(s) à fila do popup.`);
                    return atualizados;
                }
                return prev;
            });

            if (!showAutoConnectPopup) {
                setShowAutoConnectPopup(true);
            }
        }
    }, [dispositivosSalvosEncontrados, showAutoConnectPopup, autoReconnectDismissed, isFocused]);

    // Dispositivo atualmente exibido no popup
    const dispositivoAtual = dispositivosEncontrados[indiceDispositivoAtual] ?? null;

    // Handler: confirmar conexão do dispositivo atual
    const confirmarAutoConexao = useCallback(async () => {
        const dispositivo = dispositivosEncontrados[indiceDispositivoAtual];
        if (!dispositivo) return;

        setIsAutoConnecting(true);
        console.log(`🔵 Home: usuário confirmou conexão de ${dispositivo.nome ?? dispositivo.id}`);
        // Para a busca antes de conectar para não dar erro no módulo BLE
        stopScanning();

        if (!isDeviceConnected(dispositivo.id)) {
            try {
                console.log(`🔌 Home: conectando a ${dispositivo.nome ?? dispositivo.id}`);
                await connectToDevice({
                    id: dispositivo.id,
                    name: dispositivo.nome ?? null,
                    rssi: null,
                });
                console.log(`✅ Home: ${dispositivo.nome ?? dispositivo.id} conectado`);
            } catch (error) {
                console.warn(`⚠️ Home: falha ao conectar ${dispositivo.id}:`, error);
            }
        }

        setIsAutoConnecting(false);

        // Avança para o próximo dispositivo ou fecha o popup
        const proximo = indiceDispositivoAtual + 1;
        if (proximo < dispositivosEncontrados.length) {
            setIndiceDispositivoAtual(proximo);
        } else {
            setShowAutoConnectPopup(false);
        }
    }, [indiceDispositivoAtual, dispositivosEncontrados, connectToDevice, isDeviceConnected, stopScanning]);

    // Handler: pular dispositivo atual (avança para o próximo)
    const cancelarAutoConexao = useCallback(() => {
        console.log(`⏭️ Home: usuário pulou ${dispositivosEncontrados[indiceDispositivoAtual]?.nome ?? 'dispositivo'}`);

        const proximo = indiceDispositivoAtual + 1;
        if (proximo < dispositivosEncontrados.length) {
            setIndiceDispositivoAtual(proximo);
        } else {
            console.log(`🛑 Home: Encerrando busca de auto-conexão...`);
            stopScanning();
            setShowAutoConnectPopup(false);
            setAutoReconnectDismissed(true);
        }
    }, [indiceDispositivoAtual, dispositivosEncontrados, stopScanning]);

    // Reseta as flags quando o carro selecionado muda (usuário trocou de carro)
    useEffect(() => {
        autoConnectTentado.current = false;
        popupMostrado.current = false;
        setShowAutoConnectPopup(false);
        setAutoReconnectDismissed(false);
        setDispositivosEncontrados([]);
        setIndiceDispositivoAtual(0);
    }, [carroSelecionado?.id]);

    // ─────────────────────────────────────────────────────────────────────────
    // RESTANTE DA LÓGICA (inalterado)
    // ─────────────────────────────────────────────────────────────────────────

    const encontrarDispositivoBLE = useCallback((tipo: "pedalchip" | "piggyback" | null) => {
        if (!tipo || !connectedDevices || connectedDevices.length === 0) return null;

        const tipoEsperado = tipo === 'pedalchip' ? 'G_PEDAL' : 'P_CHIP';

        // O vínculo salvo no carro é a fonte mais confiável, inclusive para nomes
        // indisponíveis ou alterados pelo sistema operacional.
        const dispositivoSalvo = carroSelecionado?.dispositivos?.find(
            salvo => salvo.tipo === tipoEsperado && isDeviceConnected(salvo.id)
        );
        if (dispositivoSalvo) return dispositivoSalvo.id;

        // Fallback para conexões feitas fora do fluxo do carro selecionado.
        // Não usamos UUID de serviço porque os dois modelos compartilham o FFE0.
        const dispositivoIdentificado = connectedDevices.find(({ device }) =>
            identifyDeviceType({ id: device.id, name: device.name }) === tipoEsperado
        );

        return dispositivoIdentificado?.device.id ?? null;
    }, [connectedDevices, carroSelecionado?.dispositivos, isDeviceConnected]);

    // Oculta e atualiza visualmente quando o mapa for trocado pelo botão físico do chip
    useEffect(() => {
        if (lastNotificationData && lastNotificationData.bytes && lastNotificationData.bytes.length > 0) {
            const { bytes, deviceId } = lastNotificationData;
            const isPedalchip = deviceId === encontrarDispositivoBLE('pedalchip');
            const isPiggyback = deviceId === encontrarDispositivoBLE('piggyback');

            let byteRecebido = bytes[0];
            const isValidPiggybackByte = (b: number) => b >= 20 && b <= 26;
            
            // Tenta identificar o tipo pelo byte se o ID for o mesmo (ambiguidade)
            const reallyIsPedalchip = isPedalchip && (isValidDigitByte(byteRecebido) || bytes.some(b => isValidDigitByte(b)));
            const reallyIsPiggyback = isPiggyback && (isValidLetterByte(byteRecebido) || isValidPiggybackByte(byteRecebido) || bytes.some(b => isValidLetterByte(b) || isValidPiggybackByte(b)));

            if (reallyIsPedalchip) {
                if (!isValidDigitByte(byteRecebido)) {
                    for (let i = 0; i < bytes.length; i++) {
                        if (isValidDigitByte(bytes[i])) { byteRecebido = bytes[i]; break; }
                    }
                }
                if (isValidDigitByte(byteRecebido)) {
                    const mapaResult = digitByteToMap(byteRecebido);
                    if (mapaResult !== null) {
                        setPedalchipMapLido(mapaResult);
                        const mapStr = mapaResult === 0 ? null : `MAP${mapaResult}`;
                        setPedalchipSelecionado(mapStr);
                        AsyncStorage.setItem(STORAGE_KEYS.PEDALCHIP_MAP, mapStr ?? 'null');
                        if (modoSelecionado) {
                             setModoSelecionado(null);
                             AsyncStorage.setItem(STORAGE_KEYS.MODO_SELECIONADO, 'null');
                        }
                    } else {
                        const modoResult = digitByteToModo(byteRecebido);
                        if (modoResult !== null) {
                            setPedalchipModoLido(modoResult);
                            setPedalchipSelecionado(null);
                            AsyncStorage.setItem(STORAGE_KEYS.PEDALCHIP_MAP, 'null');
                            setModoSelecionado(modoResult);
                            AsyncStorage.setItem(STORAGE_KEYS.MODO_SELECIONADO, modoResult);
                        }
                    }
                }
            } 
            
            if (reallyIsPiggyback) {
                let mapaConvertido: number | null = null;
                if (isValidLetterByte(byteRecebido)) {
                    mapaConvertido = LETTER_BYTE_TO_MAP[byteRecebido];
                } else if (isValidPiggybackByte(byteRecebido)) {
                    mapaConvertido = PtoG(byteRecebido);
                } else {
                    for (let i = 1; i < bytes.length; i++) {
                        const b = bytes[i];
                        if (isValidLetterByte(b)) { mapaConvertido = LETTER_BYTE_TO_MAP[b]; break; }
                        if (isValidPiggybackByte(b)) { mapaConvertido = PtoG(b); break; }
                    }
                }
                if (mapaConvertido !== null) {
                    setPiggybackMapLido(mapaConvertido);
                    const mapStr = mapaConvertido === 0 ? null : `MAP${mapaConvertido}`;
                    setPiggybackSelecionado(mapStr);
                    AsyncStorage.setItem(STORAGE_KEYS.PIGGYBACK_MAP, mapStr ?? 'null');
                }
            }
        }
    }, [lastNotificationData, encontrarDispositivoBLE, modoSelecionado]);

    const handleReadDebug = useCallback(async (deviceId?: string) => {
        try {
            setIsReading(true);
            setReadError(null);
            // Solicita status enviando 's'
            await writeByteToDevice(115, deviceId);
            setDebugData({ base64: '', text: 'Status solicitado...', bytes: [115], timestamp: new Date() });
        } catch (error: any) {
            setReadError(error?.message || "Erro ao solicitar status");
        } finally {
            setIsReading(false);
        }
    }, [writeByteToDevice]);

    const lerMapaDoDispositivo = useCallback(async (tipo: "pedalchip" | "piggyback") => {
        const deviceId = encontrarDispositivoBLE(tipo);
        if (!deviceId) return null;

        try {
            tipo === 'pedalchip' ? setIsReadingPedalchip(true) : setIsReadingPiggyback(true);

            console.log(`[DEBUG BLE] Solicitando status ('s') para ${tipo} (${deviceId})`);
            // Em vez de readFromDevice (que pode falhar em HM-10), enviamos 's' (115)
            // O retorno virá via notificação monitorada no useBLE
            await writeByteToDevice(115, deviceId);

            return { requested: true };
        } catch (error: any) {
            console.error(`Erro ao solicitar mapa do ${tipo}:`, error?.message);
            return null;
        } finally {
            tipo === 'pedalchip' ? setIsReadingPedalchip(false) : setIsReadingPiggyback(false);
        }
    }, [encontrarDispositivoBLE, writeByteToDevice]);

    const lerTodosMapas = useCallback(async () => {
        // Envia sequencialmente com pequeno delay para não sobrecarregar o barramento BLE
        await lerMapaDoDispositivo('pedalchip');
        await new Promise(r => setTimeout(r, 500));
        await lerMapaDoDispositivo('piggyback');
    }, [lerMapaDoDispositivo]);

    const enviarComandoMapa = useCallback(async (mapNumber: number | null, tipo: "pedalchip" | "piggyback" | null) => {
        if (!isConnected) return false;
        const deviceId = encontrarDispositivoBLE(tipo);
        if (!deviceId) {
            console.log(`[DEBUG BLE] Dispositivo do tipo ${tipo} não encontrado entre os conectados.`);
            return false;
        }

        try {
            let byteParaEnviar: number;

            if (tipo === 'pedalchip') {
                // G_PEDAL espera bytes 0-6 diretamente (sem conversão GtoP)
                byteParaEnviar = mapNumber ?? 0;
                console.log(`[DEBUG BLE] Enviando MAPA para ${tipo?.toUpperCase()} (MAC: ${deviceId}) - MapNumber: ${mapNumber} => Byte: ${byteParaEnviar}`);
                await writeByteToDevice(byteParaEnviar, deviceId);
            } else {
                // Piggyback espera bytes 20-26 (GtoP converte 0->20, 1->21, etc.)
                byteParaEnviar = (mapNumber === null || mapNumber === 0) ? 20 : GtoP(mapNumber);
                console.log(`[DEBUG BLE] Enviando MAPA para ${tipo?.toUpperCase()} (MAC: ${deviceId}) - MapNumber: ${mapNumber} => Bytes: [${byteParaEnviar}, 0]`);
                // Para Piggyback, enviamos 2 bytes como na referência C# [byte, 0]
                await writeBytesToDevice([byteParaEnviar, 0], deviceId);
            }

            return true;
        } catch (error) {
            console.error(`[DEBUG BLE] Falha ao enviar MAPA para ${tipo?.toUpperCase()} (MAC: ${deviceId}):`, error);
            return false;
        }
    }, [isConnected, writeByteToDevice, writeBytesToDevice, encontrarDispositivoBLE]);

    const carregarModosLocais = useCallback(async () => {
        try {
            const [pedalchipMap, piggybackMap, modo, setup] = await Promise.all([
                AsyncStorage.getItem(STORAGE_KEYS.PEDALCHIP_MAP),
                AsyncStorage.getItem(STORAGE_KEYS.PIGGYBACK_MAP),
                AsyncStorage.getItem(STORAGE_KEYS.MODO_SELECIONADO),
                AsyncStorage.getItem(STORAGE_KEYS.SETUP_SELECIONADO),
            ]);
            const modoCarregado = modo !== null && modo !== 'null' ? modo : null;

            // Dados persistidos por versões anteriores podem conter um mapa comum
            // e um modo especial ao mesmo tempo. O modo especial tem precedência.
            if (modoCarregado) {
                setPedalchipSelecionado(null);
                if (pedalchipMap !== null && pedalchipMap !== 'null') {
                    await AsyncStorage.setItem(STORAGE_KEYS.PEDALCHIP_MAP, 'null');
                }
            } else if (pedalchipMap !== null) {
                setPedalchipSelecionado(pedalchipMap === 'null' ? null : pedalchipMap);
            }
            if (piggybackMap !== null) setPiggybackSelecionado(piggybackMap === 'null' ? null : piggybackMap);
            setModoSelecionado(modoCarregado);
            if (setup !== null) setSetupSelecionado(setup === 'null' ? null : parseInt(setup));
        } catch (error) {
            console.error('Erro ao carregar modos locais:', error);
        } finally {
            setModosCarregados(true);
        }
    }, []);

    const salvarPedalchipMap = async (map: string | null) => {
        if (!encontrarDispositivoBLE('pedalchip')) return;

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
        if (!encontrarDispositivoBLE('piggyback')) return;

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
        if (!encontrarDispositivoBLE('pedalchip')) return;

        try {
            await AsyncStorage.setItem(STORAGE_KEYS.MODO_SELECIONADO, modo ?? 'null');
            setModoSelecionado(modo);
            if (modo) {
                await AsyncStorage.setItem(STORAGE_KEYS.PEDALCHIP_MAP, 'null');
                setPedalchipSelecionado(null);

                const deviceId = encontrarDispositivoBLE('pedalchip');
                if (deviceId) {
                    const byteModo = MODO_STRING_TO_BYTE[modo];
                    if (byteModo !== undefined) {
                        console.log(`[DEBUG BLE] Enviando MODO para PEDALCHIP (MAC: ${deviceId}) - Modo: ${modo} => Byte: ${byteModo}`);
                        await writeByteToDevice(byteModo, deviceId);
                    }
                } else {
                    console.log(`[DEBUG BLE] Tentativa de enviar MODO para PEDALCHIP falhou. Dispositivo não encontrado entre os conectados.`);
                }
            } else {
                await enviarComandoMapa(null, 'pedalchip');
            }
        } catch (error) {
            console.error('[DEBUG BLE] Erro ao salvar modo selecionado:', error);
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
        if (isConnected) {
            // Pequeno delay para garantir que a conexão está estável
            const timer = setTimeout(() => {
                console.log('🔄 Solicitando leitura inicial de mapas...');
                lerTodosMapas();
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [isConnected, lerTodosMapas]);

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
        console.log(`[DEBUG SETUP] Aplicando setup:`, favorito);
        if (favorito) {
            const mapPedalchip = favorito.pedalChip > 0 && favorito.pedalChip <= 6 ? `MAP${favorito.pedalChip}` : null;
            const mapPiggyback = favorito.piggyBack > 0 ? `MAP${favorito.piggyBack}` : null;
            const modoEspecialPedalchip =
                favorito.pedalChip === 7 ? 'eco' :
                favorito.pedalChip === 8 ? 'Valet' : null;
                
            if (encontrarDispositivoBLE('pedalchip')) {
                await salvarPedalchipMap(mapPedalchip);

                // Pausa de 300ms para evitar sobrecarga no buffer BLE
                await new Promise(r => setTimeout(r, 300));

                if (modoEspecialPedalchip) {
                    await salvarModoSelecionado(modoEspecialPedalchip);
                    // Pausa adicional se disparou outro comando
                    await new Promise(r => setTimeout(r, 300));
                }
            }

            if (encontrarDispositivoBLE('piggyback')) {
                await salvarPiggybackMap(mapPiggyback);
            }
        }
    };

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

    const handleInfoPress = () => {
        if (dispositivoSelecionado === "pedalchip") {
            router.push("/(SignIn)/(Configuracoes)/(Manual)/pedalchip" as any);
        } else if (dispositivoSelecionado === "piggyback") {
            router.push("/(SignIn)/(Configuracoes)/(Manual)/piggyback" as any);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-tork-bg-light dark:bg-tork-bg-dark">
            <Header 
                titulo={t('Painel De Controle')} 
                botaoEsquerda="menu" 
                showInfoButton 
                onMenuPress={() => setSidebarVisible(true)}
                onInfoPress={handleInfoPress}
            />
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
                                            ? dispositivoSelecionado === "pedalchip" 
                                                ? "Pedal Chip" 
                                                : "Piggyback"
                                            : carroNome
                                        }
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
                                    const isAnyDeviceConnected = !!encontrarDispositivoBLE("pedalchip") || !!encontrarDispositivoBLE("piggyback");
                                    return (
                                        <TouchableOpacity
                                            key={setup.id}
                                            onPress={() => handleSetupPress(setup.id)}
                                            activeOpacity={0.7}
                                            disabled={!isAnyDeviceConnected}
                                            className={`px-4 py-2 rounded-full mx-0.5 ${isSelected ? 'bg-tork-red' : 'bg-transparent'} ${!isAnyDeviceConnected ? 'opacity-50' : ''}`}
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
                                const isOffSelected = dispositivoSelecionado === "pedalchip"
                                    ? pedalchipSelecionado === null && modoSelecionado === null
                                    : dispositivoSelecionado === "piggyback"
                                        ? piggybackSelecionado === null
                                        : false;
                                const isSelectedDeviceConnected = !!encontrarDispositivoBLE(dispositivoSelecionado);
                                return (
                                    <BotaoPadrao
                                        onPress={() => {
                                            if (dispositivoSelecionado === "pedalchip") salvarPedalchipMap(null);
                                            else if (dispositivoSelecionado === "piggyback") salvarPiggybackMap(null);
                                        }}
                                        disabled={!isSelectedDeviceConnected}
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
                                const isSelectedDeviceConnected = !!encontrarDispositivoBLE(dispositivoSelecionado);
                                return (
                                    <View key={map} className="w-[48%] h-14 mb-3">
                                        <BotaoPadrao
                                            onPress={() => {
                                                if (dispositivoSelecionado === "pedalchip") salvarPedalchipMap(map);
                                                else if (dispositivoSelecionado === "piggyback") salvarPiggybackMap(map);
                                            }}
                                            disabled={!isSelectedDeviceConnected}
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
                                <ModosBar 
                                    modos={modos} 
                                    modoSelecionado={modoSelecionado} 
                                    onModoPress={handleModoPress} 
                                    disabled={!encontrarDispositivoBLE("pedalchip")}
                                    transitionDuration={220}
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
            <PopUpBlock
                isVisible={showAutoConnectPopup && !!dispositivoAtual}
                toggleModal={cancelarAutoConexao}
                textoPrincipal={
                    dispositivoAtual
                        ? t('Dispositivo encontrado: ') + (dispositivoAtual.nome ?? t('Sem nome')) +
                          (dispositivosEncontrados.length > 1
                              ? ` (${indiceDispositivoAtual + 1}/${dispositivosEncontrados.length}). `
                              : '. ') +
                          t('Deseja conectar automaticamente?')
                        : ''
                }
                botaoTexto={indiceDispositivoAtual + 1 < dispositivosEncontrados.length ? t("Pular") : t("Não")}
                botaoDoisTexto={isAutoConnecting ? t("Conectando...") : t("Conectar")}
                onPress={cancelarAutoConexao}
                onPressDois={confirmarAutoConexao}
            />
        </SafeAreaView>
    );
}
