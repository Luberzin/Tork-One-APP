import BotaoPadrao from "@/src/components/BotaoPadrao";
import Header from "@/src/components/Header";
import { useBLEContext } from "@/src/context/BLEContext";
import { useColorScheme } from "nativewind";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { State } from "react-native-ble-plx";
import { Bluetooth, Users, Wifi, Link, Unlink } from "lucide-react-native";
import { t } from "i18next";
import api from "@/services/axios";
import PopUp from "@/src/components/Popups/popup";
import { useCarroSelecionado } from "@/src/context/carroSelecionadoContext";
import {
  identifyDeviceType,
  isSupportedDevice,
  getDeviceTypeLabel,
  DeviceType,
  BLEDeviceRaw,
} from "@/utils/deviceIdentifier"; // ajuste o caminho conforme seu projeto

// ─────────────────────────────────────────────────────────────────────────────
// TIPOS LOCAIS
// ─────────────────────────────────────────────────────────────────────────────

interface DispositivoSalvo {
  tipo: DeviceType;
  id: string;
  nome: string | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTE
// ─────────────────────────────────────────────────────────────────────────────

export default function SaveBluetoothConnection() {
  const { colorScheme } = useColorScheme();
  const theme = colorScheme ?? "light";
  const { id_carro } = useLocalSearchParams();
  const [refreshing, setRefreshing] = useState(false);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [linkingId, setLinkingId] = useState<string | null>(null);
  const [dispositivosVinculados, setDispositivosVinculados] = useState<DispositivoSalvo[]>([]);
  const autoConnectTriedRef = useRef(false);

  // States para o PopUp simples
  const [popupVisible, setPopupVisible] = useState(false);
  const [popupTexto, setPopupTexto] = useState("");

  const showPopup = (texto: string) => {
    setPopupTexto(texto);
    setPopupVisible(true);
  };

  const handleClosePopup = () => {
    setPopupVisible(false);
  };

  // States para o PopUp de Desconexão
  const [popupDisconnectVisible, setPopupDisconnectVisible] = useState(false);
  const [deviceToDisconnect, setDeviceToDisconnect] = useState<any>(null);

  const isDark = theme === "dark";

  const { carroSelecionado, selecionarCarro } = useCarroSelecionado();

  const {
    allDevices,
    connectedDevices,
    isScanning,
    bluetoothState,
    scanForDevices,
    stopScanning,
    connectToDevice,
    disconnectFromDevice,
    recuperarDispositivosJaConectados,
    isDeviceConnected,
  } = useBLEContext();

  // ── Auto-reconexão aos dispositivos salvos ──────────────────────────────────

  // ==========================================
  // 1. RECUPERAÇÃO DE ESTADO AO ENTRAR
  // ==========================================
  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      if (bluetoothState === State.PoweredOn) {
        
        // 1. Autoconnect se houver id_carro
        const carId = Array.isArray(id_carro) ? id_carro[0] : id_carro;
        if (carId && !autoConnectTriedRef.current) {
          autoConnectTriedRef.current = true; // marca imediatamente para não repetir se o useEffect rodar novamente por acidente
          try {
            const response = await api.get(`/carro/${carId}/dispositivos-salvos`);
            const dispositivosSalvos: DispositivoSalvo[] = response?.data?.dispositivos ?? [];
            setDispositivosVinculados(dispositivosSalvos);

            for (const dispositivo of dispositivosSalvos) {
              if (!isMounted) break;
              if (!dispositivo?.id || isDeviceConnected(dispositivo.id)) continue;
              
              try {
                await connectToDevice({
                  id: dispositivo.id,
                  name: dispositivo.nome ?? null,
                  rssi: null,
                });
              } catch (error) {
                console.warn("Falha ao reconectar dispositivo salvo:", dispositivo.id, error);
              }
            }
          } catch (error) {
            console.error("Erro ao buscar dispositivos salvos:", error);
          }
        }

        // 2. Inicia o scan automaticamente para achar novos (se não estiver escaneando)
        if (!isScanning && isMounted) {
          scanForDevices();
        }
      }
    };

