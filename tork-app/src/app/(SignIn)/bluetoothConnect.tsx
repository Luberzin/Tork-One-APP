import BotaoPadrao from "@/src/components/BotaoPadrao";
import Header from "@/src/components/Header";
import useBLE from "@/src/hooks/useBLE";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useRouter } from "expo-router";
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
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
import { CheckCircle, Bluetooth, AlertCircle, Users, Wifi } from "lucide-react-native";
import { useAuth } from "@/src/context/authContext";

export default function BluetoothConnection() {
  const { user } = useAuth();
  const { theme = "light" } = useAppTheme();
  const [isConnecting, setIsConnecting] = useState<string | null>(null);
  const [isDiscoveringServices, setIsDiscoveringServices] = useState<string | null>(null);
  const router = useRouter();
  const [discoveryAttempts, setDiscoveryAttempts] = useState<{[key: string]: number}>({});
  const [connectionStatus, setConnectionStatus] = useState<{[key: string]: 'idle' | 'connecting' | 'connected' | 'discovering' | 'ready'}>({});
  const [refreshing, setRefreshing] = useState(false);
  const isDark = theme === "dark";
  
  // Estado local para rastrear dispositivos conectados
  const [activeConnections, setActiveConnections] = useState<any[]>([]);
  
  // Refs para evitar loops
  const prevConnectedDevicesRef = useRef<any[]>([]);
  const refreshBluetoothStateRef = useRef<(() => Promise<State>) | null>(null);
  
  const {
    allDevices,
    connectedDevices,
    connectedDevicesInfo,
    isScanning,
    bluetoothState,
    scanForDevices,
    stopScanning,
    connectToDevice,
    disconnectFromDevice,
    discoverServicesForDevice,
    refreshBluetoothState,
    isInitialized,
    isDeviceConnected,
    getConnectedDevice,
  } = useBLE();

  // Armazena a função em ref para evitar dependência no useEffect
  useEffect(() => {
    refreshBluetoothStateRef.current = refreshBluetoothState;
  }, [refreshBluetoothState]);

  // Atualizar lista de conexões ativas apenas quando realmente mudar
  useEffect(() => {
    if (!connectedDevices || !Array.isArray(connectedDevices)) return;
    
    // Compara profundamente para evitar atualizações desnecessárias
    const currentStr = JSON.stringify(connectedDevices);
    const prevStr = JSON.stringify(prevConnectedDevicesRef.current);
    
    if (currentStr !== prevStr) {
      setActiveConnections(connectedDevices);
      prevConnectedDevicesRef.current = connectedDevices;
    }
  }, [connectedDevices]);

  // Atualizar estado do Bluetooth periodicamente
  useEffect(() => {
    if (!isInitialized) return;

    const interval = setInterval(() => {
      if (refreshBluetoothStateRef.current) {
        refreshBluetoothStateRef.current();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isInitialized]);

  // Função para atualizar a lista de dispositivos
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (bluetoothState === State.PoweredOn && !isScanning) {
      await scanForDevices();
    }
    setRefreshing(false);
  }, [bluetoothState, isScanning, scanForDevices]);

  // Função modificada para iniciar descoberta de serviços
  const startServiceDiscovery = useCallback(async (deviceId: string) => {
    if (isDiscoveringServices === deviceId) return;
    
    setIsDiscoveringServices(deviceId);
    setConnectionStatus(prev => ({...prev, [deviceId]: 'discovering'}));
    setDiscoveryAttempts(prev => ({...prev, [deviceId]: 0}));
    
    let deviceServices: any[] = [];
    let attempts = 0;
    const maxAttempts = 5;
    
    while (attempts < maxAttempts && deviceServices.length === 0) {
      attempts++;
      setDiscoveryAttempts(prev => ({...prev, [deviceId]: attempts}));
      
      try {
        console.log(`🔍 Tentativa ${attempts}/${maxAttempts} para dispositivo ${deviceId}...`);
        
        const forceRediscover = attempts === 1;
        deviceServices = await discoverServicesForDevice(deviceId, forceRediscover);
        
        if (deviceServices.length > 0) {
          setConnectionStatus(prev => ({...prev, [deviceId]: 'ready'}));
          const device = activeConnections.find(d => d.id === deviceId);
          Alert.alert(
            "✅ Conectado com Sucesso!", 
            `${device?.name || "Dispositivo Bluetooth"} está pronto para uso.`
          );
          break;
        } else if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      } catch (serviceError: any) {
        console.error(`❌ Tentativa ${attempts} falhou:`, serviceError?.message || serviceError);
        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      }
    }
    
    if (deviceServices.length === 0 && attempts === maxAttempts) {
      setConnectionStatus(prev => ({...prev, [deviceId]: 'connected'}));
      const device = activeConnections.find(d => d.id === deviceId);
      Alert.alert(
        "⚠️ Atenção", 
        `${device?.name || "Dispositivo Bluetooth"} conectado, mas não foi possível verificar todos os recursos.\n\nO dispositivo pode funcionar normalmente, mas alguns recursos podem não estar disponíveis.`
      );
    }
    
    setIsDiscoveringServices(null);
  }, [activeConnections, discoverServicesForDevice, isDiscoveringServices]);

  // Função para verificar se há dispositivos prontos
  const hasReadyDevices = useCallback(() => {
    return Object.values(connectionStatus).some(status => status === 'ready');
  }, [connectionStatus]);

  // Função para contar dispositivos prontos
  const countReadyDevices = useCallback(() => {
    return Object.values(connectionStatus).filter(status => status === 'ready').length;
  }, [connectionStatus]);

  const handleScan = useCallback(() => {
    if (isScanning) {
      stopScanning();
    } else {
      scanForDevices();
    }
  }, [isScanning, scanForDevices, stopScanning]);

  const handleConnect = useCallback(async (device: any) => {
    // Verificar se já está conectado usando a função do hook
    const connectedDevice = getConnectedDevice ? getConnectedDevice(device.id) : null;
    if (connectedDevice) {
      Alert.alert(
        "ℹ️ Dispositivo Já Conectado",
        "Este dispositivo já está na lista de conexões ativas."
      );
      return;
    }

    try {
      setIsConnecting(device.id);
      setConnectionStatus(prev => ({...prev, [device.id]: 'connecting'}));
      
      setDiscoveryAttempts(prev => ({...prev, [device.id]: 0}));
      
      const connectedDev = await connectToDevice(device).catch((error) => {
        console.error("Erro na conexão:", error);
        throw new Error(error.message || "Falha ao estabelecer conexão");
      });
      
      if (!connectedDev) {
        throw new Error("Conexão retornou nula");
      }
      
      setConnectionStatus(prev => ({...prev, [device.id]: 'connected'}));
      
      // Iniciar descoberta de serviços para este dispositivo
      setTimeout(() => {
        startServiceDiscovery(device.id);
      }, 1000);
      
    } catch (error: any) {
      console.error("❌ Conexão falhou:", error);
      const errorMessage = error?.message || error?.toString() || "Erro desconhecido";
      Alert.alert(
        "❌ Conexão Falhou", 
        errorMessage + "\n\nDicas:\n• Certifique-se que o dispositivo não está conectado a outro celular\n• Tente desligar e ligar o Bluetooth\n• Aproxime-se do dispositivo"
      );
      setConnectionStatus(prev => ({...prev, [device.id]: 'idle'}));
    } finally {
      setIsConnecting(null);
    }
  }, [connectToDevice, getConnectedDevice, startServiceDiscovery]);

  const handleDisconnect = useCallback(async (deviceId?: string) => {
    try {
      await disconnectFromDevice(deviceId);
      
      // Atualizar estado local
      if (deviceId) {
        setConnectionStatus(prev => {
          const newStatus = {...prev};
          delete newStatus[deviceId];
          return newStatus;
        });
        setDiscoveryAttempts(prev => {
          const newAttempts = {...prev};
          delete newAttempts[deviceId];
          return newAttempts;
        });
        Alert.alert("✅ Desconectado", "Dispositivo desconectado com sucesso");
      } else {
        setConnectionStatus({});
        setDiscoveryAttempts({});
        Alert.alert("✅ Desconectado", "Todos dispositivos desconectados");
      }
    } catch (error) {
      Alert.alert("❌ Erro", "Falha ao desconectar");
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

  const getBluetoothStatusColor = useCallback(() => {
    switch (bluetoothState) {
      case State.PoweredOn:
        return isDark ? "bg-green-600" : "bg-green-500";
      case State.PoweredOff:
        return isDark ? "bg-red-600" : "bg-red-500";
      case State.Unauthorized:
        return isDark ? "bg-yellow-600" : "bg-yellow-500";
      default:
        return isDark ? "bg-gray-600" : "bg-gray-500";
    }
  }, [bluetoothState, isDark]);

  const getBluetoothStatusText = useCallback(() => {
    switch (bluetoothState) {
      case State.PoweredOn:
        return "Bluetooth LIGADO";
      case State.PoweredOff:
        return "Bluetooth DESLIGADO";
      case State.Unauthorized:
        return "Não Autorizado";
      case State.Unknown:
        return "Verificando...";
      default:
        return "Estado Desconhecido";
    }
  }, [bluetoothState]);

  const getDeviceConnectionStatus = useCallback((deviceId: string) => {
    return connectionStatus[deviceId] || 'idle';
  }, [connectionStatus]);

  const getDeviceConnectionStatusText = useCallback((deviceId: string) => {
    const status = getDeviceConnectionStatus(deviceId);
    switch (status) {
      case 'connecting':
        return "Conectando...";
      case 'connected':
        return "Conectado";
      case 'discovering':
        return "Preparando...";
      case 'ready':
        return "Pronto";
      default:
        return "Desconectado";
    }
  }, [getDeviceConnectionStatus]);

  const getDeviceConnectionStatusColor = useCallback((deviceId: string) => {
    const status = getDeviceConnectionStatus(deviceId);
    switch (status) {
      case 'connecting':
        return isDark ? "text-yellow-400" : "text-yellow-600";
      case 'connected':
        return isDark ? "text-blue-400" : "text-blue-600";
      case 'discovering':
        return isDark ? "text-yellow-400" : "text-yellow-600";
      case 'ready':
        return isDark ? "text-green-400" : "text-green-600";
      default:
        return isDark ? "text-gray-400" : "text-gray-600";
    }
  }, [getDeviceConnectionStatus, isDark]);

  // Componente para exibir dispositivos encontrados
  const renderDevice = useCallback(({ item }: { item: any }) => {
    const isConnected = isDeviceConnected ? isDeviceConnected(item.id) : activeConnections.some(conn => conn.id === item.id);
    const deviceStatus = getDeviceConnectionStatus(item.id);
    const isDeviceConnecting = isConnecting === item.id;
    const isDeviceDiscovering = isDiscoveringServices === item.id;
    
    return (
      <TouchableOpacity
        className={`
          mb-3 rounded-lg p-4 flex-row items-center justify-between
          ${isDark ? "bg-gray-800" : "bg-white"}
          ${isConnected ? "border-l-4 border-green-500" : "border-l-4 border-blue-400"}
          shadow-sm active:opacity-80
        `}
        onPress={() => isConnected ? handleDisconnectSpecific(item) : handleConnect(item)}
        disabled={(isConnecting !== null && !isDeviceConnecting) || (isDiscoveringServices !== null && !isDeviceDiscovering) || bluetoothState !== State.PoweredOn}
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
              {deviceStatus === 'ready' && " ✓"}
            </Text>
            <Text
              className={`
                text-xs
                ${getDeviceConnectionStatusColor(item.id)}
              `}
            >
              {item.rssi ? `Sinal: ${item.rssi} dBm • ` : ""}
              {getDeviceConnectionStatusText(item.id)}
            </Text>
          </View>
        </View>
        <View>
          {isConnected ? (
            <TouchableOpacity
              onPress={() => handleDisconnectSpecific(item)}
              className="px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/30"
            >
              <Text className="text-red-600 dark:text-red-400 text-xs font-medium">
                Desconectar
              </Text>
            </TouchableOpacity>
          ) : (isDeviceConnecting || isDeviceDiscovering) ? (
            <ActivityIndicator
              size="small"
              color={isDark ? "#3b82f6" : "#2563eb"}
            />
          ) : null}
        </View>
      </TouchableOpacity>
    );
  }, [activeConnections, bluetoothState, getDeviceConnectionStatus, getDeviceConnectionStatusColor, getDeviceConnectionStatusText, handleConnect, handleDisconnectSpecific, isConnecting, isDark, isDeviceConnected, isDiscoveringServices]);

  // Componente para exibir dispositivos conectados
  const ConnectedDevicesSection = useCallback(() => {
    if (activeConnections.length === 0) return null;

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
              {activeConnections.length}
            </Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
          {activeConnections.map((device, index) => {
            const deviceStatus = getDeviceConnectionStatus(device.id);
            const isDeviceReady = deviceStatus === 'ready';
            
            return (
              <View
                key={device.id}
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
                    {device.name?.replace("G PEDAL B", "Pedal") || `Dispositivo ${index + 1}`}
                    {isDeviceReady && " ✓"}
                  </Text>
                </View>
                <Text className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"} mb-1`}>
                  {getDeviceConnectionStatusText(device.id)}
                </Text>
                <Text className={`text-xs ${isDark ? "text-gray-500" : "text-gray-500"} mb-2`}>
                  ID: {device.id.substring(0, 8)}...
                </Text>
                <TouchableOpacity
                  onPress={() => handleDisconnectSpecific(device)}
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

        {activeConnections.length > 1 && (
          <TouchableOpacity
            onPress={() => handleDisconnect()}
            className="mt-2 p-2 rounded-lg bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
          >
            <Text className="text-red-600 dark:text-red-400 text-sm text-center font-medium">
              🗑️ Desconectar Todos os Dispositivos
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }, [activeConnections, getDeviceConnectionStatus, getDeviceConnectionStatusText, handleDisconnect, handleDisconnectSpecific, isDark]);

  // Use memo para evitar recriação desnecessária de valores
  const bluetoothStatusColor = useMemo(() => getBluetoothStatusColor(), [getBluetoothStatusColor]);
  const bluetoothStatusText = useMemo(() => getBluetoothStatusText(), [getBluetoothStatusText]);
  const readyDevicesCount = useMemo(() => countReadyDevices(), [countReadyDevices]);
  const hasReadyDevicesFlag = useMemo(() => hasReadyDevices(), [hasReadyDevices]);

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
              ${bluetoothStatusColor}
            `}
          >
            <View className="flex-row items-center">
              <Bluetooth size={16} color="#fff" className="mr-2" />
              <Text className="text-white font-semibold text-sm">
                {bluetoothStatusText}
              </Text>
            </View>
            
            {!isInitialized && (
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

        {/* Se houver dispositivos conectados e prontos */}
        {activeConnections.length > 0 && hasReadyDevicesFlag ? (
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
                ? `${activeConnections.find(d => connectionStatus[d.id] === 'ready')?.name || "Um dispositivo"} conectado e pronto.`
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

            {/* Botão para desconectar tudo */}
            <TouchableOpacity
              onPress={() => handleDisconnect()}
              className="p-3 rounded-lg border border-red-300 dark:border-red-700"
            >
              <Text className="text-red-600 dark:text-red-400 text-center font-medium">
                Desconectar Todos
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Botão de Scan */}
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
              disabled={bluetoothState !== State.PoweredOn || isConnecting !== null}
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
                  renderItem={renderDevice}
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
                  <Text
                    className={`
                      text-center text-sm mb-6
                      ${isDark ? "text-gray-500" : "text-gray-500"}
                    `}
                  >
                    {isScanning
                      ? "Certifique-se que seu dispositivo está ligado e próximo"
                      : bluetoothState === State.PoweredOn
                      ? "Puxe para baixo para atualizar a lista"
                      : "Ative o Bluetooth nas configurações do seu celular"}
                  </Text>
                  
                  {!isScanning && bluetoothState === State.PoweredOn && (
                    <TouchableOpacity
                      onPress={handleScan}
                      className={`px-4 py-2 rounded-full ${isDark ? "bg-blue-600" : "bg-blue-500"}`}
                    >
                      <Text className="text-white font-medium">
                        🔄 Tentar Novamente
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>

            {/* Dica para dispositivos P TORK / G PEDAL */}
            {bluetoothState === State.PoweredOn && (
              <View className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 mb-6">
                <Text className="text-blue-800 dark:text-blue-300 font-medium mb-1">
                  💡 Dica Importante
                </Text>
                <Text className="text-blue-700 dark:text-blue-400 text-sm">
                  Para dispositivos P TORK ou G PEDAL, certifique-se de:
                </Text>
                <Text className="text-blue-600 dark:text-blue-500 text-xs mt-1">
                  1. O dispositivo está ligado e próximo{"\n"}
                  2. Não está conectado a outro celular{"\n"}
                  3. Permita as permissões de Bluetooth{"\n"}
                </Text>
              </View>
            )}

            {/* Botão de conectar primeiro dispositivo (se houver dispositivos) */}
            {allDevices.length > 0 && (
              <View className="h-12 mb-4">
                <BotaoPadrao
                  onPress={() => {
                    if (allDevices.length > 0) {
                      handleConnect(allDevices[0]);
                    }
                  }}
                  disabled={allDevices.length === 0 || isConnecting !== null || bluetoothState !== State.PoweredOn}
                  varianteBackgroundLight="black"
                  varianteBackgroundDark="red"
                  varianteTextColor="white"
                  varianteFonte="saira-medium"
                >
                  {isConnecting !== null
                    ? "Conectando..."
                    : `Conectar "${allDevices[0]?.name || "Dispositivo"}"`}
                </BotaoPadrao>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}