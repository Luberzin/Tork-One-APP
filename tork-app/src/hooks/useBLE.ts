import { useState, useEffect, useCallback, useRef } from "react";
import { PermissionsAndroid, Platform, Alert, AppState } from "react-native";
import { BleManager, Device, State, Subscription } from "react-native-ble-plx";
import * as ExpoDevice from "expo-device";
import { Buffer } from "buffer";
import { MAIN_SERVICE_UUID, MAIN_DATA_CHAR, shouldShowDevice, escolherCharNotificacao } from "@/constants/PTorkUUIDs";

// ==========================================
// INTERFACES
// ==========================================

interface BLEDevice {
  id: string;
  name: string | null;
  rssi: number | null;
}

interface CharacteristicInfo {
  uuid: string;
  isReadable: boolean;
  isWritableWithResponse: boolean;
  isWritableWithoutResponse: boolean;
  isNotifiable: boolean;
  isIndicatable: boolean;
}

interface ServiceInfo {
  uuid: string;
  characteristics: CharacteristicInfo[];
}

interface ConnectedDeviceInfo {
  device: Device;
  services: ServiceInfo[];
  isReady: boolean;
  connectionDate: Date;
  isDiscovering: boolean;
}

// ==========================================
// BLE MANAGER INSTANCE
// ==========================================

const bleManager = new BleManager({
  restoreStateIdentifier: "tork_ble_manager",
  restoreStateFunction: (restoredState) => {
    console.log("BLE State restored:", restoredState);
  },
});

