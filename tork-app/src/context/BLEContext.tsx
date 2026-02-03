// src/contexts/BLEContext.tsx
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
  device: any; // Device do react-native-ble-plx
  services: any[];
  isReady: boolean;
  connectionDate: Date;
  isDiscovering: boolean;
}

interface BLEContextData {
  // Estado (vindo do hook)
  connectedDevices: ConnectedDeviceInfo[];
  isConnected: boolean;
  currentDevice: any | null;
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'disconnecting' | 'reconnecting';
  connectionError: string | null;
  isScanning: boolean;
  bluetoothState: State;
  allDevices: BLEDevice[];
  autoReconnect: boolean;
  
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
  setAutoReconnect: (enabled: boolean) => void;
  tryReconnect: () => Promise<void>;
}

// Criar o contexto
const BLEContext = createContext<BLEContextData | undefined>(undefined);

// Chaves para AsyncStorage
const STORAGE_KEYS = {
  CONNECTED_DEVICES: '@ble_connected_devices',
  AUTO_RECONNECT: '@ble_auto_reconnect',
  LAST_DEVICE: '@ble_last_device',
};

// Configurações de reconexão
const RECONNECT_CONFIG = {
  MAX_ATTEMPTS: 5,
  INITIAL_DELAY: 1000,
  MAX_DELAY: 30000,
  KEEP_ALIVE_INTERVAL: 10000, // Verificar conexão a cada 10 segundos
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
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'disconnecting' | 'reconnecting'>('disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [savedDeviceIds, setSavedDeviceIds] = useState<string[]>([]);
  const [autoReconnect, setAutoReconnectState] = useState<boolean>(true);
  const [lastConnectedDevice, setLastConnectedDevice] = useState<SavedDeviceInfo | null>(null);
  
  // Refs para controle de reconexão e keep-alive
  const reconnectAttempts = useRef<number>(0);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const keepAliveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isReconnectingRef = useRef<boolean>(false);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const intentionalDisconnectRef = useRef<boolean>(false);
  
  // Refs para funções (evitar dependências circulares)
  const lastConnectedDeviceRef = useRef<SavedDeviceInfo | null>(null);
  const autoReconnectRef = useRef<boolean>(true);
  const bleRef = useRef(ble);

  // Manter refs atualizados
  useEffect(() => {
    lastConnectedDeviceRef.current = lastConnectedDevice;
  }, [lastConnectedDevice]);

  useEffect(() => {
    autoReconnectRef.current = autoReconnect;
  }, [autoReconnect]);

  useEffect(() => {
    bleRef.current = ble;
  }, [ble]);

  // Funções auxiliares para keep-alive (definidas primeiro para evitar dependências circulares)
  const stopKeepAlive = useCallback(() => {
    if (keepAliveIntervalRef.current) {
      clearInterval(keepAliveIntervalRef.current);
      keepAliveIntervalRef.current = null;
    }
  }, []);

  const clearReconnectTimeout = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  }, []);

  // Reconexão com backoff exponencial
  const tryReconnectWithBackoff = useCallback(async () => {
    const currentLastDevice = lastConnectedDeviceRef.current;
    const currentAutoReconnect = autoReconnectRef.current;
    const currentBle = bleRef.current;

    if (!currentLastDevice || !currentAutoReconnect) {
      isReconnectingRef.current = false;
      setConnectionStatus('disconnected');
      return;
    }

    if (reconnectAttempts.current >= RECONNECT_CONFIG.MAX_ATTEMPTS) {
      console.log('❌ Máximo de tentativas de reconexão atingido');
      isReconnectingRef.current = false;
      setConnectionStatus('disconnected');
      setConnectionError('Não foi possível reconectar após várias tentativas');
      
      Alert.alert(
        'Conexão Perdida',
        'Não foi possível reconectar ao dispositivo. Deseja tentar novamente?',
        [
          { text: 'Não', style: 'cancel' },
          { 
            text: 'Sim', 
            onPress: () => {
              reconnectAttempts.current = 0;
              tryReconnectWithBackoff();
            }
          }
        ]
      );
      return;
    }

    // Calcular delay com backoff exponencial
    const delay = Math.min(
      RECONNECT_CONFIG.INITIAL_DELAY * Math.pow(2, reconnectAttempts.current),
      RECONNECT_CONFIG.MAX_DELAY
    );

    console.log(`🔄 Tentativa ${reconnectAttempts.current + 1}/${RECONNECT_CONFIG.MAX_ATTEMPTS} em ${delay}ms`);

    reconnectTimeoutRef.current = setTimeout(async () => {
      try {
        // Verificar se o Bluetooth está ligado
        if (currentBle.bluetoothState !== State.PoweredOn) {
          console.log('⚠️ Bluetooth não está ligado, aguardando...');
          reconnectAttempts.current++;
          tryReconnectWithBackoff();
          return;
        }

        await currentBle.connectToDevice(currentLastDevice);
        
        console.log('✅ Reconexão bem-sucedida!');
        reconnectAttempts.current = 0;
        isReconnectingRef.current = false;
        setConnectionStatus('connected');
        setConnectionError(null);
        
      } catch (error: any) {
        console.log(`❌ Falha na reconexão: ${error.message}`);
        reconnectAttempts.current++;
        tryReconnectWithBackoff();
      }
    }, delay);
  }, []);

  // Lidar com desconexão inesperada
  const handleUnexpectedDisconnection = useCallback(async () => {
    if (!autoReconnectRef.current || isReconnectingRef.current) return;
    
    console.log('🔄 Iniciando processo de reconexão automática...');
    setConnectionStatus('reconnecting');
    isReconnectingRef.current = true;
    
    await tryReconnectWithBackoff();
  }, [tryReconnectWithBackoff]);

  // Verificar e reconectar (usado quando app volta ao foreground)
  const checkAndReconnect = useCallback(async () => {
    const currentLastDevice = lastConnectedDeviceRef.current;
    const currentAutoReconnect = autoReconnectRef.current;
    const currentBle = bleRef.current;

    if (!currentLastDevice || !currentAutoReconnect) return;
    if (currentBle.connectedDevices?.length > 0) return; // Já conectado
    if (isReconnectingRef.current) return; // Já tentando reconectar
    if (currentBle.bluetoothState !== State.PoweredOn) return; // Bluetooth desligado

    console.log('🔍 Verificando reconexão...');
    reconnectAttempts.current = 0;
    handleUnexpectedDisconnection();
  }, [handleUnexpectedDisconnection]);

  const startKeepAlive = useCallback(() => {
    stopKeepAlive(); // Limpar intervalo anterior
    
    keepAliveIntervalRef.current = setInterval(async () => {
      const currentBle = bleRef.current;
      if (currentBle.connectedDevices?.length > 0) {
        try {
          // Verificar se o dispositivo ainda está conectado
          const device = currentBle.connectedDevices[0].device;
          const isConnected = await device.isConnected();
          
          if (!isConnected) {
            console.log('⚠️ Keep-alive: dispositivo não está mais conectado');
            handleUnexpectedDisconnection();
          } else {
            console.log('💓 Keep-alive: conexão OK');
          }
        } catch (error) {
          console.log('⚠️ Keep-alive: erro ao verificar conexão', error);
          handleUnexpectedDisconnection();
        }
      }
    }, RECONNECT_CONFIG.KEEP_ALIVE_INTERVAL);
  }, [stopKeepAlive, handleUnexpectedDisconnection]);

  // Monitorar mudanças no estado do hook BLE
  useEffect(() => {
    if (ble.connectionError) {
      setConnectionError(ble.connectionError);
    }
  }, [ble.connectionError]);

  // Monitorar estado da conexão e iniciar reconexão se necessário
  useEffect(() => {
    const wasConnected = connectionStatus === 'connected';
    const isNowDisconnected = (ble.connectedDevices?.length || 0) === 0;
    
    if (ble.connectedDevices?.length > 0) {
      setConnectionStatus('connected');
      reconnectAttempts.current = 0;
      isReconnectingRef.current = false;
      
      // Iniciar keep-alive quando conectado
      startKeepAlive();
    } else {
      // Se estava conectado e agora desconectou (não intencional)
      if (wasConnected && isNowDisconnected && !intentionalDisconnectRef.current) {
        console.log('🔄 Conexão perdida, tentando reconectar...');
        handleUnexpectedDisconnection();
      } else if (!isReconnectingRef.current) {
        setConnectionStatus('disconnected');
      }
      
      // Parar keep-alive quando desconectado
      stopKeepAlive();
    }
  }, [ble.connectedDevices, startKeepAlive, stopKeepAlive, handleUnexpectedDisconnection, connectionStatus]);

  // Monitorar estado do app (foreground/background)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      console.log(`📱 App state: ${appStateRef.current} -> ${nextAppState}`);
      
      if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
        // App voltou ao foreground
        console.log('📱 App voltou ao foreground, verificando conexão...');
        checkAndReconnect();
      }
      
      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription?.remove();
    };
  }, [checkAndReconnect]);

  // Monitorar estado do Bluetooth
  useEffect(() => {
    if (ble.bluetoothState === State.PoweredOn && lastConnectedDevice && autoReconnect) {
      // Bluetooth ligou, tentar reconectar ao último dispositivo
      console.log('📶 Bluetooth ligou, verificando reconexão...');
      checkAndReconnect();
    } else if (ble.bluetoothState === State.PoweredOff) {
      // Bluetooth desligou
      console.log('📴 Bluetooth desligou');
      stopKeepAlive();
      clearReconnectTimeout();
    }
  }, [ble.bluetoothState, lastConnectedDevice, autoReconnect, checkAndReconnect, stopKeepAlive, clearReconnectTimeout]);

  // Carregar dispositivos salvos ao iniciar
  useEffect(() => {
    const loadSavedDevices = async () => {
      try {
        // Carregar IDs dos dispositivos
        const saved = await AsyncStorage.getItem(STORAGE_KEYS.CONNECTED_DEVICES);
        if (saved) {
          const parsedIds = JSON.parse(saved);
          setSavedDeviceIds(parsedIds);
          console.log('📱 Dispositivos salvos carregados:', parsedIds);
        }
        
        // Carregar último dispositivo conectado
        const lastDevice = await AsyncStorage.getItem(STORAGE_KEYS.LAST_DEVICE);
        if (lastDevice) {
          const parsedDevice = JSON.parse(lastDevice);
          setLastConnectedDevice(parsedDevice);
          console.log('📱 Último dispositivo carregado:', parsedDevice);
        }
        
        // Carregar preferência de auto-reconexão
        const autoReconnectPref = await AsyncStorage.getItem(STORAGE_KEYS.AUTO_RECONNECT);
        if (autoReconnectPref !== null) {
          setAutoReconnectState(JSON.parse(autoReconnectPref));
        }
      } catch (error) {
        console.error('❌ Erro ao carregar dispositivos salvos:', error);
      }
    };
    
    loadSavedDevices();
    
    // Cleanup ao desmontar
    return () => {
      stopKeepAlive();
      clearReconnectTimeout();
    };
  }, [stopKeepAlive, clearReconnectTimeout]);

  // Tentar reconectar manualmente
  const tryReconnect = useCallback(async () => {
    if (!lastConnectedDevice) {
      Alert.alert('Aviso', 'Nenhum dispositivo salvo para reconectar');
      return;
    }
    
    reconnectAttempts.current = 0;
    isReconnectingRef.current = false;
    intentionalDisconnectRef.current = false;
    
    setConnectionStatus('connecting');
    
    try {
      await ble.connectToDevice(lastConnectedDevice);
      setConnectionStatus('connected');
    } catch (error: any) {
      setConnectionStatus('disconnected');
      setConnectionError(error.message);
    }
  }, [lastConnectedDevice, ble]);

  // Configurar auto-reconexão
  const setAutoReconnect = useCallback(async (enabled: boolean) => {
    setAutoReconnectState(enabled);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.AUTO_RECONNECT, JSON.stringify(enabled));
      console.log(`🔄 Auto-reconexão ${enabled ? 'ativada' : 'desativada'}`);
    } catch (error) {
      console.error('❌ Erro ao salvar preferência de auto-reconexão:', error);
    }
  }, []);

  // Salvar dispositivos conectados para persistência
  const saveConnectedDevices = useCallback(async () => {
    try {
      const deviceIds = ble.connectedDevices?.map((info: ConnectedDeviceInfo) => info.device.id) || [];
      await AsyncStorage.setItem(
        STORAGE_KEYS.CONNECTED_DEVICES,
        JSON.stringify(deviceIds)
      );
      setSavedDeviceIds(deviceIds);
      
      // Salvar informações do último dispositivo para reconexão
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
      intentionalDisconnectRef.current = false;

      // Conectar usando o hook BLE
      await ble.connectToDevice(device);
      
      // Salvar informações do dispositivo para reconexão futura
      const deviceInfo: SavedDeviceInfo = {
        id: device.id,
        name: device.name,
      };
      setLastConnectedDevice(deviceInfo);
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_DEVICE, JSON.stringify(deviceInfo));
      
      // Salvar para persistência
      await saveConnectedDevices();
      
      setConnectionStatus('connected');
      reconnectAttempts.current = 0;
    } catch (error: any) {
      console.error('❌ Erro na conexão:', error);
      setConnectionStatus('disconnected');
      setConnectionError(error.message || 'Erro desconhecido na conexão');
      
      Alert.alert(
        'Erro na Conexão',
        error.message || 'Não foi possível conectar ao dispositivo.',
        [{ text: 'OK' }]
      );
      
      throw error;
    }
  }, [ble, saveConnectedDevices]);

  // Desconectar de um dispositivo específico
  const disconnectFromDevice = useCallback(async (deviceId?: string) => {
    try {
      setConnectionStatus('disconnecting');
      intentionalDisconnectRef.current = true; // Marcar como desconexão intencional
      
      // Parar tentativas de reconexão
      clearReconnectTimeout();
      stopKeepAlive();
      isReconnectingRef.current = false;
      
      await ble.disconnectFromDevice(deviceId);
      
      // Atualizar dispositivos salvos
      await saveConnectedDevices();
      
      setConnectionStatus('disconnected');
    } catch (error: any) {
      console.error('❌ Erro ao desconectar:', error);
      setConnectionError(error.message || 'Erro ao desconectar');
      setConnectionStatus('connected'); // Assume que ainda está conectado
      intentionalDisconnectRef.current = false;
      
      Alert.alert(
        'Erro',
        'Não foi possível desconectar do dispositivo.',
        [{ text: 'OK' }]
      );
      
      throw error;
    }
  }, [ble, saveConnectedDevices, clearReconnectTimeout, stopKeepAlive]);

  // Desconectar todos os dispositivos
  const disconnectAll = useCallback(async () => {
    try {
      setConnectionStatus('disconnecting');
      intentionalDisconnectRef.current = true; // Marcar como desconexão intencional
      
      // Parar tentativas de reconexão
      clearReconnectTimeout();
      stopKeepAlive();
      isReconnectingRef.current = false;
      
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
      intentionalDisconnectRef.current = false;
    }
  }, [ble, clearReconnectTimeout, stopKeepAlive]);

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
    autoReconnect,
    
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
    setAutoReconnect,
    tryReconnect,
  };

  return (
    <BLEContext.Provider value={contextValue}>
      {children}
    </BLEContext.Provider>
  );
};