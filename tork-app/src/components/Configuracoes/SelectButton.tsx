import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ChevronDown, ChevronRight } from "lucide-react-native";
import { useColorScheme } from "nativewind";


interface SelectButtonProps {
  icon: React.ElementType; // O ícone da esquerda (Sol, Lua, Globo, etc)
  children: string;           // O texto selecionado (ex: "Claro")
  onPress: () => void;  // Ação ao clicar
  className?: string;
  variantFonte?: 'Inter' | 'Saira';
  varianteArrow?: 'down' | 'right';
  iconSize?: 'default' | 'large'; // Tamanho do círculo do ícone
}

export function SelectButton({ icon: Icon, className, children, variantFonte, varianteArrow, iconSize = 'default', onPress }: SelectButtonProps) {
  const { colorScheme } = useColorScheme();
  const theme = colorScheme ?? "light";

  // Define o tamanho do ícone e padding baseado na variante
  const iconDisplaySize = iconSize === 'large' ? 28 : 22;
  const iconPadding = iconSize === 'large' ? 'p-2' : 'p-1';
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      // - dark:bg-neutral-800: fundo escuro no dark mode
      className={`flex-row items-center justify-between w-full bg-[#E6E6E6]  dark:bg-[#333333] border dark:border-black  border-[#E6E6E6] p-2 pr-5 rounded-full ${className}`}
    >
      <View className="flex-row items-center gap-3 rounded-full">
        {/* Ícone da esquerda */}
        <View className={`rounded-full ${iconPadding} bg-[#D9D9D9] dark:bg-tork-bg-dark`}>
          <Icon size={iconDisplaySize} color={theme === 'dark' ? '#FFFFFF' : '#1A1A1A'} />
        </View>
        {/* Texto da opção */}
        <Text className={`text-lg ${variantFonte === 'Saira' ? 'font-saira-medium' : 'font-medium'} text-tork-bg-dark dark:text-tork-light-gray`}>
          {children}
        </Text>
      </View>

      {/* Seta para baixo */}
      {varianteArrow === 'right' ? (
        <ChevronRight size={24} color={theme === 'dark' ? '#FFFFFF' : '#1A1A1A'} />
      ) : (
        <ChevronDown size={24} color={theme === 'dark' ? '#FFFFFF' : '#1A1A1A'} />
      )}
    </TouchableOpacity>
  );
}