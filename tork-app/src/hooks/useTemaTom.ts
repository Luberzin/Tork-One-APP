import { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "nativewind";

export const useAppTheme = () => {
  const { colorScheme, setColorScheme } = useColorScheme(); //Nesse hook, ele pré-define o tema baseado na configuração do sistema operacional

  // 2. FUNÇÃO: Carregar o tema salvo quando o app abre (PERSISTÊNCIA)
  useEffect(() => {
    const loadTheme = async () => {
      // Vai no HD do celular buscar a chave 'user_theme_preference'
      const savedTheme = await AsyncStorage.getItem("user_theme_preference");
      
      // Se tiver algo salvo (não for nulo), avisa o NativeWind para usar esse tema
      if (savedTheme === "dark" || savedTheme === "light") {
        setColorScheme(savedTheme);
      }
    };
    
    loadTheme();
  }, []);

  // 3. FUNÇÃO: Trocar o tema (Ação do Usuário)
  const toggleTheme = async (newTheme: "light" | "dark") => {
    setColorScheme(newTheme);
    await AsyncStorage.setItem("user_theme_preference", newTheme);
  };
  return {
    theme: colorScheme, 
    setTheme: toggleTheme, 
  };
};