import { SplashScreen, Stack } from "expo-router";
import React from "react";
import "../../global.css";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { LanguageProvider } from "../hooks/useIdioma";
import { useFonts } from "expo-font";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuthContextProvider from "../context/authContext";
import { FavoritosProvider } from "../context/favoritosContext";
import { ConfiguracoesProvider } from "../context/configuracoesContext";
import { BLEProvider, useBLEContext } from "../context/BLEContext";
import useBLE from "../hooks/useBLE";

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
    <QueryClientProvider client={queryClient}>
      <AuthContextProvider>
        <BLEProvider useBLEHook={useBLE}>
          <FavoritosProvider>
            <ConfiguracoesProvider>
              <GestureHandlerRootView style={{ flex: 1 }}>
                <LanguageProvider>
                  <Stack screenOptions={{ headerShown: false }} />
                </LanguageProvider>
              </GestureHandlerRootView>
            </ConfiguracoesProvider>
          </FavoritosProvider>
        </BLEProvider >
      </AuthContextProvider>
    </QueryClientProvider>
  );
}
