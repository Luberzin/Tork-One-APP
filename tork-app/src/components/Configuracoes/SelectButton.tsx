import React, { Children } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { useAppTheme } from "@/src/hooks/useTemaTom";


interface SelectButtonProps {
  icon: React.ElementType; // O ícone da esquerda (Sol, Lua, Globo, etc)
  children: string;           // O texto selecionado (ex: "Claro")
  onPress: () => void;  // Ação ao clicar
  className?: string;
  variantFonte?: 'Inter' | 'Saira';
}

export function SelectButton({ icon: Icon, className, children, variantFonte, onPress }: SelectButtonProps) {
  const {theme} = useAppTheme();
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      // - dark:bg-neutral-800: fundo escuro no dark mode
      className={`flex-row items-center justify-between w-full bg-[#E6E6E6]  dark:bg-[#333333] border dark:border-black  border-[#E6E6E6] p-2 pr-5 rounded-full ${className}`}
    >
      <View className="flex-row items-center gap-3 rounded-full">
        {/* Ícone da esquerda */}
        <View className='rounded-full p-1 bg-[#D9D9D9] dark:bg-tork-bg-dark'>
          <Icon size={22} color={theme === 'dark' ? '#FFFFFF' : '#1A1A1A'} />
        </View>
        {/* Texto da opção */}
        <Text className={`text-lg ${variantFonte === 'Saira' ? 'font-saira-medium' : 'font-medium'} text-tork-bg-dark dark:text-tork-light-gray`}>
          {children}
        </Text>
      </View>

      {/* Seta para baixo */}
      <ChevronDown size={24} color={theme === 'dark' ? '#FFFFFF' : '#1A1A1A'} />
    </TouchableOpacity>
  );
}