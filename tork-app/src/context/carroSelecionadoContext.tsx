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
    selecionarCarro: (carro: CarroSelecionado) => Promise<void>;
    limparCarro: () => Promise<void>;
    carregando: boolean;
}

const CarroSelecionadoContext = createContext<CarroSelecionadoContextData>(
    {} as CarroSelecionadoContextData
);

/**
 * Valida se o objeto restaurado do AsyncStorage possui os campos obrigatórios.
 */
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

    // Restaurar carro salvo ao iniciar
    useEffect(() => {
        (async () => {
            try {
                const json = await AsyncStorage.getItem(STORAGE_KEY);
                console.log('🚗 Context: restaurando do AsyncStorage', json);
                if (json) {
                    const parsed = JSON.parse(json);
                    if (isCarroSelecionadoValido(parsed)) {
                        console.log('Context: carro restaurado com sucesso', parsed);
                        setCarroSelecionado(parsed);
                    } else {
                        console.warn('Context: dados inválidos no AsyncStorage, limpando...', parsed);
                        await AsyncStorage.removeItem(STORAGE_KEY);
                    }
                } else {
                    console.log('Context: nenhum carro salvo no AsyncStorage');
                }
            } catch (e) {
                console.error('Context: Erro ao restaurar carro selecionado:', e);
            } finally {
                setCarregando(false);
            }
        })();
    }, []);

    const selecionarCarro = useCallback(async (carro: CarroSelecionado) => {
        console.log('🚗 Context: selecionarCarro chamado', JSON.stringify(carro));
        setCarroSelecionado(carro);
        try {
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(carro));
            console.log('Context: carro salvo no AsyncStorage com sucesso');
        } catch (e) {
            console.error('Context: Erro ao salvar carro selecionado:', e);
        }
    }, []);

    const limparCarro = useCallback(async () => {
        console.log('🚗 Context: limparCarro chamado');
        setCarroSelecionado(null);
        try {
            await AsyncStorage.removeItem(STORAGE_KEY);
            console.log('Context: carro removido do AsyncStorage');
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
