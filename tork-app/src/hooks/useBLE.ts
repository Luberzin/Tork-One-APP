import { useState, useEffect, useCallback } from "react";
import { PermissionsAndroid, Platform } from "react-native";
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

// Criar uma instância única do BleManager
const bleManager = new BleManager({
  restoreStateIdentifier: "tork_ble_manager",
  restoreStateFunction: (restoredState) => {
    console.log("BLE State restored:", restoredState);
  },
});

function useBLE() {
  const [allDevices, setAllDevices] = useState<BLEDevice[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<Device | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [bluetoothState, setBluetoothState] = useState<State>(State.Unknown);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Monitor Bluetooth state
  useEffect(() => {
    const subscription = bleManager.onStateChange((state) => {
      console.log("📱 Bluetooth state changed:", state);
      setBluetoothState(state);
      if (state === State.PoweredOn) {
        subscription.remove();
      }
    }, true);

    return () => {
      subscription.remove();
    };
  }, []);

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

  // Check if device already exists in list
  const isDuplicateDevice = (devices: BLEDevice[], nextDevice: Device) => {
    return devices.findIndex((device) => nextDevice.id === device.id) > -1;
  };

  // Scan for BLE devices
  const scanForDevices = useCallback(async () => {
    try {
      const hasPermissions = await requestPermissions();
      if (!hasPermissions) {
        console.log("❌ Permissions not granted");
        return;
      }

      if (bluetoothState !== State.PoweredOn) {
        console.log("❌ Bluetooth is not powered on");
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

  // Connect to a device - VERSÃO MAIS SEGURA
  const connectToDevice = useCallback(async (device: BLEDevice) => {
    try {
      console.log("🔌 Connecting to device:", device.id);
      setConnectionError(null);
      
      // Stop any ongoing scan before connecting
      bleManager.stopDeviceScan();
      setIsScanning(false);
      
      // Primeiro tente cancelar qualquer conexão existente
      if (connectedDevice) {
        try {
          await bleManager.cancelDeviceConnection(connectedDevice.id);
        } catch (cancelError) {
          // Ignore cancel errors
          console.log("ℹ️ No previous connection to cancel");
        }
      }
      
      // Tente conectar com timeout
      const connectionPromise = bleManager.connectToDevice(device.id, {
        requestMTU: 256,
        timeout: 30000, // 30 segundos timeout
      });
      
      // Adicionar timeout manual
      const timeoutPromise = new Promise<Device>((_, reject) => {
        setTimeout(() => reject(new Error("Connection timeout")), 30000);
      });
      
      // Race entre conexão e timeout
      const deviceConnection = await Promise.race([connectionPromise, timeoutPromise]);
      
      console.log("✅ Device connected:", deviceConnection.id);
      setConnectedDevice(deviceConnection);
      
      // Adicionar pequeno delay antes de descobrir serviços
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Tentar descobrir serviços
      try {
        console.log("🔍 Discovering services and characteristics...");
        await deviceConnection.discoverAllServicesAndCharacteristics();
        console.log("✅ Discovery complete");
      } catch (discoveryError) {
        console.warn("⚠️ Service discovery failed:", discoveryError);
        // Continue mesmo com falha na descoberta
      }
      
      return deviceConnection;
      
    } catch (error: any) {
      console.error("❌ Connection error:", error);
      setConnectionError(error.message || "Unknown connection error");
      setConnectedDevice(null);
      
      // Formatar mensagem de erro amigável
      let errorMessage = "Failed to connect to device";
      if (error.message) {
        if (error.message.includes("Device was disconnected")) {
          errorMessage = "Device disconnected unexpectedly";
        } else if (error.message.includes("Connection timeout")) {
          errorMessage = "Connection timeout - device not responding";
        } else {
          errorMessage = error.message;
        }
      }
      
      throw new Error(errorMessage);
    }
  }, [connectedDevice]);

  // Disconnect from device
  const disconnectFromDevice = useCallback(async () => {
    if (connectedDevice) {
      try {
        console.log("🔌 Disconnecting from device:", connectedDevice.id);
        await bleManager.cancelDeviceConnection(connectedDevice.id);
        console.log("✅ Disconnected successfully");
      } catch (error: any) {
        console.error("⚠️ Disconnect error (may already be disconnected):", error);
      } finally {
        setConnectedDevice(null);
        setConnectionError(null);
      }
    }
  }, [connectedDevice]);

  // Clean up and cancel all connections
  const cleanup = useCallback(async () => {
    try {
      console.log("🧹 Cleaning up BLE connections...");
      bleManager.stopDeviceScan();
      setIsScanning(false);
      
      if (connectedDevice) {
        await disconnectFromDevice();
      }
      
      console.log("✅ Cleanup complete");
    } catch (error) {
      console.error("⚠️ Cleanup error:", error);
    }
  }, [connectedDevice, disconnectFromDevice]);

  // Read from a characteristic
  const readCharacteristic = useCallback(async (
    serviceUUID: string,
    characteristicUUID: string
  ): Promise<string> => {
    if (!connectedDevice) {
      throw new Error("No device connected");
    }

    try {
      console.log(`📖 Reading characteristic ${characteristicUUID}...`);
      
      const characteristic = await connectedDevice.readCharacteristicForService(
        serviceUUID,
        characteristicUUID
      );

      if (characteristic.value) {
        const decodedValue = Buffer.from(characteristic.value, "base64").toString("utf-8");
        console.log(`✅ Read value: ${decodedValue}`);
        return decodedValue;
      }
      
      return "";
    } catch (error) {
      console.error("❌ Read characteristic error:", error);
      throw error;
    }
  }, [connectedDevice]);

  // Write to a characteristic
  const writeCharacteristic = useCallback(async (
    serviceUUID: string,
    characteristicUUID: string,
    value: string,
    withResponse: boolean = true
  ): Promise<void> => {
    if (!connectedDevice) {
      throw new Error("No device connected");
    }

    try {
      console.log(`📤 Writing to characteristic ${characteristicUUID}...`);
      
      if (withResponse) {
        await connectedDevice.writeCharacteristicWithResponseForService(
          serviceUUID,
          characteristicUUID,
          value
        );
      } else {
        await connectedDevice.writeCharacteristicWithoutResponseForService(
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
  }, [connectedDevice]);

  // Subscribe to characteristic notifications
  const subscribeToCharacteristic = useCallback(async (
    serviceUUID: string,
    characteristicUUID: string,
    callback: (value: string) => void
  ): Promise<Subscription> => {
    if (!connectedDevice) {
      throw new Error("No device connected");
    }

    try {
      console.log(`🔔 Subscribing to characteristic ${characteristicUUID}...`);
      
      const subscription = connectedDevice.monitorCharacteristicForService(
        serviceUUID,
        characteristicUUID,
        (error, characteristic) => {
          if (error) {
            console.error("❌ Notification error:", error);
            return;
          }

          if (characteristic?.value) {
            try {
              const decodedValue = Buffer.from(characteristic.value, "base64").toString("utf-8");
              callback(decodedValue);
            } catch (decodeError) {
              console.error("❌ Decode error:", decodeError);
            }
          }
        }
      );

      console.log("✅ Subscription active");
      return subscription;
    } catch (error) {
      console.error("❌ Subscribe error:", error);
      throw error;
    }
  }, [connectedDevice]);

  // Get services and characteristics of connected device
  const getServicesAndCharacteristics = useCallback(async (forceRediscover = false): Promise<ServiceInfo[]> => {
    if (!connectedDevice) {
      throw new Error("No device connected");
    }

    try {
      console.log("📡 Checking device connection status...");
      
      // Verificar se o dispositivo ainda está conectado
      const isConnected = await connectedDevice.isConnected();
      console.log("Connection status:", isConnected);
      
      if (!isConnected) {
        throw new Error("Device is not connected anymore");
      }

      // Se forçado, redescobrir
      if (forceRediscover) {
        console.log("🔄 Forcing service rediscovery...");
        try {
          await connectedDevice.discoverAllServicesAndCharacteristics();
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (rediscoverError) {
          console.warn("⚠️ Rediscovery failed:", rediscoverError);
        }
      }

      console.log("📋 Fetching services...");
      const services = await connectedDevice.services();
      console.log(`Found ${services.length} service(s)`);
      
      if (services.length === 0) {
        console.warn("⚠️ No BLE services found on this device");
        return [];
      }

      const servicesWithCharacteristics: ServiceInfo[] = [];
      
      for (const service of services) {
        try {
          console.log(`  Service UUID: ${service.uuid}`);
          const characteristics = await service.characteristics();
          console.log(`    - ${characteristics.length} characteristic(s)`);
          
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
      return servicesWithCharacteristics;
    } catch (error) {
      console.error("❌ Get services error:", error);
      throw error;
    }
  }, [connectedDevice]);

  return {
    // State
    allDevices,
    connectedDevice,
    isScanning,
    bluetoothState,
    connectionError,
    
    // Methods
    scanForDevices,
    stopScanning,
    connectToDevice,
    disconnectFromDevice,
    readCharacteristic,
    writeCharacteristic,
    subscribeToCharacteristic,
    getServicesAndCharacteristics,
    requestPermissions,
    cleanup,
  };
}

export default useBLE;