import { useEffect } from 'react';
import { useFocusEffect } from 'expo-router';
import { BackHandler } from 'react-native';

/**
 * Hook que impede a navegação para trás (back) em uma tela específica
 * Útil para telas onde o usuário não deve voltar, como login
 */
export function usePreventBackNavigation() {
  useFocusEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        // Retorna true para consumir o evento e impedir o back
        return true;
      }
    );

    return () => backHandler.remove();
  });
}
