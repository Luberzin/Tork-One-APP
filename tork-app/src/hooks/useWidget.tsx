import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type WidgetType = 'Pedal Chip' | 'Piggyback';

const WIDGET_STORAGE_KEY = '@torkone:currentWidget';

export const useWidget = () => {
  const [currentWidget, setCurrentWidget] = useState<WidgetType>('Pedal Chip');
  const [isLoading, setIsLoading] = useState(true);

  // Carregar o widget salvo ao inicializar
  useEffect(() => {
    loadWidget();
  }, []);

  const loadWidget = async () => {
    try {
      const savedWidget = await AsyncStorage.getItem(WIDGET_STORAGE_KEY);
      if (savedWidget && (savedWidget === 'Pedal Chip' || savedWidget === 'Piggyback')) {
        setCurrentWidget(savedWidget as WidgetType);
      }
    } catch (error) {
      console.error('Erro ao carregar widget:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleWidget = async () => {
    try {
      const newWidget: WidgetType = currentWidget === 'Pedal Chip' ? 'Piggyback' : 'Pedal Chip';
      setCurrentWidget(newWidget);
      await AsyncStorage.setItem(WIDGET_STORAGE_KEY, newWidget);
    } catch (error) {
      console.error('Erro ao salvar widget:', error);
    }
  };

  return {
    currentWidget,
    toggleWidget,
    isLoading,
  };
};
