import React from "react";
import { View, Text, TouchableOpacity, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Flame, Zap } from "lucide-react-native";
import { useColorScheme } from "nativewind";

type TabKey = "pedalchip" | "piggyback";

type Props = {
  items?: TabKey[]; // <-- quais tabs aparecem
  active?: TabKey | null;
  onPressPiggyback?: () => void;
  onPressPedalchip?: () => void;
};

export default function BottomBar({
  items = ["pedalchip", "piggyback"],
  active = null,
  onPressPiggyback,
  onPressPedalchip,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const { width, height } = useWindowDimensions();

  // Valores responsivos baseados no tamanho da tela
  const isSmallScreen = width < 375;
  const isMediumScreen = width >= 375 && width < 414;
  const isLargeScreen = width >= 414;
  const isShortScreen = height < 700;

  // Tamanhos responsivos para ícones
  const iconSize = isSmallScreen ? 22 : isMediumScreen ? 26 : 30;
  
  // Altura da barra responsiva
  const barHeight = isShortScreen ? 60 : isSmallScreen ? 65 : 75;
  
  // Padding responsivo
  const paddingTop = isShortScreen ? 6 : 10;
  const paddingBottom = Math.max(insets.bottom, isShortScreen ? 8 : 12);

  const activeColor = "#FF0000";
  const inactiveColor = colorScheme === "dark" ? "#FFFFFF" : "#000";

  // Classes responsivas para texto
  const getTextSize = () => {
    if (isSmallScreen) return "text-[10px]";
    if (isMediumScreen) return "text-xs";
    return "text-sm";
  };

  return (
    <View
      className="absolute left-0 right-0 bottom-0 bg-white dark:bg-tork-bg-dark border-t border-gray-200 dark:border-gray-700 rounded-t-2xl"
      style={{ paddingBottom, paddingTop }}
    >
      <View 
        className="flex-row items-center justify-around"
        style={{ height: barHeight }}
      >
        {/* Pedalchip */}
        {items.includes("pedalchip") && (
          <TouchableOpacity 
            onPress={onPressPedalchip} 
            className="items-center flex-1 py-2"
            activeOpacity={0.7}
          >
            <Flame
              size={iconSize}
              color={active === "pedalchip" ? activeColor : inactiveColor}
            />
            <Text
              className={`mt-1 ${getTextSize()} ${
                active === "pedalchip"
                  ? "text-tork-red font-saira-semibold"
                  : "text-black dark:text-white font-saira-semibold"
              }`}
            >
              Pedal Chip
            </Text>
          </TouchableOpacity>
        )}

        {/* Piggyback */}
        {items.includes("piggyback") && (
          <TouchableOpacity 
            onPress={onPressPiggyback} 
            className="items-center flex-1 py-2"
            activeOpacity={0.7}
          >
            <Zap
              size={iconSize}
              color={active === "piggyback" ? activeColor : inactiveColor}
            />
            <Text
              className={`mt-1 ${getTextSize()} ${
                active === "piggyback" 
                ? "text-tork-red font-saira-semibold" 
                : "text-black dark:text-white font-saira-semibold"
              }`}
            >
              Piggyback
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
