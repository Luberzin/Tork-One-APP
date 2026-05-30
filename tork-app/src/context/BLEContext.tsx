
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, AppState, AppStateStatus } from 'react-native';
import { State } from 'react-native-ble-plx';

// Tipos
interface BLEDevice {
  id: string;
  name: string | null;
  rssi: number | null;
}

interface SavedDeviceInfo {
  id: string;
  name: string | null;
}

interface ConnectedDeviceInfo {
  device: any;
  services: any[];
  isReady: boolean;
  connectionDate: Date;
  isDiscovering: boolean;
}

interface BLEContextData {
  // Estado
  connectedDevices: ConnectedDeviceInfo[];
  isConnected: boolean;
  currentDevice: any | null;
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'disconnecting';
  connectionError: string | null;
  isScanning: boolean;
  bluetoothState: State;
  allDevices: BLEDevice[];
  lastNotificationData: { bytes: number[]; text: string; deviceId: string; timestamp: Date } | null;
  
  // Métodos
  connectToDevice: (device: BLEDevice) => Promise<void>;
  disconnectFromDevice: (deviceId?: string) => Promise<void>;
  disconnectAll: () => Promise<void>;
  scanForDevices: () => Promise<void>;
  stopScanning: () => void;
  recuperarDispositivosJaConectados: () => Promise<void>;
  clearAllDevices: () => void;
  isDeviceConnected: (deviceId: string) => boolean;
  saveConnectedDevices: () => Promise<void>;
  loadConnectedDevices: () => Promise<void>;
  clearPersistedDevices: () => Promise<void>;
  getLastConnectedDevice: () => SavedDeviceInfo | null;
  
  // Métodos de escrita BLE
  writeCharacteristic: (serviceUUID: string, characteristicUUID: string, value: string, withResponse?: boolean, deviceId?: string) => Promise<void>;
  writeByteToDevice: (value: number, deviceId?: string) => Promise<boolean>;
  writeBytesToDevice: (values: number[], deviceId?: string) => Promise<boolean>;
  
  // Métodos de leitura BLE
  readCharacteristic: (serviceUUID: string, characteristicUUID: string, deviceId?: string) => Promise<{ base64: string; text: string; bytes: number[] }>;
  readFromDevice: (deviceId?: string) => Promise<{ base64: string; text: string; bytes: number[] }>;
}

// Criar o contexto
const BLEContext = createContext<BLEContextData | undefined>(undefined);

// Chaves para AsyncStorage
const STORAGE_KEYS = {
  CONNECTED_DEVICES: '@ble_connected_devices',
  LAST_DEVICE: '@ble_last_device',
};

export const useBLEContext = () => {
  const context = useContext(BLEContext);
  if (!context) {
    throw new Error('useBLEContext deve ser usado dentro de BLEProvider');
  }
  return context;
};

interface BLEProviderProps {
  children: ReactNode;
  useBLEHook: () => any;
}

