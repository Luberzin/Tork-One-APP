import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ConfiguracoesContextType {
  autoStop: boolean;
  setAutoStop: (value: boolean) => void;
}

const ConfiguracoesContext = createContext<ConfiguracoesContextType | undefined>(undefined);

export function ConfiguracoesProvider({ children }: { children: ReactNode }) {
  const [autoStop, setAutoStop] = useState(false);

  // Carrega o valor salvo ao iniciar
  useEffect(() => {
    AsyncStorage.getItem('autoStop').then(value => {
      if (value !== null) {
        setAutoStop(JSON.parse(value));
      }
    });
  }, []);

  // Salva automaticamente quando muda
  useEffect(() => {
    AsyncStorage.setItem('autoStop', JSON.stringify(autoStop));
  }, [autoStop]);

  return (
    <ConfiguracoesContext.Provider value={{ autoStop, setAutoStop }}>
      {children}
    </ConfiguracoesContext.Provider>
  );
}

export function useConfiguracoes() {
  const context = useContext(ConfiguracoesContext);
  if (!context) {
    throw new Error('useConfiguracoes deve ser usado dentro de ConfiguracoesProvider');
  }
  return context;
}
