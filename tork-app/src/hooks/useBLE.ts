import { useState, useEffect, useCallback } from "react";
import { PermissionsAndroid, Platform, Alert } from "react-native";
import { BleManager, Device, State, Subscription } from "react-native-ble-plx";
import * as ExpoDevice from "expo-device";
import { Buffer } from "buffer";

// BLE Device interface
interface BLEDevice {
  id: string;
  name: string | null;
  rssi: number | null;
}

// Characteristic Info interface
interface CharacteristicInfo {
  uuid: string;
  isReadable: boolean;
  isWritableWithResponse: boolean;
  isWritableWithoutResponse: boolean;
  isNotifiable: boolean;
  isIndicatable: boolean;
}

// Service Info interface
interface ServiceInfo {
  uuid: string;
  characteristics: CharacteristicInfo[];
}

// Connected Device with full info
interface ConnectedDeviceInfo {
  device: Device;
  services: ServiceInfo[];
  isReady: boolean;
  connectionDate: Date;
  isDiscovering: boolean;
}

// Criar uma instância única do BleManager
const bleManager = new BleManager({
  restoreStateIdentifier: "tork_ble_manager",
  restoreStateFunction: (restoredState) => {
    console.log("BLE State restored:", restoredState);
  },
});

function useBLE() {
  const [allDevices, setAllDevices] = useState<BLEDevice[]>([]);
  const [connectedDevices, setConnectedDevices] = useState<ConnectedDeviceInfo[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [bluetoothState, setBluetoothState] = useState<State>(State.Unknown);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Monitor Bluetooth state and manage connections
  useEffect(() => {
    let stateSubscription: Subscription | null = null;
    let disconnectSubscriptions: { [key: string]: Subscription } = {};
    
    const initializeBluetoothState = async () => {
      try {
        const initialState = await bleManager.state();
        console.log("📱 Initial Bluetooth state:", initialState);
        setBluetoothState(initialState);
        setIsInitialized(true);
        
        // Setup state change listener
        stateSubscription = bleManager.onStateChange((state) => {
          console.log("📱 Bluetooth state changed:", state);
          setBluetoothState(state);
          
          // Clear connections if Bluetooth is turned off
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
    
    // Setup sync interval for Bluetooth state
    const syncInterval = setInterval(async () => {
      try {
        const currentState = await bleManager.state();
        if (currentState !== bluetoothState) {
          console.log("🔄 Bluetooth state sync:", currentState);
          setBluetoothState(currentState);
        }
      } catch (error) {
        console.error("❌ Error syncing Bluetooth state:", error);
      }
    }, 3000);
    
    initializeBluetoothState();
    
    return () => {
      if (stateSubscription) {
        stateSubscription.remove();
      }
      clearInterval(syncInterval);
      
      // Clean up all disconnect listeners
      Object.values(disconnectSubscriptions).forEach(sub => sub.remove());
    };
  }, []);

  // Check if device already exists in list
  const isDuplicateDevice = (devices: BLEDevice[], nextDevice: Device) => {
    return devices.findIndex((device) => nextDevice.id === device.id) > -1;
  };

  // Check if device is already connected
  const isDeviceConnected = useCallback((deviceId: string) => {
    return connectedDevices.some(conn => conn.device.id === deviceId);
  }, [connectedDevices]);

  // Request Android 31+ permissions
  const requestAndroid31Permissions = async () => {
    try {
      const bluetoothScanPermission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        {
          title: "Bluetooth Scan Permission",
          message: "App needs Bluetooth Scan permission",
          buttonPositive: "OK",
        }
      );
      
      const bluetoothConnectPermission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        {
          title: "Bluetooth Connect Permission",
          message: "App needs Bluetooth Connect permission",
          buttonPositive: "OK",
        }
      );
      
      const fineLocationPermission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: "Location Permission",
          message: "Bluetooth Low Energy requires Location",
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

  // Request permissions based on platform
  const requestPermissions = async () => {
    try {
      if (Platform.OS === "android") {
        if ((ExpoDevice.platformApiLevel ?? -1) < 31) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            {
              title: "Location Permission",
              message: "Bluetooth Low Energy requires Location",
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

  // Scan for BLE devices
  const scanForDevices = useCallback(async () => {
    try {
      const hasPermissions = await requestPermissions();
      if (!hasPermissions) {
        console.log("❌ Permissions not granted");
        Alert.alert("Permissão Necessária", "Precisamos de permissão para acessar o Bluetooth");
        return;
      }

      if (bluetoothState !== State.PoweredOn) {
        console.log("❌ Bluetooth is not powered on");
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
          setAllDevices((prevState) => {
            if (!isDuplicateDevice(prevState, device)) {
              console.log("📱 Found device:", device.name || "Unnamed", device.id);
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

  // Stop scanning
  const stopScanning = useCallback(() => {
    try {
      bleManager.stopDeviceScan();
      setIsScanning(false);
    } catch (error) {
      console.error("❌ Stop scanning error:", error);
    }
  }, []);

  // Connect to a device
  const connectToDevice = useCallback(async (device: BLEDevice) => {
    try {
      console.log("🔌 Connecting to device:", device.id);
      setConnectionError(null);
      
      // Check if already connected
      if (isDeviceConnected(device.id)) {
        console.log("ℹ️ Device already connected:", device.id);
        const existingDevice = connectedDevices.find(d => d.device.id === device.id);
        return existingDevice?.device;
      }
      
      // Stop any ongoing scan before connecting
      bleManager.stopDeviceScan();
      setIsScanning(false);
      
      // Try to connect with timeout
      const connectionPromise = bleManager.connectToDevice(device.id, {
        requestMTU: 256,
        timeout: 30000,
      });
      
      // Add manual timeout
      const timeoutPromise = new Promise<Device>((_, reject) => {
        setTimeout(() => reject(new Error("Connection timeout")), 30000);
      });
      
      // Race between connection and timeout
      const deviceConnection = await Promise.race([connectionPromise, timeoutPromise]);
      
      console.log("✅ Device connected:", deviceConnection.id);
      
      // Setup disconnect listener for this device
      const disconnectSubscription = bleManager.onDeviceDisconnected(
        deviceConnection.id,
        (error, disconnectedDevice) => {
          if (error) {
            console.error("Disconnection error:", error);
          }
          console.log("Device disconnected:", disconnectedDevice?.id);
          
          // Remove from connected devices list
          setConnectedDevices(prev => 
            prev.filter(conn => conn.device.id !== deviceConnection.id)
          );
        }
      );
      
      // Add device to connected devices with initial state
      const newConnectedDevice: ConnectedDeviceInfo = {
        device: deviceConnection,
        services: [],
        isReady: false,
        connectionDate: new Date(),
        isDiscovering: false,
      };
      
      setConnectedDevices(prev => {
        // Check if already exists (safety check)
        if (prev.some(d => d.device.id === deviceConnection.id)) {
          return prev;
        }
        return [...prev, newConnectedDevice];
      });
      
      return deviceConnection;
      
    } catch (error: any) {
      console.error("❌ Connection error:", error);
      setConnectionError(error.message || "Unknown connection error");
      
      let errorMessage = "Falha ao conectar ao dispositivo";
      if (error.message) {
        if (error.message.includes("Device was disconnected")) {
          errorMessage = "Dispositivo desconectou inesperadamente";
        } else if (error.message.includes("Connection timeout")) {
          errorMessage = "Tempo limite de conexão - dispositivo não responde";
        } else if (error.message.includes("Bluetooth is powered off")) {
          errorMessage = "Bluetooth está desligado";
        } else {
          errorMessage = error.message;
        }
      }
      
      throw new Error(errorMessage);
    }
  }, [connectedDevices, isDeviceConnected]);

  // Disconnect from specific device or all
  const disconnectFromDevice = useCallback(async (deviceId?: string) => {
    try {
      if (deviceId) {
        console.log("🔌 Disconnecting from specific device:", deviceId);
        
        const deviceToDisconnect = connectedDevices.find(conn => conn.device.id === deviceId);
        
        if (deviceToDisconnect) {
          await bleManager.cancelDeviceConnection(deviceId);
          console.log("✅ Device disconnected:", deviceId);
          
          // Remove from connected devices list
          setConnectedDevices(prev => 
            prev.filter(conn => conn.device.id !== deviceId)
          );
        } else {
          console.log("⚠️ Device not found in connected devices list");
        }
      } else {
        // Disconnect all devices
        console.log("🔌 Disconnecting all devices");
        
        const disconnectPromises = connectedDevices.map(async (conn) => {
          try {
            await bleManager.cancelDeviceConnection(conn.device.id);
            console.log("✅ Disconnected:", conn.device.id);
          } catch (error) {
            console.error(`⚠️ Error disconnecting ${conn.device.id}:`, error);
          }
        });
        
        await Promise.all(disconnectPromises);
        
        // Clear all connected devices
        setConnectedDevices([]);
      }
      
      setConnectionError(null);
    } catch (error: any) {
      console.error("⚠️ Disconnect error:", error);
      throw error;
    }
  }, [connectedDevices]);

  // Discover services for a specific device
  const discoverServicesForDevice = useCallback(async (deviceId: string, forceRediscover = false): Promise<ServiceInfo[]> => {
    // Find device in connected devices
    const deviceInfo = connectedDevices.find(conn => conn.device.id === deviceId);
    
    if (!deviceInfo) {
      throw new Error("Device not found in connected devices");
    }

    try {
      // Mark device as discovering
      setConnectedDevices(prev => 
        prev.map(conn => 
          conn.device.id === deviceId 
            ? { ...conn, isDiscovering: true }
            : conn
        )
      );
      
      console.log("📡 Checking device connection status...");
      
      const isConnected = await deviceInfo.device.isConnected();
      console.log("Connection status:", isConnected);
      
      if (!isConnected) {
        throw new Error("Device is not connected anymore");
      }

      // If forced, rediscover
      if (forceRediscover) {
        console.log("🔄 Forcing service rediscovery...");
        try {
          await deviceInfo.device.discoverAllServicesAndCharacteristics();
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (rediscoverError) {
          console.warn("⚠️ Rediscovery failed:", rediscoverError);
        }
      }

      console.log("📋 Fetching services...");
      const services = await deviceInfo.device.services();
      console.log(`Found ${services.length} service(s)`);
      
      if (services.length === 0) {
        console.warn("⚠️ No BLE services found on this device");
        
        // Update device state
        setConnectedDevices(prev => 
          prev.map(conn => 
            conn.device.id === deviceId 
              ? { ...conn, services: [], isReady: true, isDiscovering: false }
              : conn
          )
        );
        
        return [];
      }

      const servicesWithCharacteristics: ServiceInfo[] = [];
      
      for (const service of services) {
        try {
          console.log(`  Service UUID: ${service.uuid}`);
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
        } catch (serviceError) {
          console.warn(`⚠️ Error fetching characteristics for service ${service.uuid}:`, serviceError);
        }
      }
      
      console.log("✅ Services discovery complete");
      
      // Update device with discovered services
      setConnectedDevices(prev => 
        prev.map(conn => 
          conn.device.id === deviceId 
            ? { ...conn, services: servicesWithCharacteristics, isReady: true, isDiscovering: false }
            : conn
        )
      );
      
      return servicesWithCharacteristics;
    } catch (error) {
      console.error("❌ Get services error:", error);
      
      // Update device state on error
      setConnectedDevices(prev => 
        prev.map(conn => 
          conn.device.id === deviceId 
            ? { ...conn, isDiscovering: false }
            : conn
        )
      );
      
      throw error;
    }
  }, [connectedDevices]);

  // Compatibility function for single device
  const getServicesAndCharacteristics = useCallback(async (forceRediscover = false): Promise<ServiceInfo[]> => {
    // If there are connected devices, use the first one
    if (connectedDevices.length > 0) {
      return discoverServicesForDevice(connectedDevices[0].device.id, forceRediscover);
    }
    throw new Error("No device connected");
  }, [connectedDevices, discoverServicesForDevice]);

  // Force refresh Bluetooth state
  const refreshBluetoothState = useCallback(async () => {
    try {
      const currentState = await bleManager.state();
      console.log("🔄 Refreshed Bluetooth state:", currentState);
      setBluetoothState(currentState);
      return currentState;
    } catch (error) {
      console.error("❌ Error refreshing Bluetooth state:", error);
      return bluetoothState;
    }
  }, []);

  // Clear all discovered devices
  const clearAllDevices = useCallback(() => {
    setAllDevices([]);
  }, []);

  // Get specific connected device
  const getConnectedDevice = useCallback((deviceId: string) => {
    return connectedDevices.find(conn => conn.device.id === deviceId);
  }, [connectedDevices]);

  // Get ready devices count
  const getReadyDevices = useCallback(() => {
    return connectedDevices.filter(conn => conn.isReady);
  }, [connectedDevices]);

  // Get devices that are currently discovering
  const getDiscoveringDevices = useCallback(() => {
    return connectedDevices.filter(conn => conn.isDiscovering);
  }, [connectedDevices]);

  return {
    // State
    allDevices,
    connectedDevice: connectedDevices.length > 0 ? connectedDevices[0].device : null, // For backward compatibility
    connectedDevices: connectedDevices.map(conn => conn.device), // List of connected devices
    connectedDevicesInfo: connectedDevices, // Full info of connected devices
    isScanning,
    bluetoothState,
    connectionError,
    isInitialized,
    readyDevicesCount: getReadyDevices().length,
    discoveringDevicesCount: getDiscoveringDevices().length,
    
    // Methods
    scanForDevices,
    stopScanning,
    connectToDevice,
    disconnectFromDevice,
    getServicesAndCharacteristics, // For backward compatibility
    discoverServicesForDevice, // For multiple device support
    requestPermissions,
    refreshBluetoothState,
    clearAllDevices,
    isDeviceConnected,
    getConnectedDevice,
    getReadyDevices,
  };
}

export default useBLE;