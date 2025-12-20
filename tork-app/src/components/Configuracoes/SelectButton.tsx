import React, { Children } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ChevronDown } from "lucide-react-native";


interface SelectButtonProps {
  icon: React.ElementType; // O ícone da esquerda (Sol, Lua, Globo, etc)
  children: string;           // O texto selecionado (ex: "Claro")
  onPress: () => void;  // Ação ao clicar
  className?: string;
}

export function SelectButton({ icon: Icon, className, children, onPress }: SelectButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      // - dark:bg-neutral-800: fundo escuro no dark mode
      className={`flex-row items-center justify-between w-full bg-zinc-200 hover:bg-zinc-100  dark:bg-tork-md-gray dark:border dark:border-black  dark:hover:bg-neutral-500 p-4 rounded-3xl mb-4 ${className}`}
    >
      <View className="flex-row items-center gap-3 rounded-full">
        {/* Ícone da esquerda */}
        <Icon size={24} className="text-black dark:text-white" />
        
        {/* Texto da opção */}
        <Text className="text-lg font-medium text-black dark:text-white">
          {children}
        </Text>
      </View>

      {/* Seta para baixo */}
      <ChevronDown size={20} className="text-black dark:text-white" />
    </TouchableOpacity>
  );
}