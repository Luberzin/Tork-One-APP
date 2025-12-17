import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ChevronDown } from "lucide-react-native";


interface SelectButtonProps {
  icon: React.ElementType; // O ícone da esquerda (Sol, Lua, Globo, etc)
  label: string;           // O texto selecionado (ex: "Claro")
  onPress: () => void;     // Ação ao clicar
}

export function SelectButton({ icon: Icon, label, onPress }: SelectButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      // - dark:bg-neutral-800: fundo escuro no dark mode
      className="flex-row items-center justify-between w-full bg-gray-200 dark:bg-neutral-800 p-4 rounded-3xl mb-4"
    >
      <View className="flex-row items-center gap-3">
        {/* Ícone da esquerda */}
        <Icon size={24} className="text-black dark:text-white" />
        
        {/* Texto da opção */}
        <Text className="text-lg font-medium text-black dark:text-white">
          {label}
        </Text>
      </View>

      {/* Seta para baixo */}
      <ChevronDown size={20} className="text-gray-500 dark:text-gray-400" />
    </TouchableOpacity>
  );
}