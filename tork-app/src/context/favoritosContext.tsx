import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './authContext';

interface Setup {
    id: number;
    titulo: string;
    pedalChip: number;
    piggyBack: number;
}

interface FavoritosContextType {
    favoritos: Setup[];
    toggleFavorito: (setup: Setup) => boolean;
    isFavorito: (id: number) => boolean;
    canAddMoreFavoritos: () => boolean;
    removeFavoritoById: (id: number) => void;
    updateFavorito: (id: number, novosDados: Partial<Setup>) => void;
    clearAllFavoritos: () => Promise<void>;
}

const FavoritosContext = createContext<FavoritosContextType | undefined>(undefined);

const BASE_STORAGE_KEY = '@tork_favoritos';
const MAX_FAVORITOS = 4;

export function FavoritosProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [favoritos, setFavoritos] = useState<Setup[]>([]);

    // Define a chave de armazenamento baseada no ID do usuário para isolar os dados
    const storageKey = useMemo(() => {
        return user?.id ? `${BASE_STORAGE_KEY}_user_${user.id}` : BASE_STORAGE_KEY;
    }, [user?.id]);

    // Carregar favoritos sempre que a storageKey mudar (ex: login de novo usuário)
    useEffect(() => {
        loadFavoritos();
    }, [storageKey]);

    const loadFavoritos = async () => {
        try {
            const stored = await AsyncStorage.getItem(storageKey);
            if (stored) {
                const parsed = JSON.parse(stored);
                // Validar se os IDs são números, senão limpa o storage
                const isValid = Array.isArray(parsed) && parsed.every(f => typeof f.id === 'number');
                if (isValid) {
                    setFavoritos(parsed);
                } else {
                    // Limpar storage antigo com formato incorreto
                    await AsyncStorage.removeItem(storageKey);
                    setFavoritos([]);
                }
            } else {
                setFavoritos([]);
            }
        } catch (error) {
            console.error('Erro ao carregar favoritos:', error);
            // Em caso de erro, limpar storage
            await AsyncStorage.removeItem(storageKey);
            setFavoritos([]);
        }
    };

    const saveFavoritos = async (newFavoritos: Setup[]) => {
        try {
            await AsyncStorage.setItem(storageKey, JSON.stringify(newFavoritos));
            setFavoritos(newFavoritos);
        } catch (error) {
            console.error('Erro ao salvar favoritos:', error);
        }
    };

    const toggleFavorito = (setup: Setup): boolean => {
        const index = favoritos.findIndex(f => f.id === setup.id);
        
        if (index >= 0) {
            // Remover dos favoritos
            const newFavoritos = favoritos.filter(f => f.id !== setup.id);
            saveFavoritos(newFavoritos);
            return true;
        } else {
            // Adicionar aos favoritos (se não exceder o limite)
            if (favoritos.length >= MAX_FAVORITOS) {
                return false; // Retorna false indicando que não pode adicionar
            }
            const newFavoritos = [...favoritos, setup];
            saveFavoritos(newFavoritos);
            return true;
        }
    };

    const isFavorito = (id: number): boolean => {
        return favoritos.some(f => f.id === id);
    };

    const canAddMoreFavoritos = (): boolean => {
        return favoritos.length < MAX_FAVORITOS;
    };

    const removeFavoritoById = (id: number): void => {
        const newFavoritos = favoritos.filter(f => f.id !== id);
        saveFavoritos(newFavoritos);
    };

    const updateFavorito = (id: number, novosDados: Partial<Setup>): void => {
        const index = favoritos.findIndex(f => f.id === id);
        if (index >= 0) {
            const copy = [...favoritos];
            copy[index] = { ...copy[index], ...novosDados };
            saveFavoritos(copy);
        }
    };

    const clearAllFavoritos = async (): Promise<void> => {
        try {
            await AsyncStorage.removeItem(storageKey);
            setFavoritos([]);
            console.log('✅ Cache de favoritos limpo com sucesso');
        } catch (error) {
            console.error('❌ Erro ao limpar cache de favoritos:', error);
        }
    };

    return (
        <FavoritosContext.Provider value={{ favoritos, toggleFavorito, isFavorito, canAddMoreFavoritos, removeFavoritoById, updateFavorito, clearAllFavoritos }}>
            {children}
        </FavoritosContext.Provider>
    );
}

export function useFavoritos() {
    const context = useContext(FavoritosContext);
    if (!context) {
        throw new Error('useFavoritos deve ser usado dentro de FavoritosProvider');
    }
    return context;
}
