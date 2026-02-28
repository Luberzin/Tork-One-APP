import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@tork_carro_selecionado';

export interface CarroSelecionado {
    id: number;
    nome: string;
    fotoUrl?: string;
    fotoModeloId?: string;
}

interface CarroSelecionadoContextData {
    carroSelecionado: CarroSelecionado | null;
    selecionarCarro: (carro: CarroSelecionado) => void;
    limparCarro: () => void;
    carregando: boolean;
}

const CarroSelecionadoContext = createContext<CarroSelecionadoContextData>(
    {} as CarroSelecionadoContextData
);

export function CarroSelecionadoProvider({ children }: { children: React.ReactNode }) {
    const [carroSelecionado, setCarroSelecionado] = useState<CarroSelecionado | null>(null);
    const [carregando, setCarregando] = useState(true);

    // Restaurar carro salvo ao iniciar
    useEffect(() => {
        (async () => {
            try {
                const json = await AsyncStorage.getItem(STORAGE_KEY);
                if (json) {
                    setCarroSelecionado(JSON.parse(json));
                }
            } catch (e) {
                console.error('Erro ao restaurar carro selecionado:', e);
            } finally {
                setCarregando(false);
            }
        })();
    }, []);

    const selecionarCarro = useCallback((carro: CarroSelecionado) => {
        setCarroSelecionado(carro);
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(carro)).catch((e) =>
            console.error('Erro ao salvar carro selecionado:', e)
        );
    }, []);

    const limparCarro = useCallback(() => {
        setCarroSelecionado(null);
        AsyncStorage.removeItem(STORAGE_KEY).catch((e) =>
            console.error('Erro ao limpar carro selecionado:', e)
        );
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
