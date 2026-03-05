import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type WidgetType = 'Pedal Chip' | 'Piggyback';

interface WidgetContextType {
  currentWidget: WidgetType;
  toggleWidget: () => void;
  isLoading: boolean;
}

const WidgetContext = createContext<WidgetContextType | undefined>(undefined);

const WIDGET_STORAGE_KEY = '@torkone:currentWidget';

export function WidgetProvider({ children }: { children: ReactNode }) {
  const [currentWidget, setCurrentWidget] = useState<WidgetType>('Pedal Chip');
  const [isLoading, setIsLoading] = useState(true);

  // Carrega o widget salvo ao montar o Provider (uma única vez para toda a árvore)
  useEffect(() => {
    AsyncStorage.getItem(WIDGET_STORAGE_KEY).then(saved => {
      if (saved === 'Pedal Chip' || saved === 'Piggyback') {
        setCurrentWidget(saved);
      }
      setIsLoading(false);
    });
  }, []);

  const toggleWidget = async () => {
    const newWidget: WidgetType = currentWidget === 'Pedal Chip' ? 'Piggyback' : 'Pedal Chip';
    setCurrentWidget(newWidget); // atualiza o estado compartilhado → todos os consumers re-renderizam
    await AsyncStorage.setItem(WIDGET_STORAGE_KEY, newWidget);
  };

  return (
    <WidgetContext.Provider value={{ currentWidget, toggleWidget, isLoading }}>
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