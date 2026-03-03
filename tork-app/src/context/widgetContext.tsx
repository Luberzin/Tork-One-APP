import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';

type WidgetType = 'Pedal Chip' | 'Piggyback';

interface WidgetContextType {
  currentWidget: WidgetType;
  setCurrentWidget: (value: WidgetType) => void;
  toggleWidget: () => void;
  isLoading: boolean;
}

const WidgetContext = createContext<WidgetContextType | undefined>(undefined);

const WIDGET_STORAGE_KEY = '@torkone:currentWidget';

export function WidgetProvider({ children }: { children: ReactNode }) {
  const [currentWidget, setCurrentWidgetState] = useState<WidgetType>('Pedal Chip');
  const [isLoading, setIsLoading] = useState(true);

  // Carrega o valor salvo ao iniciar
  useEffect(() => {
    const loadWidget = async () => {
      try {
        const savedWidget = await AsyncStorage.getItem(WIDGET_STORAGE_KEY);
        if (savedWidget && (savedWidget === 'Pedal Chip' || savedWidget === 'Piggyback')) {
          setCurrentWidgetState(savedWidget as WidgetType);
        }
      } catch (error) {
        console.error('Erro ao carregar widget:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadWidget();
  }, []);

  // Função para definir o widget e salvar no AsyncStorage
  const setCurrentWidget = useCallback((value: WidgetType) => {
    setCurrentWidgetState(value);
    AsyncStorage.setItem(WIDGET_STORAGE_KEY, value).catch(console.error);
  }, []);

  // Toggle widget - atualiza estado E salva no AsyncStorage
  const toggleWidget = useCallback(() => {
    setCurrentWidgetState(prev => {
      const newValue: WidgetType = prev === 'Pedal Chip' ? 'Piggyback' : 'Pedal Chip';
      AsyncStorage.setItem(WIDGET_STORAGE_KEY, newValue).catch(console.error);
      return newValue;
    });
  }, []);

  // Memoizar o valor do context
  const contextValue = useMemo(() => ({
    currentWidget,
    setCurrentWidget,
    toggleWidget,
    isLoading,
  }), [currentWidget, setCurrentWidget, toggleWidget, isLoading]);

  return (
    <WidgetContext.Provider value={contextValue}>
      {children}
    </WidgetContext.Provider>
  );
}

export function useWidget() {
  const context = useContext(WidgetContext);
  if (!context) {
    throw new Error('useWidget deve ser usado dentro de WidgetProvider');
  }
  return context;
}
