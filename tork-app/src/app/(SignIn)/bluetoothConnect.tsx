import BotaoPadrao from "@/src/components/BotaoPadrao";
import Header from "@/src/components/Header";
import { useAuth } from "@/src/context/authContext";
import useBLE from "@/src/hooks/useBLE";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View, Text, Alert, FlatList, TouchableOpacity, ActivityIndicator, ScrollView, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { State } from "react-native-ble-plx";



export default function BluetoothConnection() {
    const { user } = useAuth();
    const { theme = "light" } = useAppTheme();
    const [isLoading, setLoading] = useState(false);
    const router = useRouter()
    const [services, setServices] = useState<any[]>([]);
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
        readCharacteristic,
        writeCharacteristic,
        subscribeToCharacteristic,
    } = useBLE();

    const handleScan = () => {
    if (isScanning) {
      stopScanning();
    } else {
      scanForDevices();
    }
  };

    const handleConnect = async (device: any) => {
        try {
        setLoading(true);
        console.log("🔵 Attempting to connect to:", device.name, device.id);
        
        const connectedDev = await connectToDevice(device).catch((error) => {
            console.error("Connection error:", error);
            throw new Error(error.message || "Failed to establish connection");
        });
        
        if (!connectedDev) {
            throw new Error("Connection returned null");
        }
        
        console.log("✅ Connected successfully!");
        
        // Wait for device to be ready
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Try to get services
        let deviceServices: any[] = [];
        let attempts = 0;
        const maxAttempts = 3;
        
        while (attempts < maxAttempts && deviceServices.length === 0) {
            attempts++;
            try {
            console.log(`🔍 Discovering services (attempt ${attempts}/${maxAttempts})...`);
            deviceServices = await getServicesAndCharacteristics();
            console.log("📋 Services found:", deviceServices.length);
            
            if (deviceServices.length === 0 && attempts < maxAttempts) {
                console.log("⏳ No services found, waiting 2s before retry...");
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            } catch (serviceError: any) {
            console.error(`❌ Attempt ${attempts} failed:`, serviceError?.message || serviceError);
            if (attempts < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            }
        }
        
        if (deviceServices.length > 0) {
            setServices(deviceServices);
            Alert.alert(
            "Conectado", 
            `Conectado a ${device.name || device.id}\n\nEncontrado ${deviceServices.length} serviço(s)`
            );
        } else {
            setServices([]);
            Alert.alert(
            "Conectado", 
            `Conectado a ${device.name || device.id}\n\nNenhum serviço descoberto. Tente o botão Atualizar.`
            );
        }
        } catch (error: any) {
        console.error("❌ Connection failed:", error);
        const errorMessage = error?.message || error?.toString() || "Erro desconhecido";
        Alert.alert(
            "Conexão Falhou", 
            errorMessage + "\n\nDicas:\n• Certifique-se que o dispositivo não está conectado a outro celular\n• Tente desligar e ligar o Bluetooth\n• Aproxime-se do dispositivo"
        );
        } finally {
        setLoading(false);
        }
    };

    const handleDisconnect = async () => {
    try {
      await disconnectFromDevice();
      setServices([]);
      Alert.alert("Desconectado", "Dispositivo desconectado com sucesso");
    } catch (error) {
      Alert.alert("Erro", "Falha ao desconectar");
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

  // Renderizar item da lista de dispositivos
  const renderDevice = ({ item }: { item: any }) => (
    <TouchableOpacity
      className={`
        mb-3 rounded-lg p-4 flex-row items-center justify-between
        ${isDark ? "bg-gray-800 border-l-4 border-blue-500" : "bg-white border-l-4 border-blue-400"}
        shadow-sm
      `}
      onPress={() => handleConnect(item)}
      disabled={isLoading}
    >
      <View className="flex-1">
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
            text-xs mb-1
            ${isDark ? "text-gray-400" : "text-gray-600"}
          `}
        >
          {item.id}
        </Text>
        {item.rssi && (
          <Text
            className={`
              text-xs
              ${isDark ? "text-gray-500" : "text-gray-500"}
            `}
          >
            Sinal: {item.rssi} dBm
          </Text>
        )}
      </View>
      {isLoading && (
        <ActivityIndicator
          size="small"
          color={isDark ? "#3b82f6" : "#2563eb"}
        />
      )}
    </TouchableOpacity>
  );

   // Renderizar serviço
  const renderService = (service: any, serviceIndex: number) => (
    <View
      key={service.uuid}
      className={`
        mb-4 rounded-lg p-4
        ${isDark ? "bg-gray-800" : "bg-gray-50"}
      `}
    >
      <Text
        className={`
          text-sm font-semibold mb-2
          ${isDark ? "text-blue-400" : "text-blue-600"}
        `}
      >
        Serviço: {service.uuid}
      </Text>
      <Text
        className={`
          text-xs mb-3
          ${isDark ? "text-gray-400" : "text-gray-600"}
        `}
      >
        {service.characteristics.length} característica(s)
      </Text>

      {service.characteristics.map((char: any, charIndex: number) => (
        <View key={char.uuid} className="ml-3 pl-3 border-l-2 border-gray-300">
          <Text
            className={`
              text-xs mb-1
              ${isDark ? "text-gray-400" : "text-gray-600"}
            `}
          >
            Característica: {char.uuid}
          </Text>
          <View className="flex-row flex-wrap gap-1 mt-1">
            {char.isReadable && (
              <Text className="text-xs bg-green-500 text-white px-2 py-1 rounded">
                Ler
              </Text>
            )}
            {(char.isWritableWithResponse || char.isWritableWithoutResponse) && (
              <Text className="text-xs bg-blue-500 text-white px-2 py-1 rounded">
                Escrever
              </Text>
            )}
            {char.isNotifiable && (
              <Text className="text-xs bg-purple-500 text-white px-2 py-1 rounded">
                Notificar
              </Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );

    return (
    <SafeAreaView
      className={`flex-1 ${isDark ? "bg-gray-900" : "bg-gray-50"}`}
      key={theme}
    >
      <Header titulo="Conectar Bluetooth" botaoEsquerda="back" />

      <View className="flex-1 p-4">
        {/* Status do Bluetooth */}
        <View className="mb-4">
          <View
            className={`
              px-4 py-2 rounded-full self-start
              ${getBluetoothStatusColor()}
            `}
          >
            <Text className="text-white font-semibold text-sm">
              {getBluetoothStatusText()}
            </Text>
          </View>
        </View>

        {/* Dispositivo Conectado */}
        {connectedDevice ? (
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={true}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {/* Cabeçalho do Dispositivo Conectado */}
            <View
              className={`
                rounded-xl p-4 mb-4
                ${isDark ? "bg-gray-800" : "bg-white"}
                shadow-sm
              `}
            >
              <Text
                className={`
                  text-sm font-semibold mb-1
                  ${isDark ? "text-gray-300" : "text-gray-600"}
                `}
              >
                Dispositivo Conectado
              </Text>
              <Text
                className={`
                  text-xl font-bold
                  ${isDark ? "text-blue-400" : "text-blue-600"}
                `}
              >
                {connectedDevice.name || connectedDevice.id}
              </Text>
            </View>

            {/* Botões de Controle */}
            <View className="flex-row gap-3 mb-6">
              <TouchableOpacity
                className={`
                  flex-1 py-3 rounded-lg items-center
                  ${isDark ? "bg-red-600" : "bg-red-500"}
                `}
                onPress={handleDisconnect}
              >
                <Text className="text-white font-semibold text-base">
                  Desconectar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className={`
                  flex-1 py-3 rounded-lg items-center
                  ${isDark ? "bg-blue-600" : "bg-blue-500"}
                `}
                onPress={async () => {
                  try {
                    const deviceServices = await getServicesAndCharacteristics(
                      true
                    );
                    setServices(deviceServices);
                    Alert.alert(
                      "Atualizado",
                      deviceServices.length > 0
                        ? `Encontrado ${deviceServices.length} serviço(s)`
                        : "Nenhum serviço encontrado"
                    );
                  } catch (error: any) {
                    Alert.alert("Erro", `Falha ao atualizar: ${error.message}`);
                  }
                }}
              >
                <Text className="text-white font-semibold text-base">
                  🔄 Atualizar
                </Text>
              </TouchableOpacity>
            </View>

            {/* Contador de Serviços */}
            <Text
              className={`
                text-base font-medium mb-3
                ${isDark ? "text-gray-300" : "text-gray-700"}
              `}
            >
              Serviços encontrados: {services.length}
            </Text>

            {/* Lista de Serviços */}
            {services.length > 0 ? (
              <View>
                <Text
                  className={`
                    text-lg font-semibold mb-3
                    ${isDark ? "text-gray-100" : "text-gray-800"}
                  `}
                >
                  Serviços & Características:
                </Text>
                {services.map((service, index) => renderService(service, index))}
              </View>
            ) : (
              <View className="items-center py-8">
                <Text className="text-yellow-500 text-lg font-semibold mb-2">
                  ⚠️ Nenhum serviço BLE encontrado
                </Text>
                <Text
                  className={`
                    text-sm text-center px-8
                    ${isDark ? "text-gray-400" : "text-gray-600"}
                  `}
                >
                  Este dispositivo pode estar usando Bluetooth Classic para
                  áudio.
                </Text>
              </View>
            )}
          </ScrollView>
        ) : (
          <>
            {/* Botão de Scan */}
            <TouchableOpacity
              className={`
                py-4 rounded-xl mb-4 items-center justify-center flex-row gap-2
                ${
                  isScanning
                    ? "bg-red-500"
                    : isDark
                    ? "bg-blue-600"
                    : "bg-blue-500"
                }
                ${bluetoothState !== State.PoweredOn && "opacity-50"}
                shadow-sm
              `}
              onPress={handleScan}
              disabled={bluetoothState !== State.PoweredOn || isLoading}
            >
              {isScanning ? (
                <>
                  <ActivityIndicator color="#fff" />
                  <Text className="text-white font-semibold text-base ml-2">
                    Parar Busca
                  </Text>
                </>
              ) : (
                <Text className="text-white font-semibold text-base">
                  {bluetoothState === State.PoweredOn
                    ? "Iniciar Busca de Dispositivos"
                    : "Bluetooth Desligado"}
                </Text>
              )}
            </TouchableOpacity>

            {/* Container da Lista de Dispositivos */}
            <View
              className={`
                flex-1 rounded-xl p-4 mb-4
                ${isDark ? "bg-gray-800" : "bg-white"}
                shadow-sm
              `}
            >
              <Text
                className={`
                  text-lg font-semibold mb-4
                  ${isDark ? "text-gray-100" : "text-gray-800"}
                `}
              >
                Dispositivos Encontrados ({allDevices.length})
              </Text>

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
                  <Text
                    className={`
                      text-center text-base
                      ${isDark ? "text-gray-400" : "text-gray-600"}
                    `}
                  >
                    {isScanning
                      ? "Buscando dispositivos..."
                      : "Nenhum dispositivo encontrado. Inicie a busca para descobrir dispositivos BLE."}
                  </Text>
                </View>
              )}
            </View>

            {/* Botão de Conectar Manual (opcional) */}
            <View className="mt-2">
              <BotaoPadrao
                onPress={() => {
                  if (allDevices.length > 0) {
                    handleConnect(allDevices[0]);
                  } else {
                    Alert.alert(
                      "Aviso",
                      "Nenhum dispositivo disponível para conectar"
                    );
                  }
                }}
                disabled={allDevices.length === 0 || isLoading}
                varianteBackgroundLight="black"
                varianteBackgroundDark="red"
                varianteTextColor="white"
                varianteFonte="saira-medium"
              >
                {isLoading
                  ? "Conectando..."
                  : "Conectar Primeiro Dispositivo"}
              </BotaoPadrao>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}