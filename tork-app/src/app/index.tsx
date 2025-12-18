import React from 'react';
import { View, Text, Button } from 'react-native';
import { useAppTheme } from '../hooks/useTemaTom';
import { SelectButton } from '../components/Configuracoes/SelectButton';
import { Moon } from 'lucide-react-native';

export default function TestScreen() {
  const { setTheme, theme } = useAppTheme();

  return (
    // "flex-1": Ocupa a tela toda (resolve o problema de ficar no canto)
    // "justify-center items-center": Centraliza tudo
    // "bg-white dark:bg-neutral-900": Muda o fundo automaticamente
    <View className="flex-1 justify-center items-center bg-white dark:bg-zinc-900 px-5">
      
      {/* Texto muda de cor automaticamente */}
      <Text className="text-3xl font-bold mb-2 text-black dark:text-white">
        Tema: {theme?.toUpperCase()}
      </Text>

      <Text className="text-base mb-10 opacity-70 text-black dark:text-gray-300">
        Agora usando classes do Tailwind!
      </Text>

      <View className="w-[50%] gap-4">
        <Button 
          title="Mudar para CLARO" 
          onPress={() => setTheme('light')} 
        />
      <SelectButton 
      icon={Moon}
      label="Escuro"
      onPress={() => setTheme('dark')} 
      className = 'w-[10%]'
      />
      </View>

    </View>
  );
}