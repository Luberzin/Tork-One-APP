import { useState, useEffect, useCallback, useRef } from "react";
import { PermissionsAndroid, Platform, Alert, AppState } from "react-native";
import { BleManager, Device, State, Subscription } from "react-native-ble-plx";
import * as ExpoDevice from "expo-device";
import { Buffer } from "buffer";
import { MAIN_SERVICE_UUID, shouldShowDevice } from "@/constants/PTorkUUIDs"; 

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
  }, [bluetoothState]);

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
      const deviceConnection = await bleManager.connectToDevice(device.id, {
        requestMTU: 517,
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

  return {
    // State
    allDevices,
    connectedDevice: connectedDevices.length > 0 ? connectedDevices[0].device : null,
    connectedDevices,
    isScanning,
    bluetoothState,
    connectionError,
    isInitialized,
    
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
  };
}