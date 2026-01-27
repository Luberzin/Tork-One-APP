import BotaoPadrao from "@/src/components/BotaoPadrao";
import Header from "@/src/components/Header";
import useBLE from "@/src/hooks/useBLE";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  Alert, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  ScrollView 
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { State } from "react-native-ble-plx";
import { CheckCircle, Bluetooth, AlertCircle } from "lucide-react-native";
import { useAuth } from "@/src/context/authContext";

export default function BluetoothConnection() {
  const { user } = useAuth();
  const { theme = "light" } = useAppTheme();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDiscoveringServices, setIsDiscoveringServices] = useState(false);
  const router = useRouter();
  const [discoveryAttempts, setDiscoveryAttempts] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'connected' | 'discovering' | 'ready'>('idle');
  const isDark = theme === "dark";
  
  const {
    allDevices,
    connectedDevice,
    isScanning,
    bluetoothState,
    scanForDevices,
    stopScanning,
    connectToDevice,
    disconnectFromDevice,
    getServicesAndCharacteristics,
  } = useBLE();

  // Efeito para tentar descobrir serviços automaticamente após a conexão
  useEffect(() => {
    if (connectedDevice && !isDiscoveringServices) {
      startServiceDiscovery();
    }
  }, [connectedDevice]);

  const startServiceDiscovery = async () => {
    if (!connectedDevice || isDiscoveringServices) return;
    
    setIsDiscoveringServices(true);
    setConnectionStatus('discovering');
    setDiscoveryAttempts(0);
    
    // Tentativa automática de descobrir serviços
    let deviceServices: any[] = [];
    let attempts = 0;
    const maxAttempts = 5;
    
    while (attempts < maxAttempts && deviceServices.length === 0) {
      attempts++;
      setDiscoveryAttempts(attempts);
      
      try {
        console.log(`🔍 Tentativa ${attempts}/${maxAttempts} de descobrir serviços...`);
        
        // Na primeira tentativa, forçar redescoberta
        const forceRediscover = attempts === 1;
        deviceServices = await getServicesAndCharacteristics(forceRediscover);
        
        if (deviceServices.length > 0) {
          setConnectionStatus('ready');
          Alert.alert(
            "✅ Conectado com Sucesso!", 
            `${connectedDevice.name || "Dispositivo Bluetooth"} está pronto para uso.`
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
      setConnectionStatus('connected');
      Alert.alert(
        "⚠️ Atenção", 
        `${connectedDevice?.name || "Dispositivo Bluetooth"} conectado, mas não foi possível verificar todos os recursos.\n\nO dispositivo pode funcionar normalmente, mas alguns recursos podem não estar disponíveis.`
      );
    }
    
    setIsDiscoveringServices(false);
  };

  const handleScan = () => {
    if (isScanning) {
      stopScanning();
    } else {
      scanForDevices();
    }
  };

  const handleConnect = async (device: any) => {
    try {
      setIsConnecting(true);
      setConnectionStatus('connecting');
      
      // Limpar status anterior
      setDiscoveryAttempts(0);
      
      const connectedDev = await connectToDevice(device).catch((error) => {
        console.error("Erro na conexão:", error);
        throw new Error(error.message || "Falha ao estabelecer conexão");
      });
      
      if (!connectedDev) {
        throw new Error("Conexão retornou nula");
      }
      
      setConnectionStatus('connected');
      
    } catch (error: any) {
      console.error("❌ Conexão falhou:", error);
      const errorMessage = error?.message || error?.toString() || "Erro desconhecido";
      Alert.alert(
        "❌ Conexão Falhou", 
        errorMessage + "\n\nDicas:\n• Certifique-se que o dispositivo não está conectado a outro celular\n• Tente desligar e ligar o Bluetooth\n• Aproxime-se do dispositivo"
      );
      setConnectionStatus('idle');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnectFromDevice();
      setConnectionStatus('idle');
      Alert.alert("✅ Desconectado", "Dispositivo desconectado com sucesso");
    } catch (error) {
      Alert.alert("❌ Erro", "Falha ao desconectar");
    }
  };

  const getBluetoothStatusColor = () => {
    switch (bluetoothState) {
      case State.PoweredOn:
        return isDark ? "bg-green-600" : "bg-green-500";
      case State.PoweredOff:
        return isDark ? "bg-red-600" : "bg-red-500";
      default:
        return isDark ? "bg-yellow-600" : "bg-yellow-500";
    }
  };

  const getBluetoothStatusText = () => {
    switch (bluetoothState) {
      case State.PoweredOn:
        return "Bluetooth LIGADO";
      case State.PoweredOff:
        return "Bluetooth DESLIGADO";
      case State.Unauthorized:
        return "Não Autorizado";
      default:
        return "Desconhecido";
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connecting':
        return "Conectando...";
      case 'connected':
        return "Conectado";
      case 'discovering':
        return "Preparando dispositivo...";
      case 'ready':
        return "Pronto para uso!";
      default:
        return "Desconectado";
    }
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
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
  };

  const renderDevice = ({ item }: { item: any }) => (
    <TouchableOpacity
      className={`
        mb-3 rounded-lg p-4 flex-row items-center justify-between
        ${isDark ? "bg-gray-800 border-l-4 border-blue-500" : "bg-white border-l-4 border-blue-400"}
        shadow-sm active:opacity-80
      `}
      onPress={() => handleConnect(item)}
      disabled={isConnecting || isDiscoveringServices}
    >
      <View className="flex-1 flex-row items-center">
        <Bluetooth size={20} color={isDark ? "#93c5fd" : "#3b82f6"} className="mr-3" />
        <View>
          <Text
            className={`
              text-lg font-semibold mb-1
              ${isDark ? "text-gray-100" : "text-gray-800"}
            `}
          >
            {item.name || "Dispositivo Desconhecido"}
          </Text>
          <Text
            className={`
              text-xs
              ${isDark ? "text-gray-400" : "text-gray-600"}
            `}
          >
            {item.rssi ? `Sinal: ${item.rssi} dBm` : "Sinal: N/A"}
          </Text>
        </View>
      </View>
      {(isConnecting || isDiscoveringServices) && (
        <ActivityIndicator
          size="small"
          color={isDark ? "#3b82f6" : "#2563eb"}
        />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      className={`flex-1 ${isDark ? "bg-gray-900" : "bg-gray-50"}`}
      key={theme}
    >
      <Header titulo="Conectar Bluetooth" botaoEsquerda="back" />

      <View className="flex-1 p-4">
        {/* Status do Bluetooth */}
        <View className="mb-6">
          <View
            className={`
              px-4 py-3 rounded-full self-start flex-row items-center
              ${getBluetoothStatusColor()}
            `}
          >
            <Bluetooth size={16} color="#fff" className="mr-2" />
            <Text className="text-white font-semibold text-sm">
              {getBluetoothStatusText()}
            </Text>
          </View>
        </View>

        {/* Dispositivo Conectado */}
        {connectedDevice ? (
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {/* Card de Status da Conexão */}
            <View
              className={`
                rounded-xl p-6 mb-6 items-center
                ${isDark ? "bg-gray-800" : "bg-white"}
                shadow-lg
              `}
            >
              <View className="items-center mb-4">
                {connectionStatus === 'ready' ? (
                  <CheckCircle size={64} color={isDark ? "#10b981" : "#059669"} />
                ) : connectionStatus === 'discovering' ? (
                  <ActivityIndicator size={64} color={isDark ? "#3b82f6" : "#2563eb"} />
                ) : (
                  <Bluetooth size={64} color={isDark ? "#3b82f6" : "#2563eb"} />
                )}
              </View>
              
              <Text
                className={`
                  text-xl font-bold mb-2 text-center
                  ${isDark ? "text-gray-100" : "text-gray-800"}
                `}
              >
                {connectedDevice.name || "Dispositivo Bluetooth"}
              </Text>
              
              <Text
                className={`
                  text-base mb-1 text-center
                  ${getConnectionStatusColor()}
                `}
              >
                {getConnectionStatusText()}
              </Text>
              
              {connectionStatus === 'discovering' && (
                <Text className={`text-sm text-center mt-2 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                  {discoveryAttempts > 0 && `Verificando recursos... (${discoveryAttempts}/5)`}
                </Text>
              )}
              
              {connectionStatus === 'connected' && (
                <View className="mt-2 flex-row items-center">
                  <AlertCircle size={16} color={isDark ? "#fbbf24" : "#d97706"} className="mr-1" />
                  <Text className={`text-sm ${isDark ? "text-yellow-400" : "text-yellow-600"}`}>
                    Aguardando confirmação...
                  </Text>
                </View>
              )}
            </View>

            {/* Instruções */}
            <View
              className={`
                rounded-xl p-5 mb-6
                ${isDark ? "bg-gray-800" : "bg-gray-100"}
              `}
            >
              <Text
                className={`
                  text-base font-semibold mb-3
                  ${isDark ? "text-gray-100" : "text-gray-800"}
                `}
              >
                📱 Status do Dispositivo
              </Text>
              
              <View className="space-y-2">
                <View className="flex-row items-start">
                  <View className={`w-2 h-2 rounded-full mt-2 mr-3 ${connectionStatus === 'ready' ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <Text className={`flex-1 text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                    {connectionStatus === 'ready' 
                      ? "✅ Dispositivo verificado e pronto para uso" 
                      : "Dispositivo verificado e pronto para uso"}
                  </Text>
                </View>
                
                <View className="flex-row items-start">
                  <View className={`w-2 h-2 rounded-full mt-2 mr-3 ${connectedDevice ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <Text className={`flex-1 text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                    {connectedDevice 
                      ? "✅ Conexão Bluetooth estabelecida" 
                      : "Conexão Bluetooth estabelecida"}
                  </Text>
                </View>
                
                <View className="flex-row items-start">
                  <View className={`w-2 h-2 rounded-full mt-2 mr-3 ${connectionStatus === 'ready' || connectionStatus === 'connected' ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <Text className={`flex-1 text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                    {connectionStatus === 'ready' || connectionStatus === 'connected'
                      ? "✅ Comunicação ativa com o dispositivo" 
                      : "Comunicação ativa com o dispositivo"}
                  </Text>
                </View>
              </View>
            </View>

            {/* Botões de Ação */}
            <View className="space-y-4">
              <View className="h-12">
                <BotaoPadrao
                  onPress={handleDisconnect}
                  disabled={isConnecting || isDiscoveringServices}
                  varianteBackgroundLight="red"
                  varianteBackgroundDark="red"
                  varianteTextColor="white"
                  varianteFonte="saira-medium"
                >
                  Desconectar Dispositivo
                </BotaoPadrao>
              </View>
              
              {connectionStatus !== 'ready' && (
                <View className="h-12">
                  <BotaoPadrao
                    onPress={async () => {
                      try {
                        setIsDiscoveringServices(true);
                        setConnectionStatus('discovering');
                        await getServicesAndCharacteristics(true);
                        setConnectionStatus('ready');
                        Alert.alert(
                          "✅ Verificação Completa",
                          "Todos os recursos do dispositivo foram verificados com sucesso!"
                        );
                      } catch (error: any) {
                        Alert.alert("⚠️ Atenção", "Não foi possível verificar todos os recursos do dispositivo.");
                        setConnectionStatus('connected');
                      } finally {
                        setIsDiscoveringServices(false);
                      }
                    }}
                    disabled={isConnecting || isDiscoveringServices}
                    varianteBackgroundLight="black"
                    varianteBackgroundDark="black"
                    varianteTextColor="white"
                    varianteFonte="saira-medium"
                  >
                    {isDiscoveringServices ? "🔄 Verificando..." : "🔍 Verificar Recursos"}
                  </BotaoPadrao>
                </View>
              )}
              
              {connectionStatus === 'ready' && (
                <View className="h-12">
                  <BotaoPadrao
                    onPress={() => router.back()}
                    varianteBackgroundLight="red"
                    varianteBackgroundDark="red"
                    varianteTextColor="white"
                    varianteFonte="saira-medium"
                  >
                    ✅ Continuar para o Aplicativo
                  </BotaoPadrao>
                </View>
              )}
            </View>
          </ScrollView>
        ) : (
          <>
            {/* Botão de Scan */}
            <TouchableOpacity
              className={`
                py-4 rounded-xl mb-6 items-center justify-center flex-row gap-3
                ${
                  isScanning
                    ? "bg-red-500"
                    : isDark
                    ? "bg-blue-600"
                    : "bg-blue-500"
                }
                ${bluetoothState !== State.PoweredOn && "opacity-50"}
                shadow-lg active:opacity-90
              `}
              onPress={handleScan}
              disabled={bluetoothState !== State.PoweredOn || isConnecting}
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
                      : "Ative o Bluetooth"}
                  </Text>
                </>
              )}
            </TouchableOpacity>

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
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 16 }}
                />
              ) : (
                <View className="flex-1 justify-center items-center py-12">
                  <Bluetooth size={48} color={isDark ? "#4b5563" : "#9ca3af"} className="mb-4" />
                  <Text
                    className={`
                      text-center text-base mb-2
                      ${isDark ? "text-gray-400" : "text-gray-600"}
                    `}
                  >
                    {isScanning
                      ? "Buscando dispositivos Bluetooth próximos..."
                      : "Nenhum dispositivo encontrado ainda"}
                  </Text>
                  <Text
                    className={`
                      text-center text-sm
                      ${isDark ? "text-gray-500" : "text-gray-500"}
                    `}
                  >
                    {isScanning
                      ? "Certifique-se que seu dispositivo está ligado e próximo"
                      : "Toque em 'Buscar Dispositivos Bluetooth' para começar"}
                  </Text>
                </View>
              )}
            </View>

            {/* Dicas de Uso */}
            {!isScanning && allDevices.length === 0 && (
              <View
                className={`
                  rounded-xl p-5 mb-6
                  ${isDark ? "bg-gray-800" : "bg-gray-100"}
                `}
              >
                <Text
                  className={`
                    text-base font-semibold mb-3
                    ${isDark ? "text-gray-100" : "text-gray-800"}
                  `}
                >
                  💡 Dicas para Conectar
                </Text>
                
                <View className="space-y-2">
                  <View className="flex-row items-start">
                    <View className="w-2 h-2 rounded-full mt-2 mr-3 bg-blue-500" />
                    <Text className={`flex-1 text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      Certifique-se que o dispositivo Bluetooth está ligado
                    </Text>
                  </View>
                  
                  <View className="flex-row items-start">
                    <View className="w-2 h-2 rounded-full mt-2 mr-3 bg-blue-500" />
                    <Text className={`flex-1 text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      Mantenha o dispositivo próximo ao celular
                    </Text>
                  </View>
                  
                  <View className="flex-row items-start">
                    <View className="w-2 h-2 rounded-full mt-2 mr-3 bg-blue-500" />
                    <Text className={`flex-1 text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      Verifique se o dispositivo não está conectado a outro aparelho
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Botão de Conectar Manual (se houver dispositivos) */}
            {allDevices.length > 0 && (
              <View className="h-12">
                <BotaoPadrao
                  onPress={() => {
                    if (allDevices.length > 0) {
                      handleConnect(allDevices[0]);
                    }
                  }}
                  disabled={allDevices.length === 0 || isConnecting || isDiscoveringServices}
                  varianteBackgroundLight="black"
                  varianteBackgroundDark="red"
                  varianteTextColor="white"
                  varianteFonte="saira-medium"
                >
                  {isConnecting
                    ? "Conectando..."
                    : `Conectar "${allDevices[0]?.name || "Dispositivo"}"`}
                </BotaoPadrao>
              </View>
            )}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}