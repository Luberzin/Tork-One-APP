import { useState, useEffect, useCallback } from "react";
import { PermissionsAndroid, Platform, Alert } from "react-native";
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

  // ==========================================
  // HELPER: MAP SERVICES
  // ==========================================
  
  // Função auxiliar para mapear serviços logo após conectar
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
  // STATE MANAGEMENT
  // ==========================================

  useEffect(() => {
    let stateSubscription: Subscription | null = null;
    
    const initializeBluetoothState = async () => {
      try {
        const initialState = await bleManager.state();
        console.log("📱 Initial Bluetooth state:", initialState);
        setBluetoothState(initialState);
        setIsInitialized(true);
        
        stateSubscription = bleManager.onStateChange((state) => {
          console.log("📱 Bluetooth state changed:", state);
          setBluetoothState(state);
          
          if (state === State.PoweredOff) {
            console.log("🔌 Bluetooth desligado - limpando conexões");
            setConnectedDevices([]);
            setConnectionError("Bluetooth foi desligado");
          }
        }, true);
        
      } catch (error) {
        console.error("❌ Error getting initial Bluetooth state:", error);
        setIsInitialized(true);
      }
    };
    
    // Sync interval
    const syncInterval = setInterval(async () => {
      try {
        const currentState = await bleManager.state();
        if (currentState !== bluetoothState) {
          setBluetoothState(currentState);
        }
      } catch (error) {
        console.error("❌ Error syncing Bluetooth state:", error);
      }
    }, 3000);
    
    initializeBluetoothState();
    
    return () => {
      if (stateSubscription) stateSubscription.remove();
      clearInterval(syncInterval);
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
          // --- FILTRO ATUALIZADO ---
          // Agora passamos o dispositivo diretamente. A lógica de qual nome aceitar
          // está encapsulada dentro do shouldShowDevice no arquivo bleConfig.
          if (shouldShowDevice(device)) {
            
            setAllDevices((prevState) => {
              if (!isDuplicateDevice(prevState, device)) {
                console.log("📱 Found VALID device:", device.name, device.id);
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
  // CONNECTION 
  // ==========================================

  const isDeviceConnected = useCallback((deviceId: string) => {
    return connectedDevices.some(conn => conn.device.id === deviceId);
  }, [connectedDevices]);

  const connectToDevice = useCallback(async (device: BLEDevice) => {
    try {
      console.log("🔌 Connecting to device:", device.id);
      setConnectionError(null);
      
      // 1. Check if already connected
      if (isDeviceConnected(device.id)) {
        console.log("ℹ️ Device already connected:", device.id);
        const existingDevice = connectedDevices.find(d => d.device.id === device.id);
        return existingDevice?.device;
      }
      
      // 2. Stop scan
      bleManager.stopDeviceScan();
      setIsScanning(false);
      
      // 3. Connect with timeout
      // USANDO MTU 517 (Igual ao código antigo para estabilidade)
      const connectionPromise = bleManager.connectToDevice(device.id, {
        requestMTU: 517, 
        timeout: 20000,
      });
      
      const timeoutPromise = new Promise<Device>((_, reject) => {
        setTimeout(() => reject(new Error("Connection timeout")), 20000);
      });
      
      const deviceConnection = await Promise.race([connectionPromise, timeoutPromise]);
      console.log("✅ Device Connected (Link Layer):", deviceConnection.id);
      
      // =====================================================================
      // HANDSHAKE LÓGICO (Crítico para estabilidade)
      // =====================================================================
      
      // 4. Wait de 500ms
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log("🔍 Auto-discovering services...");
      
      // 5. Discover Services IMMEDIATELY
      await deviceConnection.discoverAllServicesAndCharacteristics();
      console.log("✅ Services Discovered");
      
      // 6. Map services immediately
      const mappedServices = await mapDeviceServices(deviceConnection);
      
      // =====================================================================

      // 7. Setup disconnect listener
      bleManager.onDeviceDisconnected(
        deviceConnection.id,
        (error, disconnectedDevice) => {
          if (error) console.error("Disconnection error:", error);
          console.log("Device disconnected:", disconnectedDevice?.id);
          
          setConnectedDevices(prev => 
            prev.filter(conn => conn.device.id !== deviceConnection.id)
          );
        }
      );
      
      // 8. Add to state (Already READY)
      const newConnectedDevice: ConnectedDeviceInfo = {
        device: deviceConnection,
        services: mappedServices,
        isReady: true, // Já entra como pronto!
        connectionDate: new Date(),
        isDiscovering: false,
      };
      
      setConnectedDevices(prev => {
        if (prev.some(d => d.device.id === deviceConnection.id)) return prev;
        return [...prev, newConnectedDevice];
      });
      
      return deviceConnection;
      
    } catch (error: any) {
      console.error("❌ Connection error:", error);
      
      // Tratamento de mensagens de erro
      let errorMessage = "Falha ao conectar ao dispositivo";
      if (error.message) {
        if (error.message.includes("Device was disconnected")) {
          errorMessage = "Dispositivo desconectou inesperadamente";
        } else if (error.message.includes("Connection timeout")) {
          errorMessage = "Tempo limite - verifique se o dispositivo está ligado";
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
        console.log("🔌 Disconnecting specific:", deviceId);
        await bleManager.cancelDeviceConnection(deviceId);
        setConnectedDevices(prev => prev.filter(conn => conn.device.id !== deviceId));
      } else {
        console.log("🔌 Disconnecting all devices");
        await Promise.all(connectedDevices.map(c => bleManager.cancelDeviceConnection(c.device.id)));
        setConnectedDevices([]);
      }
      setConnectionError(null);
    } catch (error: any) {
      console.error("⚠️ Disconnect error:", error);
      throw error;
    }
  }, [connectedDevices]);


  const recuperarDispositivosJaConectados = async () => {
    try {
      
      const YOUR_SERVICE_UUID = [MAIN_SERVICE_UUID]; 
      // Deixe array vazio [] se quiser tentar pegar tudo (funciona mal no iOS) ou coloque ['UUID_AQUI']
      
      const devices = await bleManager.connectedDevices(YOUR_SERVICE_UUID);

      for (const device of devices) {
        
        await connectToDevice(device); 
      }
    } catch (error) {
      console.error("Erro ao recuperar conectados:", error);
    }
  };
  // ==========================================
  // UTILS & GETTERS
  // ==========================================

  // Ainda mantemos essa função caso precise forçar um rediscovery manual,
  // mas o connectToDevice já faz o trabalho pesado agora.
  const discoverServicesForDevice = useCallback(async (deviceId: string) => {
    const deviceInfo = connectedDevices.find(conn => conn.device.id === deviceId);
    if (!deviceInfo) throw new Error("Device not found");
    
    // Apenas retorna o que já temos, ou força redescobrir se necessário
    return deviceInfo.services; 
  }, [connectedDevices]);

  // Compatibilidade com código legado (pega o primeiro device)
  const getServicesAndCharacteristics = useCallback(async (forceRediscover = false): Promise<ServiceInfo[]> => {
    if (connectedDevices.length > 0) {
      // Se forçar, rodamos o processo de novo, senão retornamos o cache
      if (forceRediscover) {
         await connectedDevices[0].device.discoverAllServicesAndCharacteristics();
         const updatedServices = await mapDeviceServices(connectedDevices[0].device);
         // Atualiza o estado
         setConnectedDevices(prev => prev.map(d => d.device.id === connectedDevices[0].device.id ? {...d, services: updatedServices} : d));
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
    connectedDevice: connectedDevices.length > 0 ? connectedDevices[0].device : null, // Retrocompatibilidade
    connectedDevices, // Novo array de múltiplos devices
    isScanning,
    bluetoothState,
    connectionError,
    
    // Methods
    scanForDevices,
    stopScanning,
    connectToDevice,
    disconnectFromDevice,
    getServicesAndCharacteristics,
    clearAllDevices,
    discoverServicesForDevice,
    recuperarDispositivosJaConectados
  };
}