export default function useBLE() {
  const [allDevices, setAllDevices] = useState<BLEDevice[]>([]);
  const [connectedDevices, setConnectedDevices] = useState<ConnectedDeviceInfo[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [bluetoothState, setBluetoothState] = useState<State>(State.Unknown);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [lastNotificationData, setLastNotificationData] = useState<{ bytes: number[]; text: string; deviceId: string; timestamp: Date } | null>(null);
  
  // Refs
  const isMountedRef = useRef(true);
  const appStateRef = useRef(AppState.currentState);

  // ==========================================
  // HELPER: MAP SERVICES
  // ==========================================
  
  const mapDeviceServices = async (device: Device): Promise<ServiceInfo[]> => {
    try {
      const services = await device.services();
      const servicesWithCharacteristics: ServiceInfo[] = [];

      for (const service of services) {
        try {
          const characteristics = await service.characteristics();
          servicesWithCharacteristics.push({
            uuid: service.uuid,
            characteristics: characteristics.map((char) => ({
              uuid: char.uuid,
              isReadable: char.isReadable,
              isWritableWithResponse: char.isWritableWithResponse,
              isWritableWithoutResponse: char.isWritableWithoutResponse,
              isNotifiable: char.isNotifiable,
              isIndicatable: char.isIndicatable,
            })),
          });
        } catch (error) {
          console.warn(`⚠️ Erro ao ler características do serviço ${service.uuid}`, error);
        }
      }
      return servicesWithCharacteristics;
    } catch (error) {
      console.error("❌ Erro ao mapear serviços:", error);
      return [];
    }
  };

  // ==========================================
  // STATE MANAGEMENT - SEM AUTO-RECONNECT
  // ==========================================

  useEffect(() => {
    let stateSubscription: Subscription | null = null;
    
    const initializeBluetoothState = async () => {
      try {
        const initialState = await bleManager.state();
        console.log("📱 Estado inicial do Bluetooth:", initialState);
        setBluetoothState(initialState);
        
        // Marca como inicializado IMEDIATAMENTE
        setIsInitialized(true);
        console.log("✅ BLE Manager inicializado");
        
        // Configura listener de estado (simples)
        stateSubscription = bleManager.onStateChange((state) => {
          console.log("📱 Mudança de estado do Bluetooth:", state);
          setBluetoothState(state);
          
          if (state === State.PoweredOff) {
            console.log("🔌 Bluetooth desligado - limpando estado local");
            setConnectedDevices([]);
            setConnectionError("Bluetooth foi desligado");
          }
        }, true);
        
      } catch (error) {
        console.error("❌ Erro na inicialização do BLE:", error);
        setIsInitialized(true); // Marca como inicializado mesmo com erro
      }
    };
    
    // Monitor simples do estado do app
    const appStateSubscription = AppState.addEventListener('change', (nextAppState) => {
      console.log("📱 Estado do app:", appStateRef.current, "->", nextAppState);
      appStateRef.current = nextAppState;
      
      // Quando o app vai para background, para o scan
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        console.log("⏸️ App em background - parando scan");
        try {
          bleManager.stopDeviceScan();
          setIsScanning(false);
        } catch (e) {}
      }
    });
    
    initializeBluetoothState();
    
    return () => {
      isMountedRef.current = false;
      if (stateSubscription) stateSubscription.remove();
      appStateSubscription.remove();
      stopScanning();
    };
  }, []);

  // ==========================================
  // PERMISSIONS
  // ==========================================

  const requestAndroid31Permissions = async () => {
    try {
      const bluetoothScanPermission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        {
          title: "Permissão de Scan",
          message: "O aplicativo precisa procurar dispositivos Bluetooth",
          buttonPositive: "OK",
        }
      );
      
      const bluetoothConnectPermission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        {
          title: "Permissão de Conexão",
          message: "O aplicativo precisa conectar a dispositivos Bluetooth",
          buttonPositive: "OK",
        }
      );
      
      const fineLocationPermission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: "Permissão de Localização",
          message: "Bluetooth Low Energy requer acesso à localização",
          buttonPositive: "OK",
        }
      );

      return (
        bluetoothScanPermission === "granted" &&
        bluetoothConnectPermission === "granted" &&
        fineLocationPermission === "granted"
      );
    } catch (error) {
      console.error("❌ Permission request error:", error);
      return false;
    }
  };

  const requestPermissions = async () => {
    try {
      if (Platform.OS === "android") {
        if ((ExpoDevice.platformApiLevel ?? -1) < 31) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            {
              title: "Permissão de Localização",
              message: "Bluetooth Low Energy requer acesso à localização",
              buttonPositive: "OK",
            }
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        } else {
          return await requestAndroid31Permissions();
        }
      } else {
        return true;
      }
    } catch (error) {
      console.error("❌ Request permissions error:", error);
      return false;
    }
  };

  // ==========================================
  // SCANNING
  // ==========================================

  const isDuplicateDevice = (devices: BLEDevice[], nextDevice: Device) => {
    return devices.findIndex((device) => nextDevice.id === device.id) > -1;
  };

  const scanForDevices = useCallback(async () => {
    if (isScanning) {
      console.log("⚠️ Scan já em andamento, ignorando nova solicitação");
      return;
    }

    try {
      const hasPermissions = await requestPermissions();
      if (!hasPermissions) {
        Alert.alert("Permissão Necessária", "Precisamos de permissão para acessar o Bluetooth");
        return;
      }

      if (bluetoothState !== State.PoweredOn) {
        Alert.alert("Bluetooth Desligado", "Por favor, ligue o Bluetooth para procurar dispositivos");
        return;
      }

      // Parar qualquer scan anterior antes de iniciar um novo
      try {
        bleManager.stopDeviceScan();
      } catch (e) {
        console.warn("Aviso ao parar scan anterior:", e);
      }

      setIsScanning(true);
      setAllDevices([]);
      setConnectionError(null);

      bleManager.startDeviceScan(null, null, (error, device) => {
        if (error) {
          console.error("❌ Scan error:", error);
          setIsScanning(false);
          return;
        }

        if (device) {
          if (shouldShowDevice(device)) {
            setAllDevices((prevState) => {
              if (!isDuplicateDevice(prevState, device)) {
                console.log("📱 Dispositivo encontrado:", device.name, device.id);
                return [
                  ...prevState,
                  {
                    id: device.id,
                    name: device.name,
                    rssi: device.rssi,
                  },
                ];
              }
              return prevState;
            });
          }
        }
      });

      // Stop scanning after 15 seconds
      setTimeout(() => {
        stopScanning();
      }, 15000);
    } catch (error) {
      console.error("❌ Scan error:", error);
      setIsScanning(false);
    }
  }, [bluetoothState, isScanning]);

  const stopScanning = useCallback(() => {
    try {
      bleManager.stopDeviceScan();
      setIsScanning(false);
    } catch (error) {
      console.error("❌ Stop scanning error:", error);
    }
  }, []);

  // ==========================================
  // CONEXÃO SIMPLES - SEM AUTO-RECONNECT
  // ==========================================

  const isDeviceConnected = useCallback((deviceId: string) => {
    return connectedDevices.some(conn => conn.device.id === deviceId);
  }, [connectedDevices]);

  const connectToDevice = useCallback(async (device: BLEDevice) => {
    try {
      console.log("🔌 Conectando ao dispositivo:", device.id);
      setConnectionError(null);
      
      // 1. Verificar se já está conectado
      if (isDeviceConnected(device.id)) {
        console.log("ℹ️ Dispositivo já conectado:", device.id);
        const existingDevice = connectedDevices.find(d => d.device.id === device.id);
        return existingDevice?.device;
      }
      
      // 2. Parar scan
      bleManager.stopDeviceScan();
      setIsScanning(false);
      
      // 3. Verificar estado do Bluetooth
      const currentState = await bleManager.state();
      if (currentState !== State.PoweredOn) {
        throw new Error("Bluetooth está desligado");
      }
      
      // 4. Conectar
      // Removido requestMTU: 517 pois pode causar instabilidade em módulos HM-10/CC2541
      const deviceConnection = await bleManager.connectToDevice(device.id, {
        timeout: 15000,
      });
      
      console.log("✅ Dispositivo conectado:", deviceConnection.id);
      
      // Pequeno delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 5. Descobrir serviços
      console.log("🔍 Descobrindo serviços...");
      await deviceConnection.discoverAllServicesAndCharacteristics();
      console.log("✅ Serviços descobertos");
      
      // 6. Mapear serviços
      const mappedServices = await mapDeviceServices(deviceConnection);

      // (Bug #5) Ativa as notificações (StartUpdatesAsync eq.) para que as respostas possam ser recebidas
      // HM-10 notifica na FFE1; a antena VG6328A notifica na FFE2 (escrita segue na FFE1)
      const notifyChar = escolherCharNotificacao(mappedServices);
      console.log(`🔔 Notificação na ${notifyChar.slice(4, 8).toUpperCase()}`);
      deviceConnection.monitorCharacteristicForService(
        MAIN_SERVICE_UUID,
        notifyChar,
        (error, characteristic) => {
          if (error) {
            console.log("⚠️ Erro no monitoramento (Notificação)", error);
            return;
          }
          if (characteristic?.value) {
            // Decodifica só para logar
            const dec = Buffer.from(characteristic.value, 'base64');
            const bytes = Array.from(dec);
            console.log(`📡 Notificação de ${deviceConnection.id}:`, bytes);
            setLastNotificationData({
                bytes: bytes,
                text: dec.toString('utf-8'),
                deviceId: deviceConnection.id,
                timestamp: new Date()
            });
          }
        }
      );

      // Pequeno delay para garantir que o monitor está ativo
      await new Promise(resolve => setTimeout(resolve, 500));

      try {
        const cmdStatusBase64 = Buffer.from([115]).toString('base64');
        // Tenta enviar pedido de status 's' (byte 115)
        // Usamos WithoutResponse pois é mais comum para comandos rápidos em HM-10
        await deviceConnection.writeCharacteristicWithoutResponseForService(
          MAIN_SERVICE_UUID,
          MAIN_DATA_CHAR,
          cmdStatusBase64
        );
        console.log("✅ Pedido de status 's' enviado (WithoutResponse).");
      } catch (e) {
        console.log("⚠️ Falha ao enviar 's' inicial, tentando WithResponse...", e);
        try {
          const cmdStatusBase64 = Buffer.from([115]).toString('base64');
          await deviceConnection.writeCharacteristicWithResponseForService(
            MAIN_SERVICE_UUID,
            MAIN_DATA_CHAR,
            cmdStatusBase64
          );
        } catch (e2) {
          console.log("⚠️ Não foi possível enviar pedido de status inicial.");
        }
      }
      
      // 7. Configurar listener de desconexão
      bleManager.onDeviceDisconnected(
        deviceConnection.id,
        (error, disconnectedDevice) => {
          console.log("🔌 Dispositivo desconectado:", deviceConnection.id);
          setConnectedDevices(prev => 
            prev.filter(conn => conn.device.id !== deviceConnection.id)
          );
        }
      );
      
      // 8. Adicionar ao estado
      const newConnectedDevice: ConnectedDeviceInfo = {
        device: deviceConnection,
        services: mappedServices,
        isReady: true,
        connectionDate: new Date(),
        isDiscovering: false,
      };
      
      setConnectedDevices(prev => {
        if (prev.some(d => d.device.id === deviceConnection.id)) return prev;
        return [...prev, newConnectedDevice];
      });
      
      return deviceConnection;
      
    } catch (error: any) {
      console.error("❌ Erro na conexão:", error);
      
      // Tratamento simples de erro
      let errorMessage = "Falha ao conectar ao dispositivo";
      if (error?.message) {
        if (error.message.includes("timeout")) {
          errorMessage = "Timeout - verifique se o dispositivo está ligado e próximo";
        } else if (error.message.includes("Bluetooth is powered off")) {
          errorMessage = "Bluetooth está desligado";
        } else {
          errorMessage = error.message;
        }
      }
      
      setConnectionError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [connectedDevices, isDeviceConnected]);

  const disconnectFromDevice = useCallback(async (deviceId?: string) => {
    try {
      if (deviceId) {
        console.log("🔌 Desconectando dispositivo:", deviceId);
        await bleManager.cancelDeviceConnection(deviceId);
        setConnectedDevices(prev => prev.filter(conn => conn.device.id !== deviceId));
      } else {
        console.log("🔌 Desconectando todos os dispositivos");
        await Promise.all(connectedDevices.map(c => bleManager.cancelDeviceConnection(c.device.id)));
        setConnectedDevices([]);
      }
      setConnectionError(null);
    } catch (error: any) {
      console.error("⚠️ Erro ao desconectar:", error);
      throw error;
    }
  }, [connectedDevices]);

  // ==========================================
  // FUNÇÃO DE RECUPERAÇÃO (APENAS RETORNA LISTA, NÃO CONECTA)
  // ==========================================

  const recuperarDispositivosJaConectados = useCallback(async () => {
    try {
      console.log("🔍 Verificando dispositivos conectados ao sistema...");
      
      const YOUR_SERVICE_UUID = [MAIN_SERVICE_UUID]; 
      const devices = await bleManager.connectedDevices(YOUR_SERVICE_UUID);
      
      console.log(`📱 Sistema reporta ${devices.length} dispositivo(s) conectado(s)`);
      
      // APENAS retorna a lista, NÃO tenta conectar
      return devices;
    } catch (error) {
      console.error("❌ Erro ao verificar dispositivos conectados:", error);
      return [];
    }
  }, []);

  // ==========================================
  // UTILS & GETTERS
  // ==========================================

  const discoverServicesForDevice = useCallback(async (deviceId: string) => {
    const deviceInfo = connectedDevices.find(conn => conn.device.id === deviceId);
    if (!deviceInfo) throw new Error("Device not found");
    return deviceInfo.services; 
  }, [connectedDevices]);

  const getServicesAndCharacteristics = useCallback(async (forceRediscover = false): Promise<ServiceInfo[]> => {
    if (connectedDevices.length > 0) {
      if (forceRediscover) {
        await connectedDevices[0].device.discoverAllServicesAndCharacteristics();
        const updatedServices = await mapDeviceServices(connectedDevices[0].device);
        setConnectedDevices(prev => prev.map(d => 
          d.device.id === connectedDevices[0].device.id 
            ? {...d, services: updatedServices} 
            : d
        ));
        return updatedServices;
      }
      return connectedDevices[0].services;
    }
    throw new Error("No device connected");
  }, [connectedDevices]);

  const clearAllDevices = useCallback(() => setAllDevices([]), []);

  // ==========================================
  // ESCRITA DE DADOS BLE
  // ==========================================

  /**
   * Escreve em uma característica BLE específica
   * @param serviceUUID UUID do serviço
   * @param characteristicUUID UUID da característica
   * @param value Valor em base64
   * @param withResponse Se deve aguardar resposta (default: true)
   * @param deviceId ID do dispositivo (opcional, usa o primeiro conectado)
   */
  const writeCharacteristic = useCallback(async (
    serviceUUID: string,
    characteristicUUID: string,
    value: string, // Recebe base64 diretamente
    withResponse: boolean = true,
    deviceId?: string
  ): Promise<void> => {
    const targetDevice = deviceId 
      ? connectedDevices.find(d => d.device.id === deviceId)
      : connectedDevices[0];

    if (!targetDevice) {
      throw new Error("Nenhum dispositivo conectado");
    }

    try {
      console.log(`📤 WRITE DEBUG:`);
      console.log(`   Service: ${serviceUUID}`);
      console.log(`   Characteristic: ${characteristicUUID}`);
      console.log(`   Value (base64): ${value}`);
      console.log(`   With response: ${withResponse}`);
      
      // Decodificar base64 para ver bytes originais (apenas debug)
      try {
        const decoded = Buffer.from(value, 'base64');
        const bytes = Array.from(decoded);
        console.log(`   Bytes: [${bytes.join(', ')}]`);
      } catch (e) {
        console.log(`   Não foi possível decodificar bytes para debug`);
      }
      
      if (withResponse) {
        await targetDevice.device.writeCharacteristicWithResponseForService(
          serviceUUID,
          characteristicUUID,
          value // Já está em base64
        );
      } else {
        await targetDevice.device.writeCharacteristicWithoutResponseForService(
          serviceUUID,
          characteristicUUID,
          value
        );
      }
      
      console.log(`✅ Write completed`);
    } catch (error) {
      console.error("❌ Write characteristic error:", error);
      throw error;
    }
  }, [connectedDevices]);

  /**
   * Escreve um byte para o dispositivo BLE conectado (característica principal)
   * @param value Valor do byte a ser enviado (0-255)
   * @param deviceId ID do dispositivo (opcional, usa o primeiro conectado)
   */
  const writeByteToDevice = useCallback(async (
    value: number, 
    deviceId?: string
  ): Promise<boolean> => {
    try {
      // Encontrar o dispositivo
      const targetDevice = deviceId 
        ? connectedDevices.find(d => d.device.id === deviceId)
        : connectedDevices[0];

      if (!targetDevice) {
        console.error("❌ Nenhum dispositivo conectado para escrita");
        throw new Error("Nenhum dispositivo conectado");
      }

      if (!targetDevice.isReady) {
        console.error("❌ Dispositivo não está pronto para comunicação");
        throw new Error("Dispositivo não está pronto");
      }

      // Converter byte para Base64
      const data = Buffer.from([value]).toString('base64');

      console.log(`📤 WRITE BYTE DEBUG: Byte: ${value} (Base64: ${data}) para ${targetDevice.device.id}`);

      // Tenta enviar com resposta, se falhar tenta sem resposta
      try {
        await targetDevice.device.writeCharacteristicWithResponseForService(
          MAIN_SERVICE_UUID,
          MAIN_DATA_CHAR,
          data
        );
        console.log(`✅ Byte ${value} enviado com sucesso (WithResponse)`);
      } catch (error) {
        console.log(`⚠️ WithResponse falhou para byte ${value}, tentando WithoutResponse...`);
        await targetDevice.device.writeCharacteristicWithoutResponseForService(
          MAIN_SERVICE_UUID,
          MAIN_DATA_CHAR,
          data
        );
        console.log(`✅ Byte ${value} enviado com sucesso (WithoutResponse)`);
      }
      
      return true;

    } catch (error: any) {
      const errorMsg = error?.message || error?.reason || 'Erro desconhecido ao escrever';
      console.error(`❌ Erro ao escrever byte: ${errorMsg}`);
      setConnectionError(errorMsg);
      throw error;
    }
  }, [connectedDevices]);

  /**
   * Escreve múltiplos bytes para o dispositivo BLE conectado
   * @param values Array de bytes a serem enviados
   * @param deviceId ID do dispositivo (opcional)
   */
  const writeBytesToDevice = useCallback(async (
    values: number[], 
    deviceId?: string
  ): Promise<boolean> => {
    try {
      const targetDevice = deviceId 
        ? connectedDevices.find(d => d.device.id === deviceId)
        : connectedDevices[0];

      if (!targetDevice) {
        console.error("❌ Nenhum dispositivo conectado para escrita");
        throw new Error("Nenhum dispositivo conectado");
      }

      if (!targetDevice.isReady) {
        console.error("❌ Dispositivo não está pronto para comunicação");
        throw new Error("Dispositivo não está pronto");
      }

      // Converter array de bytes para Base64
      const data = Buffer.from(values).toString('base64');

      console.log(`📤 WRITE BYTES DEBUG: Bytes: [${values.join(', ')}] (Base64: ${data}) para ${targetDevice.device.id}`);

      // Tenta enviar com resposta, se falhar tenta sem resposta
      try {
        await targetDevice.device.writeCharacteristicWithResponseForService(
          MAIN_SERVICE_UUID,
          MAIN_DATA_CHAR,
          data
        );
        console.log(`✅ Bytes [${values}] enviados com sucesso (WithResponse)`);
      } catch (error) {
        console.log(`⚠️ WithResponse falhou para bytes [${values}], tentando WithoutResponse...`);
        await targetDevice.device.writeCharacteristicWithoutResponseForService(
          MAIN_SERVICE_UUID,
          MAIN_DATA_CHAR,
          data
        );
        console.log(`✅ Bytes [${values}] enviados com sucesso (WithoutResponse)`);
      }

      return true;

    } catch (error: any) {
      const errorMsg = error?.message || error?.reason || 'Erro desconhecido ao escrever';
      console.error(`❌ Erro ao escrever bytes: ${errorMsg}`);
      setConnectionError(errorMsg);
      throw error;
    }
  }, [connectedDevices]);

  // ==========================================
  // LEITURA DE DADOS BLE
  // ==========================================

  /**
   * Lê uma característica BLE específica
   * @param serviceUUID UUID do serviço
   * @param characteristicUUID UUID da característica
   * @param deviceId ID do dispositivo (opcional, usa o primeiro conectado)
   * @returns Objeto com valor em diferentes formatos (base64, string, bytes)
   */
  const readCharacteristic = useCallback(async (
    serviceUUID: string,
    characteristicUUID: string,
    deviceId?: string
  ): Promise<{ base64: string; text: string; bytes: number[] }> => {
    const targetDevice = deviceId 
      ? connectedDevices.find(d => d.device.id === deviceId)
      : connectedDevices[0];

    if (!targetDevice) {
      throw new Error("Nenhum dispositivo conectado");
    }

    if (!targetDevice.isReady) {
      throw new Error("Dispositivo não está pronto para comunicação");
    }

    try {
      console.log(`📖 READ DEBUG:`);
      console.log(`   Device: ${targetDevice.device.name || targetDevice.device.id}`);
      console.log(`   Service: ${serviceUUID}`);
      console.log(`   Characteristic: ${characteristicUUID}`);

      const characteristic = await targetDevice.device.readCharacteristicForService(
        serviceUUID,
        characteristicUUID
      );

      if (characteristic.value) {
        const base64Value = characteristic.value;
        const decodedBuffer = Buffer.from(base64Value, 'base64');
        const bytes = Array.from(decodedBuffer);
        const textValue = decodedBuffer.toString('utf-8');

        console.log(`✅ Read completed:`);
        console.log(`   Base64: ${base64Value}`);
        console.log(`   Bytes: [${bytes.join(', ')}]`);
        console.log(`   Text: ${textValue}`);

        return {
          base64: base64Value,
          text: textValue,
          bytes: bytes,
        };
      }

      console.log(`⚠️ Característica sem valor`);
      return { base64: '', text: '', bytes: [] };

    } catch (error: any) {
      const errorMsg = error?.message || error?.reason || 'Erro desconhecido ao ler';
      console.error(`❌ Read characteristic error: ${errorMsg}`);
      setConnectionError(errorMsg);
      throw error;
    }
  }, [connectedDevices]);

  /**
   * Lê o valor da característica principal do dispositivo
   * @param deviceId ID do dispositivo (opcional)
   * @returns Objeto com valor em diferentes formatos
   */
  const readFromDevice = useCallback(async (
    deviceId?: string
  ): Promise<{ base64: string; text: string; bytes: number[] }> => {
    return readCharacteristic(MAIN_SERVICE_UUID, MAIN_DATA_CHAR, deviceId);
  }, [readCharacteristic]);

  return {
    // State
    allDevices,
    connectedDevice: connectedDevices.length > 0 ? connectedDevices[0].device : null,
    connectedDevices,
    isScanning,
    bluetoothState,
    connectionError,
    isInitialized,
    lastNotificationData,
    
    // Methods
    scanForDevices,
    stopScanning,
    connectToDevice,
    disconnectFromDevice,
    getServicesAndCharacteristics,
    clearAllDevices,
    discoverServicesForDevice,
    recuperarDispositivosJaConectados,
    isDeviceConnected,
    
    // Write methods
    writeCharacteristic,
    writeByteToDevice,
    writeBytesToDevice,
    
    // Read methods
    readCharacteristic,
    readFromDevice,
  };
}