import { SplashScreen, Stack } from "expo-router";
import React from "react";
import "../../global.css";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { LanguageProvider } from "../hooks/useIdioma";


export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <LanguageProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </LanguageProvider>
    </GestureHandlerRootView>
  );
}
