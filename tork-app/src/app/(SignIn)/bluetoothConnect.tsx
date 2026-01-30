import BotaoPadrao from "@/src/components/BotaoPadrao";
import Header from "@/src/components/Header";
import useBLE from "@/src/hooks/useBLE";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useRouter } from "expo-router";
import { useState, useEffect, useCallback, useMemo } from "react";
import { 
  View, 
  Text, 
  Alert, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  ScrollView,
  RefreshControl 
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { State } from "react-native-ble-plx";
import { CheckCircle, Bluetooth, Users, Wifi } from "lucide-react-native";

export default function BluetoothConnection() {
  const { theme = "light" } = useAppTheme();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const isDark = theme === "dark";
  
  const {
    allDevices,
    connectedDevices, // Array de ConnectedDeviceInfo { device, services, isReady }
    isScanning,
    bluetoothState,
    scanForDevices,
    stopScanning,
    connectToDevice,
    disconnectFromDevice,
  } = useBLE();

  // ==========================================
  // HELPERS E COMPUTED STATES
  // ==========================================

  // Função para atualizar a lista de dispositivos
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (bluetoothState === State.PoweredOn && !isScanning) {
      await scanForDevices();
    }
    setRefreshing(false);
  }, [bluetoothState, isScanning, scanForDevices]);

  // Verifica se um dispositivo específico está na lista de conectados
  const isDeviceConnected = useCallback((deviceId: string) => {
    return connectedDevices.some(info => info.device.id === deviceId);
  }, [connectedDevices]);

  // Contagem de dispositivos prontos (com serviços descobertos)
  const readyDevicesCount = useMemo(() => {
    return connectedDevices.filter(info => info.isReady).length;
  }, [connectedDevices]);

  // Flag se há pelo menos um pronto
  const hasReadyDevicesFlag = readyDevicesCount > 0;

  // ==========================================
  // HANDLERS
  // ==========================================

  const handleScan = useCallback(() => {
    if (isScanning) {
      stopScanning();
    } else {
      scanForDevices();
    }
  }, [isScanning, scanForDevices, stopScanning]);

  const handleConnect = useCallback(async (device: any) => {
    // 1. Verificação rápida
    if (isDeviceConnected(device.id)) {
      Alert.alert("ℹ️ Já Conectado", "Este dispositivo já está conectado.");
      return;
    }

    try {
      setConnectingId(device.id);
      
      // 2. Conectar (O hook useBLE agora gerencia timeout e descoberta de serviços)
      await connectToDevice(device);
      
      // O feedback de sucesso vem visualmente quando o dispositivo entra na lista de 'connectedDevices'
      
    } catch (error: any) {
      console.error("❌ Conexão falhou na UI:", error);
      const errorMessage = error?.message || "Erro desconhecido";
      
      Alert.alert(
        "❌ Falha na Conexão", 
        `${errorMessage}\n\nDica: Verifique se o dispositivo está ligado e próximo.`
      );
    } finally {
      setConnectingId(null);
    }
  }, [connectToDevice, isDeviceConnected]);

  const handleDisconnect = useCallback(async (deviceId?: string) => {
    try {
      await disconnectFromDevice(deviceId);
      
      if (deviceId) {
        // Feedback opcional, pois a lista atualiza automaticamente
        // Alert.alert("Desconectado", "Dispositivo desconectado."); 
      } else {
        Alert.alert("Desconectado", "Todos os dispositivos foram desconectados.");
      }
    } catch (error) {
      Alert.alert("❌ Erro", "Falha ao desconectar.");
    }
  }, [disconnectFromDevice]);

  const handleDisconnectSpecific = useCallback((device: any) => {
    Alert.alert(
      "Desconectar Dispositivo",
      `Deseja desconectar ${device.name || "este dispositivo"}?`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Desconectar", 
          style: "destructive",
          onPress: () => handleDisconnect(device.id)
        }
      ]
    );
  }, [handleDisconnect]);

  // ==========================================
  // HELPERS DE UI (CORES E TEXTOS)
  // ==========================================

  const getBluetoothStatusColor = useCallback(() => {
    switch (bluetoothState) {
      case State.PoweredOn: return isDark ? "bg-green-600" : "bg-green-500";
      case State.PoweredOff: return isDark ? "bg-red-600" : "bg-red-500";
      case State.Unauthorized: return isDark ? "bg-yellow-600" : "bg-yellow-500";
      default: return isDark ? "bg-gray-600" : "bg-gray-500";
    }
  }, [bluetoothState, isDark]);

  const getBluetoothStatusText = useCallback(() => {
    switch (bluetoothState) {
      case State.PoweredOn: return "Bluetooth LIGADO";
      case State.PoweredOff: return "Bluetooth DESLIGADO";
      case State.Unauthorized: return "Não Autorizado";
      case State.Unknown: return "Verificando...";
      default: return "Estado Desconhecido";
    }
  }, [bluetoothState]);

  // ==========================================
  // RENDER COMPONENTS
  // ==========================================

  // Item da lista de SCAN
  const renderScannedDevice = useCallback(({ item }: { item: any }) => {
    const isConnected = isDeviceConnected(item.id);
    const isConnectingThis = connectingId === item.id;
    
    // Se estiver conectado, pegamos a info completa para saber se está "Ready"
    const connectedInfo = connectedDevices.find(d => d.device.id === item.id);
    const isReady = connectedInfo?.isReady;

    return (
      <TouchableOpacity
        className={`
          mb-3 rounded-lg p-4 flex-row items-center justify-between
          ${isDark ? "bg-gray-800" : "bg-white"}
          ${isConnected ? "border-l-4 border-green-500" : "border-l-4 border-blue-400"}
          shadow-sm active:opacity-80
        `}
        onPress={() => isConnected ? handleDisconnectSpecific(item) : handleConnect(item)}
        disabled={isConnectingThis || (bluetoothState !== State.PoweredOn)}
      >
        <View className="flex-1 flex-row items-center">
          <View className={`p-2 rounded-full mr-3 ${isConnected ? "bg-green-100 dark:bg-green-900/30" : "bg-blue-100 dark:bg-blue-900/30"}`}>
            <Bluetooth 
              size={18} 
              color={isConnected ? (isDark ? "#10b981" : "#059669") : (isDark ? "#93c5fd" : "#3b82f6")} 
            />
          </View>
          <View className="flex-1">
            <Text
              className={`
                text-lg font-semibold mb-1
                ${isDark ? "text-gray-100" : "text-gray-800"}
              `}
              numberOfLines={1}
            >
              {item.name || "Dispositivo Desconhecido"}
              {isReady && " ✓"}
            </Text>
            <Text
              className={`
                text-xs
                ${isConnected ? (isDark ? "text-green-400" : "text-green-600") : (isDark ? "text-gray-400" : "text-gray-600")}
              `}
            >
              {item.rssi ? `Sinal: ${item.rssi} dBm • ` : ""}
              {isConnectingThis ? "Conectando..." : isConnected ? (isReady ? "Pronto para uso" : "Configurando...") : "Disponível"}
            </Text>
          </View>
        </View>
        
        <View>
          {isConnectingThis ? (
            <ActivityIndicator
              size="small"
              color={isDark ? "#3b82f6" : "#2563eb"}
            />
          ) : isConnected ? (
            <TouchableOpacity
              onPress={() => handleDisconnectSpecific(item)}
              className="px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/30"
            >
              <Text className="text-red-600 dark:text-red-400 text-xs font-medium">
                Desconectar
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  }, [bluetoothState, connectingId, connectedDevices, handleConnect, handleDisconnectSpecific, isDark, isDeviceConnected]);

  // Seção horizontal de dispositivos JÁ CONECTADOS
  const ConnectedDevicesSection = useCallback(() => {
    if (connectedDevices.length === 0) return null;

    return (
      <View className="mb-6">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Users size={20} color={isDark ? "#10b981" : "#059669"} className="mr-2" />
            <Text
              className={`
                text-lg font-semibold
                ${isDark ? "text-gray-100" : "text-gray-800"}
              `}
            >
              Dispositivos Conectados
            </Text>
          </View>
          <View className={`px-3 py-1 rounded-full ${isDark ? "bg-green-900/30" : "bg-green-100"}`}>
            <Text className={`text-sm font-medium ${isDark ? "text-green-400" : "text-green-700"}`}>
              {connectedDevices.length}
            </Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
          {connectedDevices.map((info, index) => {
            const isDeviceReady = info.isReady;
            const deviceName = info.device.name?.replace("G PEDAL B", "Pedal") || `Dispositivo ${index + 1}`;
            
            return (
              <View
                key={info.device.id}
                className={`
                  mr-3 p-3 rounded-lg min-w-[150px]
                  ${isDark ? "bg-gray-800" : "bg-white"}
                  ${isDeviceReady ? "border border-green-500/50" : "border border-yellow-500/30"}
                `}
              >
                <View className="flex-row items-center mb-2">
                  <View className={`p-1 rounded-full mr-2 ${isDeviceReady ? "bg-green-100 dark:bg-green-900/30" : "bg-yellow-100 dark:bg-yellow-900/30"}`}>
                    <Wifi size={14} color={isDeviceReady ? (isDark ? "#10b981" : "#059669") : (isDark ? "#fbbf24" : "#d97706")} />
                  </View>
                  <Text
                    className={`font-medium ${isDark ? "text-gray-100" : "text-gray-800"}`}
                    numberOfLines={1}
                  >
                    {deviceName}
                    {isDeviceReady && " ✓"}
                  </Text>
                </View>
                <Text className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"} mb-1`}>
                  {isDeviceReady ? "Pronto" : "Sincronizando..."}
                </Text>
                <Text className={`text-xs ${isDark ? "text-gray-500" : "text-gray-500"} mb-2`}>
                  ID: {info.device.id.substring(0, 8)}...
                </Text>
                <TouchableOpacity
                  onPress={() => handleDisconnectSpecific(info.device)}
                  className="mt-1 px-2 py-1 rounded bg-red-100 dark:bg-red-900/30"
                >
                  <Text className="text-red-600 dark:text-red-400 text-xs text-center">
                    Desconectar
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>

        {connectedDevices.length > 1 && (
          <TouchableOpacity
            onPress={() => handleDisconnect()}
            className="mt-2 p-2 rounded-lg bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
          >
            <Text className="text-red-600 dark:text-red-400 text-sm text-center font-medium">
              🗑️ Desconectar Todos
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }, [connectedDevices, handleDisconnect, handleDisconnectSpecific, isDark]);

  return (
    <SafeAreaView
      className={`flex-1 ${isDark ? "bg-gray-900" : "bg-gray-50"}`}
      key={theme}
    >
      <Header titulo="Conectar Bluetooth" botaoEsquerda="back" />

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
        {/* Status do Bluetooth */}
        <View className="mb-6">
          <View
            className={`
              px-4 py-3 rounded-full self-center flex-row items-center justify-between
              ${getBluetoothStatusColor()}
            `}
          >
            <View className="flex-row items-center">
              <Bluetooth size={16} color="#fff" className="mr-2" />
              <Text className="text-white font-semibold text-sm">
                {getBluetoothStatusText()}
              </Text>
            </View>
            
            {bluetoothState === State.Unknown && (
              <ActivityIndicator size="small" color="#fff" className="ml-2" />
            )}
          </View>
          
          {bluetoothState === State.PoweredOff && (
            <Text className={`text-xs mt-2 text-center ${isDark ? "text-gray-400" : "text-gray-600"}`}>
              ⚠️ Ligue o Bluetooth nas configurações do seu dispositivo
            </Text>
          )}
        </View>

        {/* Seção de Dispositivos Conectados */}
        <ConnectedDevicesSection />

        {/* ======================================================= */}
        {/* ÁREA DE SUCESSO / CONTINUAR */}
        {/* ======================================================= */}
        {connectedDevices.length > 0 && hasReadyDevicesFlag ? (
          <View
            className={`
              rounded-xl p-6 mb-6
              ${isDark ? "bg-gray-800" : "bg-white"}
              shadow-lg
            `}
          >
            <View className="items-center mb-4">
              <CheckCircle size={64} color={isDark ? "#10b981" : "#059669"} />
            </View>
            
            <Text
              className={`
                text-xl font-bold mb-4 text-center
                ${isDark ? "text-gray-100" : "text-gray-800"}
              `}
            >
              ✅ Pronto para usar!
            </Text>
            
            <Text
              className={`
                text-base mb-6 text-center
                ${isDark ? "text-gray-300" : "text-gray-600"}
              `}
            >
              {readyDevicesCount === 1 
                ? `${connectedDevices.find(d => d.isReady)?.device.name || "Um dispositivo"} conectado e pronto.`
                : `${readyDevicesCount} dispositivos conectados e prontos.`
              }
            </Text>

            {/* Botão para ir ao aplicativo */}
            <View className="h-12 mb-4">
              <BotaoPadrao
                onPress={() => router.back()}
                varianteBackgroundLight="red"
                varianteBackgroundDark="red"
                varianteTextColor="white"
                varianteFonte="saira-medium"
              >
                🚀 Continuar para o Aplicativo
              </BotaoPadrao>
            </View>

            {/* Botão para continuar buscando mais dispositivos */}
            <TouchableOpacity
              onPress={() => {
                  // Apenas rola para baixo ou foca na lista, mas aqui deixamos o usuário ver a lista abaixo
                  Alert.alert("Dica", "Você pode conectar mais dispositivos na lista abaixo.");
              }}
              className="p-3"
            >
              <Text className={`text-center font-medium ${isDark ? "text-blue-400" : "text-blue-600"}`}>
                ➕ Conectar outro dispositivo
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Botão de Scan (Só aparece se não tiver todos prontos ou se o usuário quiser) */}
            <TouchableOpacity
              className={`
                py-4 rounded-xl mb-6 items-center justify-center flex-row gap-3
                ${
                  isScanning
                    ? "bg-red-500"
                    : bluetoothState === State.PoweredOn
                    ? (isDark ? "bg-blue-600" : "bg-blue-500")
                    : (isDark ? "bg-gray-700" : "bg-gray-400")
                }
                shadow-lg active:opacity-90
              `}
              onPress={handleScan}
              disabled={bluetoothState !== State.PoweredOn || connectingId !== null}
            >
              {isScanning ? (
                <>
                  <ActivityIndicator color="#fff" />
                  <Text className="text-white font-semibold text-base">
                    Parar Busca
                  </Text>
                </>
              ) : (
                <>
                  <Bluetooth size={20} color="#fff" />
                  <Text className="text-white font-semibold text-base">
                    {bluetoothState === State.PoweredOn
                      ? "Buscar Dispositivos Bluetooth"
                      : "Bluetooth Desligado"}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* Mensagem se Bluetooth estiver desligado */}
            {bluetoothState === State.PoweredOff && (
              <View className="mb-6 p-4 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
                <Text className="text-yellow-800 dark:text-yellow-300 text-center font-medium">
                  ⚠️ Para conectar dispositivos, ligue o Bluetooth nas configurações do seu celular.
                </Text>
              </View>
            )}

            {/* Container da Lista de Dispositivos */}
            <View
              className={`
                flex-1 rounded-xl p-5 mb-6
                ${isDark ? "bg-gray-800" : "bg-white"}
                shadow-sm
              `}
            >
              <View className="flex-row items-center justify-between mb-4">
                <Text
                  className={`
                    text-lg font-semibold
                    ${isDark ? "text-gray-100" : "text-gray-800"}
                  `}
                >
                  Dispositivos Encontrados
                </Text>
                <View className={`px-3 py-1 rounded-full ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                  <Text className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                    {allDevices.length}
                  </Text>
                </View>
              </View>

              {allDevices.length > 0 ? (
                <FlatList
                  data={allDevices}
                  renderItem={renderScannedDevice}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  nestedScrollEnabled={true}
                  contentContainerStyle={{ paddingBottom: 8 }}
                />
              ) : (
                <View className="py-12 items-center">
                  <Bluetooth size={48} color={isDark ? "#4b5563" : "#9ca3af"} className="mb-4" />
                  <Text
                    className={`
                      text-center text-base mb-2
                      ${isDark ? "text-gray-400" : "text-gray-600"}
                    `}
                  >
                    {isScanning
                      ? "Buscando dispositivos Bluetooth próximos..."
                      : bluetoothState === State.PoweredOn
                      ? "Nenhum dispositivo encontrado"
                      : "Ligue o Bluetooth para procurar dispositivos"}
                  </Text>
                  
                  {!isScanning && bluetoothState === State.PoweredOn && (
                    <TouchableOpacity
                      onPress={handleScan}
                      className={`mt-4 px-4 py-2 rounded-full ${isDark ? "bg-blue-600" : "bg-blue-500"}`}
                    >
                      <Text className="text-white font-medium">
                        🔄 Tentar Novamente
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>

            {/* Dica para dispositivos */}
            {bluetoothState === State.PoweredOn && (
              <View className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 mb-6">
                <Text className="text-blue-800 dark:text-blue-300 font-medium mb-1">
                  💡 Dica Importante
                </Text>
                <Text className="text-blue-700 dark:text-blue-400 text-sm">
                  Para conectar corretamente:
                </Text>
                <Text className="text-blue-600 dark:text-blue-500 text-xs mt-1">
                  1. O dispositivo deve estar ligado e próximo{"\n"}
                  2. Não estar conectado a outro celular{"\n"}
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}