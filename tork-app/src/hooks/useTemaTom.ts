import { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "nativewind";

export const useAppTheme = () => {
  const { colorScheme, setColorScheme } = useColorScheme();

  // 1. CARREGAR TEMA (Igual ao seu, está ótimo!)
  useEffect(() => {
    const loadTheme = async () => {
      const savedTheme = await AsyncStorage.getItem("user_theme_preference");
      if (savedTheme === "dark" || savedTheme === "light") {
        setColorScheme(savedTheme);
      }
    };
    loadTheme();
  }, []);

  // 2. FUNÇÃO INTELIGENTE (TOGGLE)
  const toggleTheme = async () => {
    // Verifica qual é o estado atual para definir o oposto
    const newTheme = colorScheme === "dark" ? "light" : "dark";
    
    // Atualiza o NativeWind
    setColorScheme(newTheme);
    
    // Salva a preferência
    await AsyncStorage.setItem("user_theme_preference", newTheme);
  };

  return {
    theme: colorScheme ?? "light",      // 'light' ou 'dark', nunca undefined
    toggleTheme,             // Função que alterna sozinha
    setTheme: setColorScheme // Caso precise forçar um valor específico (opcional)
  };
};