import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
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

  const activeColor = "#FF0000";
  const inactiveColor = colorScheme === "dark" ? "#FFFFFF" : "#000";

  return (
    <View
      className="absolute left-0 right-0 bottom-0 bg-white dark:bg-tork-bg-dark border-t border-gray-200 dark:border-gray-700 rounded-t-2xl"
      style={{ paddingBottom: Math.max(insets.bottom, 12), paddingTop: 10 }}
    >
      <View className="flex-row items-center justify-around h-20">
        {/* Piggy */}
        {items.includes("pedalchip") && (
          <TouchableOpacity onPress={onPressPedalchip} className="items-center">
            <Flame
              size={26}
              color={active === "pedalchip" ? activeColor : inactiveColor}
            />
            <Text
              className={`mt-1 text-xs ${
                active === "pedalchip"
                  ? "text-tork-red font-saira-semibold"
                  : "text-black dark:text-white font-saira-semibold"
              }`}
            >
              Pedalchip
            </Text>
          </TouchableOpacity>
        )}

        {/* Piggyback */}
        {items.includes("piggyback") && (
          <TouchableOpacity onPress={onPressPiggyback} className="items-center">
            <Zap
              size={26}
              color={active === "piggyback" ? activeColor : inactiveColor}
            />
            <Text
              className={`mt-1 text-xs ${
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