export const BLEProvider: React.FC<BLEProviderProps> = ({ children, useBLEHook }) => {
  // Usar o hook BLE existente
  const ble = useBLEHook();
  
  // Estado do contexto
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'disconnecting'>('disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [savedDeviceIds, setSavedDeviceIds] = useState<string[]>([]);
  const [lastConnectedDevice, setLastConnectedDevice] = useState<SavedDeviceInfo | null>(null);
  
  // Refs para controle simples
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  // Monitorar mudanças no estado do hook BLE
  useEffect(() => {
    if (ble.connectionError) {
      setConnectionError(ble.connectionError);
    }
  }, [ble.connectionError]);

  // Monitorar estado da conexão
  useEffect(() => {
    if (ble.connectedDevices?.length > 0) {
      setConnectionStatus('connected');
    } else {
      setConnectionStatus('disconnected');
    }
  }, [ble.connectedDevices]);

  // Monitorar estado do app (apenas para logs)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      console.log(`📱 App state: ${appStateRef.current} -> ${nextAppState}`);
      appStateRef.current = nextAppState;
      
      // Quando o app vai para background, para o scan
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        console.log('⏸️ App em background - parando operações BLE');
        ble.stopScanning?.();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription?.remove();
    };
  }, [ble]);

  // Carregar dispositivos salvos ao iniciar (APENAS PARA EXIBIÇÃO)
  useEffect(() => {
    const loadSavedDevices = async () => {
      try {
        // Carregar IDs dos dispositivos
        const saved = await AsyncStorage.getItem(STORAGE_KEYS.CONNECTED_DEVICES);
        if (saved) {
          const parsedIds = JSON.parse(saved);
          setSavedDeviceIds(parsedIds);
          console.log('📱 Dispositivos salvos carregados (apenas para exibição):', parsedIds);
        }
        
        // Carregar último dispositivo conectado
        const lastDevice = await AsyncStorage.getItem(STORAGE_KEYS.LAST_DEVICE);
        if (lastDevice) {
          const parsedDevice = JSON.parse(lastDevice);
          setLastConnectedDevice(parsedDevice);
          console.log('📱 Último dispositivo salvo:', parsedDevice);
        }
      } catch (error) {
        console.error('❌ Erro ao carregar dispositivos salvos:', error);
      }
    };
    
    loadSavedDevices();
  }, []);

  // Salvar dispositivos conectados para persistência (apenas quando desconectar manualmente)
  const saveConnectedDevices = useCallback(async () => {
    try {
      const deviceIds = ble.connectedDevices?.map((info: ConnectedDeviceInfo) => info.device.id) || [];
      await AsyncStorage.setItem(
        STORAGE_KEYS.CONNECTED_DEVICES,
        JSON.stringify(deviceIds)
      );
      setSavedDeviceIds(deviceIds);
      
      // Salvar informações do último dispositivo (apenas para histórico)
      if (ble.connectedDevices?.length > 0) {
        const lastDevice: SavedDeviceInfo = {
          id: ble.connectedDevices[0].device.id,
          name: ble.connectedDevices[0].device.name,
        };
        await AsyncStorage.setItem(STORAGE_KEYS.LAST_DEVICE, JSON.stringify(lastDevice));
        setLastConnectedDevice(lastDevice);
      }
      
      console.log('💾 Dispositivos salvos:', deviceIds);
    } catch (error) {
      console.error('❌ Erro ao salvar dispositivos:', error);
    }
  }, [ble.connectedDevices]);

  // Carregar dispositivos salvos (apenas IDs)
  const loadConnectedDevices = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEYS.CONNECTED_DEVICES);
      if (saved) {
        const parsedIds = JSON.parse(saved);
        setSavedDeviceIds(parsedIds);
        return parsedIds;
      }
      return [];
    } catch (error) {
      console.error('❌ Erro ao carregar dispositivos:', error);
      return [];
    }
  }, []);

  // Conectar a um dispositivo com persistência
  const connectToDevice = useCallback(async (device: BLEDevice) => {
    try {
      setConnectionStatus('connecting');
      setConnectionError(null);

      // Conectar usando o hook BLE
      await ble.connectToDevice(device);
      
      // Salvar informações do dispositivo para histórico
      const deviceInfo: SavedDeviceInfo = {
        id: device.id,
        name: device.name,
      };
      setLastConnectedDevice(deviceInfo);
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_DEVICE, JSON.stringify(deviceInfo));
      
      // Salvar para persistência
      await saveConnectedDevices();
      
      setConnectionStatus('connected');
    } catch (error: any) {
      console.error('❌ Erro na conexão:', error);
      setConnectionStatus('disconnected');
      
      // Tratamento seguro de erro
      const errorMessage = error?.message || error?.reason || 'Erro desconhecido na conexão';
      setConnectionError(errorMessage);
      
      Alert.alert(
        'Erro na Conexão',
        errorMessage,
        [{ text: 'OK' }]
      );
      
      throw error;
    }
  }, [ble, saveConnectedDevices]);

  // Desconectar de um dispositivo específico
  const disconnectFromDevice = useCallback(async (deviceId?: string) => {
    try {
      setConnectionStatus('disconnecting');
      
      await ble.disconnectFromDevice(deviceId);
      
      // Atualizar dispositivos salvos
      await saveConnectedDevices();
      
      setConnectionStatus('disconnected');
    } catch (error: any) {
      console.error('❌ Erro ao desconectar:', error);
      setConnectionError(error.message || 'Erro ao desconectar');
      setConnectionStatus('connected'); // Assume que ainda está conectado
      
      Alert.alert(
        'Erro',
        'Não foi possível desconectar do dispositivo.',
        [{ text: 'OK' }]
      );
      
      throw error;
    }
  }, [ble, saveConnectedDevices]);

  // Desconectar todos os dispositivos
  const disconnectAll = useCallback(async () => {
    try {
      setConnectionStatus('disconnecting');
      
      await ble.disconnectFromDevice(); // Sem parâmetro = desconectar todos
      
      // Limpar dispositivos salvos
      await AsyncStorage.removeItem(STORAGE_KEYS.CONNECTED_DEVICES);
      setSavedDeviceIds([]);
      
      setConnectionStatus('disconnected');
      
      Alert.alert(
        'Desconectado',
        'Todos os dispositivos foram desconectados.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('❌ Erro ao desconectar todos:', error);
      setConnectionError('Erro ao desconectar todos os dispositivos');
    }
  }, [ble]);

  // Verificar se um dispositivo está conectado
  const isDeviceConnected = useCallback((deviceId: string) => {
    return ble.connectedDevices?.some((info: ConnectedDeviceInfo) => info.device.id === deviceId) || false;
  }, [ble.connectedDevices]);

  // Limpar dispositivos persistidos
  const clearPersistedDevices = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CONNECTED_DEVICES);
      await AsyncStorage.removeItem(STORAGE_KEYS.LAST_DEVICE);
      setSavedDeviceIds([]);
      setLastConnectedDevice(null);
      console.log('🗑️ Dispositivos persistidos removidos');
    } catch (error) {
      console.error('❌ Erro ao limpar dispositivos:', error);
    }
  }, []);

  // Obter último dispositivo conectado
  const getLastConnectedDevice = useCallback(() => {
    return lastConnectedDevice;
  }, [lastConnectedDevice]);

  // Valor do contexto
  const contextValue: BLEContextData = {
    // Estado (do hook)
    connectedDevices: ble.connectedDevices || [],
    isConnected: (ble.connectedDevices?.length || 0) > 0,
    currentDevice: ble.connectedDevices?.length > 0 ? ble.connectedDevices[0].device : null,
    connectionStatus,
    connectionError: connectionError || ble.connectionError,
    isScanning: ble.isScanning,
    bluetoothState: ble.bluetoothState,
    allDevices: ble.allDevices || [],
    lastNotificationData: ble.lastNotificationData || null,
    
    // Métodos do hook (repassados)
    scanForDevices: ble.scanForDevices,
    stopScanning: ble.stopScanning,
    recuperarDispositivosJaConectados: ble.recuperarDispositivosJaConectados || (() => Promise.resolve()),
    clearAllDevices: ble.clearAllDevices || (() => {}),
    
    // Métodos do contexto (com persistência)
    connectToDevice,
    disconnectFromDevice,
    disconnectAll,
    isDeviceConnected,
    saveConnectedDevices,
    loadConnectedDevices,
    clearPersistedDevices,
    getLastConnectedDevice,
    
    // Métodos de escrita BLE
    writeCharacteristic: ble.writeCharacteristic || (async () => {}),
    writeByteToDevice: ble.writeByteToDevice || (async () => false),
    writeBytesToDevice: ble.writeBytesToDevice || (async () => false),
    
    // Métodos de leitura BLE
    readCharacteristic: ble.readCharacteristic || (async () => ({ base64: '', text: '', bytes: [] })),
    readFromDevice: ble.readFromDevice || (async () => ({ base64: '', text: '', bytes: [] })),
  };

  return (
    <BLEContext.Provider value={contextValue}>
      {children}
    </BLEContext.Provider>
  );
};