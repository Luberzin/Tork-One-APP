import "../../utils/idiomas/i18n"; 
import { LanguageProvider } from "../hooks/useIdioma";
import { SplashScreen, Stack } from "expo-router";
import React from "react";
import "../../global.css";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useFonts } from "expo-font";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuthContextProvider from "../context/authContext";
import { FavoritosProvider } from "../context/favoritosContext";
import { ConfiguracoesProvider } from "../context/configuracoesContext";
import { BLEProvider, useBLEContext } from "../context/BLEContext";
import { CarroSelecionadoProvider } from "../context/carroSelecionadoContext";
import useBLE from "../hooks/useBLE";
import { WidgetProvider } from "../context/widgetContext";
import { useAppTheme } from "../hooks/useTemaTom";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';



// Impede que a splash screen desapareça automaticamente
SplashScreen.preventAutoHideAsync();

// Cria o QueryClient fora do componente para evitar recriação em cada render
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,     // 5 minutos
      gcTime: 1000 * 60 * 10,       // 10 minutos (anteriormente cacheTime)
      retry: 3,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();

  const statusBarBgColor = theme === 'dark' ? '#1A1A1A' : '#FFFFFF';
  const statusBarStyle = theme === 'dark' ? 'light' : 'dark';

  const [loaded, error] = useFonts({
    "SairaStencilOne": require("../../assets/fonts/SairaStencilOne-Regular.ttf"),
    "SairaSemiCondensed-Thin": require("../../assets/fonts/SairaSemiCondensed-Thin.ttf"),
    "SairaSemiCondensed-ExtraLight": require("../../assets/fonts/SairaSemiCondensed-ExtraLight.ttf"),
    "SairaSemiCondensed-Light": require("../../assets/fonts/SairaSemiCondensed-Light.ttf"),
    "SairaSemiCondensed-Regular": require("../../assets/fonts/SairaSemiCondensed-Regular.ttf"),
    "SairaSemiCondensed-Medium": require("../../assets/fonts/SairaSemiCondensed-Medium.ttf"),
    "SairaSemiCondensed-SemiBold": require("../../assets/fonts/SairaSemiCondensed-SemiBold.ttf"),
    "SairaSemiCondensed-Bold": require("../../assets/fonts/SairaSemiCondensed-Bold.ttf"),
    "SairaSemiCondensed-ExtraBold": require("../../assets/fonts/SairaSemiCondensed-ExtraBold.ttf"),
    "SairaSemiCondensed-Black": require("../../assets/fonts/SairaSemiCondensed-Black.ttf"),
    "RobotoCondensed-Bold": require('../../assets/fonts/RobotoCondensed-Bold.ttf'),
    "RobotoCondensed-Medium": require('../../assets/fonts/RobotoCondensed-Medium.ttf')
  });

  React.useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <>
      {/* View para simular o fundo do StatusBar */}
      <View style={{ 
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: insets.top, 
        backgroundColor: statusBarBgColor,
        zIndex: 9999
      }} />
      
      {/*Os provider que precisam ser compartilhados entre telas devem estar sempre acima do GestureHandlerRootView, para evitar que sejam desmontados e percam o estado ao navegar entre telas.*/}
      <StatusBar 
        style={statusBarStyle} 
        backgroundColor={statusBarBgColor}
        translucent={true}
      />
      <QueryClientProvider client={queryClient}>
        <LanguageProvider> {/* 🌍 MOVIDO PARA CÁ: Agora todos abaixo dele podem ser traduzidos */}
          <AuthContextProvider>
            <CarroSelecionadoProvider>
              <BLEProvider useBLEHook={useBLE}>
                <FavoritosProvider>
                  <ConfiguracoesProvider>
                    <WidgetProvider>
                      <GestureHandlerRootView style={{ flex: 1 }}>
                        <Stack screenOptions={{ headerShown: false }} />
                      </GestureHandlerRootView>
                    </WidgetProvider>
                  </ConfiguracoesProvider>
                </FavoritosProvider>
              </BLEProvider>
            </CarroSelecionadoProvider>
          </AuthContextProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </>
  );
}