    const timeout = setTimeout(init, 2000);

    return () => {
      isMounted = false;
      clearTimeout(timeout);
      stopScanning();
    };
  }, [bluetoothState]);

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const carId = Array.isArray(id_carro) ? id_carro[0] : id_carro;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (bluetoothState === State.PoweredOn) {
      await recuperarDispositivosJaConectados();
      stopScanning();
      setTimeout(() => scanForDevices(), 1000);
    }
    setRefreshing(false);
  }, [bluetoothState, recuperarDispositivosJaConectados, scanForDevices, stopScanning]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleScan = useCallback(() => {
    isScanning ? stopScanning() : scanForDevices();
  }, [isScanning, scanForDevices, stopScanning]);

  const handleConnect = useCallback(async (device: any) => {
    if (isDeviceConnected(device.id)) return;
    try {
      setConnectingId(device.id);
      await connectToDevice(device);
    } catch (error: any) {
      console.error("Conexão falhou:", error);
      showPopup(t('Não foi possível finalizar a conexão.'));
    } finally {
      setConnectingId(null);
    }
  }, [connectToDevice, isDeviceConnected]);

  const handleDisconnectSpecific = useCallback((device: any) => {
    setDeviceToDisconnect(device);
    setPopupDisconnectVisible(true);
  }, []);

  const confirmDisconnect = useCallback(async () => {
    setPopupDisconnectVisible(false);
    const device = deviceToDisconnect;
    if (!device) return;

    if (carId) {
      // Identifica o tipo para desvincular o campo correto no banco
      const deviceType = identifyDeviceType({ id: device.id, name: device.name });

      if (deviceType !== 'UNKNOWN') {
        try {
          await api.patch(`/carro/${carId}/desvincular-bluetooth`, {
            tipoDispositivo: deviceType,
          });
          const novaLista = dispositivosVinculados.filter(d => d.tipo !== deviceType);
          setDispositivosVinculados(novaLista);

          // Sincroniza o contexto global para a Home refletir a mudança
          if (carroSelecionado && String(carroSelecionado.id) === carId) {
            await selecionarCarro({
              ...carroSelecionado,
              dispositivos: novaLista,
            });
          }
        } catch (error) {
          console.error("Erro ao desvincular dispositivo:", error);
        }
      }
    }

    await disconnectFromDevice(device.id);
    setTimeout(() => scanForDevices(), 500);
    setDeviceToDisconnect(null);
  }, [carId, carroSelecionado, selecionarCarro, dispositivosVinculados, deviceToDisconnect, disconnectFromDevice, scanForDevices]);

  /**
   * Vincula o dispositivo ao carro.
   *
   * IDENTIFICAÇÃO CROSS-PLATFORM:
   * - O tipo é determinado pelo NOME do dispositivo (ex: "G PEDAL B" → G_PEDAL).
   * - Isso funciona tanto no Android quanto no iOS, onde o endereço MAC não está disponível.
   * - O "id" enviado para o backend será o MAC (Android) ou UUID Core BT (iOS).
   *   O backend salva o que receber — na reconexão futura, usa o mesmo id para conectar.
   */
  const handleLinkDevice = useCallback(async (deviceId: string, deviceName?: string | null) => {
    if (!carId) {
      showPopup(t('Carro não identificado para vinculação.'));
      return;
    }

    // Identifica o tipo pelo nome — funciona em Android e iOS
    const deviceType = identifyDeviceType({ id: deviceId, name: deviceName ?? null });

    if (deviceType === 'UNKNOWN') {
      showPopup(t('Não foi possível identificar o tipo deste dispositivo.\nVerifique se é um G Pedal B ou P Tork ONE BT.'));
      return;
    }

    try {
      setLinkingId(deviceId);

      const response = await api.patch(`/carro/${carId}/vincular-bluetooth`, {
        endereco: deviceId,
        nome: deviceName ?? undefined,
        tipoDispositivo: deviceType,  // ← campo novo — identifica qual coluna salvar
      });

      if (response.status === 200) {
        const novoDispositivo = { id: deviceId, nome: deviceName ?? null, tipo: deviceType as DeviceType };
        const novaLista = [...dispositivosVinculados, novoDispositivo];
        setDispositivosVinculados(novaLista);

        // Sincroniza o contexto global para a Home refletir a mudança
        if (carroSelecionado && String(carroSelecionado.id) === carId) {
          await selecionarCarro({
            ...carroSelecionado,
            dispositivos: novaLista,
          });
        }

        showPopup(`${getDeviceTypeLabel(deviceType)} ${t('vinculado ao carro com sucesso.')}`);
      }
    } catch (error) {
      console.error("Erro ao vincular dispositivo:", error);
      showPopup(t('Falha na comunicação com o servidor.'));
    } finally {
      setLinkingId(null);
    }
  }, [carId, carroSelecionado, selecionarCarro, dispositivosVinculados]);

  const handleUnlinkDevice = useCallback(async (deviceType: string) => {
    if (!carId) return;
    try {
      setLinkingId(`unlink-${deviceType}`);
      const response = await api.patch(`/carro/${carId}/desvincular-bluetooth`, {
        tipoDispositivo: deviceType,
      });
      if (response.status === 200) {
        const novaLista = dispositivosVinculados.filter(d => d.tipo !== deviceType);
        setDispositivosVinculados(novaLista);

        // Sincroniza o contexto global para a Home refletir a mudança
        if (carroSelecionado && String(carroSelecionado.id) === carId) {
          await selecionarCarro({
            ...carroSelecionado,
            dispositivos: novaLista,
          });
        }

        showPopup(t('Dispositivo desvinculado com sucesso.'));
      }
    } catch (error) {
      console.error("Erro ao desvincular dispositivo:", error);
      showPopup(t('Erro ao desvincular dispositivo.'));
    } finally {
      setLinkingId(null);
    }
  }, [carId, carroSelecionado, selecionarCarro, dispositivosVinculados]);

  // ── Render helpers ───────────────────────────────────────────────────────────

  const renderScannedDevice = useCallback(({ item }: { item: any }) => {
    if (isDeviceConnected(item.id)) return null;

    // Filtra somente dispositivos suportados na lista de busca
    if (!isSupportedDevice({ id: item.id, name: item.name })) return null;

    const isConnectingThis = connectingId === item.id;
    const deviceType = identifyDeviceType({ id: item.id, name: item.name });
    const typeLabel = getDeviceTypeLabel(deviceType);

    return (
      <TouchableOpacity
        className={`
          mb-3 rounded-lg p-4 flex-row items-center justify-between
          ${isDark ? "bg-gray-800" : "bg-white"}
          border-l-4 border-blue-400
          shadow-sm active:opacity-80
        `}
        onPress={() => handleConnect(item)}
        disabled={isConnectingThis || bluetoothState !== State.PoweredOn}
      >
        <View className="flex-1 flex-row items-center">
          <View className={`p-2 rounded-full mr-3 ${isDark ? "bg-blue-900/30" : "bg-blue-100"}`}>
            <Bluetooth size={18} color={isDark ? "#93c5fd" : "#3b82f6"} />
          </View>
          <View className="flex-1">
            <Text
              className={`text-base font-semibold ${isDark ? "text-gray-100" : "text-gray-800"}`}
              numberOfLines={1}
            >
              {item.name || "Dispositivo Sem Nome"}
            </Text>
            <Text className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
              {typeLabel} {item.rssi ? `· ${item.rssi} dBm` : ""}
            </Text>
          </View>
        </View>

        {isConnectingThis && (
          <ActivityIndicator size="small" color={isDark ? "#3b82f6" : "#2563eb"} />
        )}
      </TouchableOpacity>
    );
  }, [bluetoothState, connectingId, handleConnect, isDark, isDeviceConnected]);

  const ConnectedDevicesSection = useCallback(() => {
    if (connectedDevices.length === 0) return null;

    return (
      <View className="mb-6">
        <View className="flex-row items-center mb-3">
          <Users size={20} color={isDark ? "#10b981" : "#059669"} />
          <Text className={`ml-2 text-lg font-semibold ${isDark ? "text-gray-100" : "text-gray-800"}`}>
            {t('Conectados')} ({connectedDevices.length})
          </Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
          {connectedDevices.map((info, index) => {
            const isDeviceReady = info.isReady;
            const deviceName = info.device.name || `Dispositivo ${index + 1}`;
            const deviceType = identifyDeviceType({ id: info.device.id, name: info.device.name });
            const typeLabel = getDeviceTypeLabel(deviceType);

            return (
              <View
                key={info.device.id}
                className={`
                  mr-3 p-3 rounded-lg min-w-[180px]
                  ${isDark ? "bg-gray-800" : "bg-white"}
                  ${isDeviceReady ? "border border-green-500/50" : "border border-yellow-500/30"}
                `}
              >
                <View className="flex-row items-center mb-1">
                  <View className={`p-1 rounded-full mr-2 ${isDeviceReady ? "bg-green-100" : "bg-yellow-100"}`}>
                    <Wifi size={14} color={isDeviceReady ? "#059669" : "#d97706"} />
                  </View>
                  <Text
                    className={`font-medium text-sm flex-1 ${isDark ? "text-gray-100" : "text-gray-800"}`}
                    numberOfLines={1}
                  >
                    {deviceName}
                  </Text>
                </View>

                {/* Badge de tipo */}
                <Text className={`text-xs mb-1 ${isDark ? "text-blue-400" : "text-blue-600"}`}>
                  {typeLabel}
                </Text>

                <Text className={`text-xs mb-3 ${isDark ? "text-gray-500" : "text-gray-500"}`}>
                  {isDeviceReady ? t('Conectado e pronto') : t('Sincronizando...')}
                </Text>

                <View className="mt-auto gap-2">
                  {dispositivosVinculados.some(d => d.tipo === deviceType) ? (
                    <>
                      <View className={`px-2 py-2 rounded flex-row justify-center items-center bg-green-100 dark:bg-green-900/30`}>
                        <Link size={14} color={isDark ? "#10b981" : "#059669"} />
                        <Text className="ml-1 text-green-600 dark:text-green-400 text-xs font-bold">
                          {t('VINCULADO')}
                        </Text>
                      </View>
                      
                      <TouchableOpacity
                        onPress={() => handleUnlinkDevice(deviceType)}
                        disabled={linkingId === `unlink-${deviceType}`}
                        className="px-2 py-2 rounded bg-orange-100 dark:bg-orange-900/30 flex-row justify-center items-center"
                      >
                        {linkingId === `unlink-${deviceType}` ? (
                          <ActivityIndicator size="small" color={isDark ? "#f97316" : "#ea580c"} />
                        ) : (
                          <>
                            <Unlink size={14} color={isDark ? "#fb923c" : "#ea580c"} />
                            <Text className="ml-1 text-orange-600 dark:text-orange-500 text-xs font-bold">
                              {t('DESVINCULAR')}
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity
                      onPress={() => handleLinkDevice(info.device.id, info.device.name)}
                      disabled={linkingId === info.device.id || deviceType === 'UNKNOWN'}
                      className={`px-2 py-2 rounded flex-row justify-center items-center
                        ${deviceType === 'UNKNOWN'
                          ? 'bg-gray-200 dark:bg-gray-700'
                          : 'bg-blue-100 dark:bg-blue-900/30'
                        }`}
                    >
                      {linkingId === info.device.id ? (
                        <ActivityIndicator size="small" color={isDark ? "#3b82f6" : "#2563eb"} />
                      ) : (
                        <>
                          <Link size={14} color={isDark ? "#3b82f6" : "#2563eb"} />
                          <Text className="ml-1 text-blue-600 dark:text-blue-400 text-xs font-bold">
                            {t('VINCULAR')}
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    onPress={() => handleDisconnectSpecific(info.device)}
                    className="px-2 py-2 rounded bg-red-100 dark:bg-red-900/30 flex-row justify-center items-center"
                  >
                    <Unlink size={14} color={isDark ? "#f87171" : "#dc2626"} />
                    <Text className="ml-1 text-red-600 dark:text-red-400 text-xs font-bold">
                      {t('DESCONECTAR')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  }, [connectedDevices, handleDisconnectSpecific, handleLinkDevice, handleUnlinkDevice, isDark, linkingId, dispositivosVinculados]);

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView className={`flex-1 ${isDark ? "bg-gray-900" : "bg-gray-50"}`}>
      <Header titulo={t('Gerenciar dispositivos')} botaoEsquerda="back" />

      <ScrollView
        className="flex-1 p-4"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#3b82f6"]}
            tintColor={isDark ? "#93c5fd" : "#3b82f6"}
          />
        }
      >
        {/* Status */}
        {bluetoothState !== State.PoweredOn && (
          <View className="mb-4 items-center">
            <Text className="text-red-500 text-sm font-medium">
              {t('Bluetooth desligado ou sem permissão')}
            </Text>
          </View>
        )}

        {/* Dispositivos conectados */}
        <ConnectedDevicesSection />

        {/* Botão scan */}
        <TouchableOpacity
          className={`
            py-3 rounded-xl mb-4 items-center justify-center flex-row gap-2
            ${isScanning ? "bg-red-500" : isDark ? "bg-blue-600" : "bg-blue-500"}
            shadow-sm
          `}
          onPress={handleScan}
          disabled={bluetoothState !== State.PoweredOn}
        >
          {isScanning ? (
            <>
              <ActivityIndicator color="#fff" size="small" />
              <Text className="text-white font-semibold text-base">{t('Parar busca')}</Text>
            </>
          ) : (
            <>
              <Bluetooth size={20} color="#fff" />
              <Text className="text-white font-semibold text-base">{t('Buscar dispositivos')}</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Lista de dispositivos disponíveis */}
        <View className={`flex-1 rounded-xl p-4 mb-6 ${isDark ? "bg-gray-800" : "bg-white"}`}>
          <View className="flex-row items-center justify-between mb-4">
            <Text className={`text-base font-semibold ${isDark ? "text-gray-200" : "text-gray-700"}`}>
              {t('Disponíveis')}
            </Text>
            {isScanning && <ActivityIndicator size="small" color={isDark ? "#9ca3af" : "#6b7280"} />}
          </View>

          {allDevices.filter(d => !isDeviceConnected(d.id) && isSupportedDevice({ id: d.id, name: d.name })).length > 0 ? (
            <FlatList
              data={allDevices}
              renderItem={renderScannedDevice}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          ) : (
            <View className="py-8 items-center">
              <Text className={`text-center text-sm ${isDark ? "text-gray-500" : "text-gray-400"}`}>
                {isScanning ? t('Procurando...') : t('Nenhum dispositivo encontrado')}
              </Text>
            </View>
          )}
        </View>

        <View className="h-10" />
      </ScrollView>

      {/* PopUps */}
      <PopUp
        isVisible={popupVisible}
        toggleModal={handleClosePopup}
        textoPrincipal={popupTexto}
        botaoTexto="OK"
        onPress={handleClosePopup}
      />

      <PopUp
        isVisible={popupDisconnectVisible}
        toggleModal={() => setPopupDisconnectVisible(false)}
        textoPrincipal={`Deseja desconectar ${deviceToDisconnect?.name || "o dispositivo"}?`}
        botaoTexto={t('Não')}
        botaoDoisTexto={t('Sim, desejo')}
        onPress={() => setPopupDisconnectVisible(false)}
        onPressDois={confirmDisconnect}
        botaoVariante="black"
        botaoDoisVariante="red"
      />
    </SafeAreaView>
  );
}