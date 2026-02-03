import BotaoPadrao from "@/src/components/BotaoPadrao";
import Header from "@/src/components/Header";
import { useBLEContext } from "@/src/context/bleContext";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useRouter } from "expo-router";
import { useState, useEffect, useCallback } from "react";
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
import { Bluetooth, Users, Wifi, RefreshCw } from "lucide-react-native";

export default function BluetoothConnection() {
  const { theme = "light" } = useAppTheme();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  
  const isDark = theme === "dark";
  
  // Usar o contexto BLE em vez do hook diretamente
  const {
    allDevices,
    connectedDevices,
    isConnected,
    isScanning,
    bluetoothState,
    connectionStatus,
    autoReconnect,
    scanForDevices,
    stopScanning,
    connectToDevice,
    disconnectFromDevice,
    recuperarDispositivosJaConectados,
    isDeviceConnected,
    setAutoReconnect,
    tryReconnect,
  } = useBLEContext();

  // ==========================================
  // 1. RECUPERAÇÃO DE ESTADO AO ENTRAR
  // ==========================================
  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      if (bluetoothState === State.PoweredOn) {
        // Tenta recuperar dispositivos que o sistema operacional diz que já estão conectados
        await recuperarDispositivosJaConectados();

        // Inicia o scan automaticamente para achar novos (se não estiver escaneando)
        if (!isScanning && isMounted) {
          scanForDevices();
        }
      }
    };

    init();

    return () => {
      isMounted = false;
      stopScanning();
    };
  }, [bluetoothState]); 

  // ==========================================
  // HELPERS
  // ==========================================

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (bluetoothState === State.PoweredOn) {
      await recuperarDispositivosJaConectados();
      stopScanning();
      setTimeout(() => scanForDevices(), 1000);
    }
    setRefreshing(false);
  }, [bluetoothState, scanForDevices, stopScanning, recuperarDispositivosJaConectados]);

  // Usar a função do contexto para verificar conexão (já não precisa mais da local)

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
    // Evita conectar se já estiver na lista
    if (isDeviceConnected(device.id)) return;

    try {
      setConnectingId(device.id);
      
      // Tenta conectar. O Hook deve cuidar de adicionar ao array 'connectedDevices'
      await connectToDevice(device);
      
      // UX: Não exibimos alerta de sucesso.
      // O dispositivo simplesmente sai da lista de busca e aparece na lista de conectados acima.
      
    } catch (error: any) {
      console.error("❌ Conexão falhou:", error);
      Alert.alert("Falha", "Não foi possível finalizar a conexão.");
    } finally {
      setConnectingId(null);
    }
  }, [connectToDevice, isDeviceConnected]);

  const handleDisconnectSpecific = useCallback((device: any) => {
    Alert.alert(
      "Desconectar",
      `Deseja desconectar ${device.name || "o dispositivo"}?`,
      [
        { text: "Não", style: "cancel" },
        { 
          text: "Sim", 
          style: "destructive",
          onPress: async () => {
             await disconnectFromDevice(device.id);
             // Opcional: Recarregar o scan após desconectar para ele reaparecer na lista de baixo
             setTimeout(() => scanForDevices(), 500);
          }
        }
      ]
    );
  }, [disconnectFromDevice, scanForDevices]);

  // ==========================================
  // UI HELPERS
  // ==========================================

  const getBluetoothStatusColor = useCallback(() => {
    switch (bluetoothState) {
      case State.PoweredOn: return isDark ? "bg-green-600" : "bg-green-500";
      case State.PoweredOff: return isDark ? "bg-red-600" : "bg-red-500";
      default: return isDark ? "bg-gray-600" : "bg-gray-500";
    }
  }, [bluetoothState, isDark]);

  // ==========================================
  // RENDER COMPONENTS
  // ==========================================

  const renderScannedDevice = useCallback(({ item }: { item: any }) => {
    // Se já estiver conectado, NÃO mostre na lista de busca
    if (isDeviceConnected(item.id)) return null;

    const isConnectingThis = connectingId === item.id;

    return (
      <TouchableOpacity
        className={`
          mb-3 rounded-lg p-4 flex-row items-center justify-between
          ${isDark ? "bg-gray-800" : "bg-white"}
          border-l-4 border-blue-400
          shadow-sm active:opacity-80
        `}
        onPress={() => handleConnect(item)}
        disabled={isConnectingThis || (bluetoothState !== State.PoweredOn)}
      >
        <View className="flex-1 flex-row items-center">
          <View className={`p-2 rounded-full mr-3 ${isDark ? "bg-blue-900/30" : "bg-blue-100"}`}>
            <Bluetooth size={18} color={isDark ? "#93c5fd" : "#3b82f6"} />
          </View>
          <View className="flex-1">
            <Text className={`text-base font-semibold ${isDark ? "text-gray-100" : "text-gray-800"}`} numberOfLines={1}>
              {item.name || "Dispositivo Sem Nome"}
            </Text>
            <Text className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>
              {item.rssi ? `Sinal: ${item.rssi} dBm` : "Disponível"}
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
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Users size={20} color={isDark ? "#10b981" : "#059669"} className="mr-2" />
            <Text className={`text-lg font-semibold ${isDark ? "text-gray-100" : "text-gray-800"}`}>
              Conectados ({connectedDevices.length})
            </Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
          {connectedDevices.map((info, index) => {
            const isDeviceReady = info.isReady;
            // Ajuste o nome conforme necessário
            const deviceName = info.device.name || `Dispositivo ${index + 1}`;
            
            return (
              <View
                key={info.device.id}
                className={`
                  mr-3 p-3 rounded-lg min-w-[140px]
                  ${isDark ? "bg-gray-800" : "bg-white"}
                  ${isDeviceReady ? "border border-green-500/50" : "border border-yellow-500/30"}
                `}
              >
                <View className="flex-row items-center mb-2">
                  <View className={`p-1 rounded-full mr-2 ${isDeviceReady ? "bg-green-100 dark:bg-green-900/30" : "bg-yellow-100 dark:bg-yellow-900/30"}`}>
                    <Wifi size={14} color={isDeviceReady ? (isDark ? "#10b981" : "#059669") : (isDark ? "#fbbf24" : "#d97706")} />
                  </View>
                  <Text className={`font-medium text-sm flex-1 ${isDark ? "text-gray-100" : "text-gray-800"}`} numberOfLines={1}>
                    {deviceName}
                  </Text>
                </View>
                
                <Text className={`text-xs ${isDark ? "text-gray-500" : "text-gray-500"} mb-3`}>
                   {isDeviceReady ? "Conectado e Pronto" : "Sincronizando..."}
                </Text>

                <TouchableOpacity
                  onPress={() => handleDisconnectSpecific(info.device)}
                  className="mt-auto px-2 py-2 rounded bg-red-100 dark:bg-red-900/30 flex-row justify-center items-center"
                >
                  <Text className="text-red-600 dark:text-red-400 text-xs font-bold">
                    DESCONECTAR
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  }, [connectedDevices, handleDisconnectSpecific, isDark]);

  return (
    <SafeAreaView className={`flex-1 ${isDark ? "bg-gray-900" : "bg-gray-50"}`} key={theme}>
      <Header titulo="Gerenciar Dispositivos" botaoEsquerda="back" />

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
        {/* Status Simples */}
        <View className="mb-4">
          <View className="flex-row justify-center items-center mb-2">
            {bluetoothState !== State.PoweredOn && (
              <Text className="text-red-500 text-sm font-medium">Bluetooth desligado ou sem permissão</Text>
            )}
            {connectionStatus === 'reconnecting' && (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color={isDark ? "#fbbf24" : "#d97706"} />
                <Text className={`ml-2 text-sm ${isDark ? "text-yellow-400" : "text-yellow-600"}`}>
                  Reconectando...
                </Text>
              </View>
            )}
          </View>
          
          {/* Toggle Auto-Reconexão */}
          <View className={`flex-row items-center justify-between p-3 rounded-lg ${isDark ? "bg-gray-800" : "bg-white"}`}>
            <Text className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
              Reconexão automática
            </Text>
            <TouchableOpacity
              onPress={() => setAutoReconnect(!autoReconnect)}
              className={`px-3 py-1 rounded-full ${autoReconnect 
                ? (isDark ? "bg-green-600" : "bg-green-500") 
                : (isDark ? "bg-gray-600" : "bg-gray-400")
              }`}
            >
              <Text className="text-white text-xs font-medium">
                {autoReconnect ? "ON" : "OFF"}
              </Text>
            </TouchableOpacity>
          </View>
          
          {/* Botão de Reconexão Manual (se desconectado e tem dispositivo salvo) */}
          {!isConnected && connectionStatus === 'disconnected' && (
            <TouchableOpacity
              onPress={tryReconnect}
              className={`mt-2 flex-row items-center justify-center p-3 rounded-lg ${isDark ? "bg-yellow-600" : "bg-yellow-500"}`}
            >
              <RefreshCw size={16} color="#fff" />
              <Text className="text-white text-sm font-medium ml-2">
                Reconectar ao último dispositivo
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 1. Lista de Dispositivos Conectados */}
        <ConnectedDevicesSection />

        {/* 2. Botão de Scan */}
        <TouchableOpacity
          className={`
            py-3 rounded-xl mb-4 items-center justify-center flex-row gap-2
            ${isScanning ? "bg-red-500" : (isDark ? "bg-blue-600" : "bg-blue-500")}
            shadow-sm
          `}
          onPress={handleScan}
          disabled={bluetoothState !== State.PoweredOn}
        >
          {isScanning ? (
            <>
              <ActivityIndicator color="#fff" size="small" />
              <Text className="text-white font-semibold text-base">Parar Busca</Text>
            </>
          ) : (
            <>
              <Bluetooth size={20} color="#fff" />
              <Text className="text-white font-semibold text-base">Buscar Novos Dispositivos</Text>
            </>
          )}
        </TouchableOpacity>

        {/* 3. Lista de Busca */}
        <View className={`flex-1 rounded-xl p-4 mb-6 ${isDark ? "bg-gray-800" : "bg-white"}`}>
          <View className="flex-row items-center justify-between mb-4">
            <Text className={`text-base font-semibold ${isDark ? "text-gray-200" : "text-gray-700"}`}>
              Disponíveis
            </Text>
            {isScanning && <ActivityIndicator size="small" color={isDark ? "#9ca3af" : "#6b7280"} />}
          </View>

          {allDevices.filter(d => !isDeviceConnected(d.id)).length > 0 ? (
            <FlatList
              data={allDevices}
              renderItem={renderScannedDevice}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          ) : (
            <View className="py-8 items-center">
              <Text className={`text-center text-sm ${isDark ? "text-gray-500" : "text-gray-400"}`}>
                {isScanning 
                  ? "Procurando..." 
                  : "Nenhum dispositivo novo encontrado."}
              </Text>
            </View>
          )}
        </View>
        
        <View className="h-10" />
      </ScrollView>
    </SafeAreaView>
  );
}