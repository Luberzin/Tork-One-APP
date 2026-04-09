import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DeviceType } from '../../utils/deviceIdentifier'; // ajuste o path

const STORAGE_KEY = '@tork_carro_selecionado';

export interface DispositivoBLE {
    tipo: DeviceType;   // 'G_PEDAL' | 'P_CHIP'
    id: string;         // MAC (Android) ou UUID Core BT (iOS)
    nome: string | null;
}

export interface CarroSelecionado {
    id: number;
    nome: string;
    fotoUrl?: string;
    fotoModeloId?: string;
    // Dispositivos BLE vinculados ao carro (vindos do backend)
    dispositivos?: DispositivoBLE[];
}

interface CarroSelecionadoContextData {
    carroSelecionado: CarroSelecionado | null;
    selecionarCarro: (carro: CarroSelecionado) => Promise<void>;
    limparCarro: () => Promise<void>;
    carregando: boolean;
}

const CarroSelecionadoContext = createContext<CarroSelecionadoContextData>(
    {} as CarroSelecionadoContextData
);

function isCarroSelecionadoValido(obj: any): obj is CarroSelecionado {
    return (
        obj !== null &&
        typeof obj === 'object' &&
        typeof obj.id === 'number' &&
        typeof obj.nome === 'string' &&
        obj.nome.length > 0
    );
}

export function CarroSelecionadoProvider({ children }: { children: React.ReactNode }) {
    const [carroSelecionado, setCarroSelecionado] = useState<CarroSelecionado | null>(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const json = await AsyncStorage.getItem(STORAGE_KEY);
                if (json) {
                    const parsed = JSON.parse(json);
                    if (isCarroSelecionadoValido(parsed)) {
                        setCarroSelecionado(parsed);
                    } else {
                        await AsyncStorage.removeItem(STORAGE_KEY);
                    }
                }
            } catch (e) {
                console.error('Context: Erro ao restaurar carro selecionado:', e);
            } finally {
                setCarregando(false);
            }
        })();
    }, []);

    const selecionarCarro = useCallback(async (carro: CarroSelecionado) => {
        setCarroSelecionado(carro);
        try {
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(carro));
        } catch (e) {
            console.error('Context: Erro ao salvar carro selecionado:', e);
        }
    }, []);

    const limparCarro = useCallback(async () => {
        setCarroSelecionado(null);
        try {
            await AsyncStorage.removeItem(STORAGE_KEY);
        } catch (e) {
            console.error('Context: Erro ao limpar carro selecionado:', e);
        }
    }, []);

    return (
        <CarroSelecionadoContext.Provider
            value={{ carroSelecionado, selecionarCarro, limparCarro, carregando }}
        >
            {children}
        </CarroSelecionadoContext.Provider>
    );
}

export function useCarroSelecionado() {
    const context = useContext(CarroSelecionadoContext);
    if (!context || Object.keys(context).length === 0) {
        throw new Error('useCarroSelecionado deve ser usado dentro de CarroSelecionadoProvider');
    }
    return context;
}