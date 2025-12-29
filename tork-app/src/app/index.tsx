import React from 'react';
import { View, Text, Button } from 'react-native';
import { useAppTheme } from '../hooks/useTemaTom';
import { SelectButton } from '../components/Configuracoes/SelectButton';
import { Moon } from 'lucide-react-native';
import InputBar from '../components/InputBar';
import BotaoPadrao from '../components/BotaoPadrao';
import { router } from 'expo-router';

export default function TestScreen() {
  const { toggleTheme, theme } = useAppTheme();

  return (
    // "flex-1": Ocupa a tela toda (resolve o problema de ficar no canto)
    // "justify-center items-center": Centraliza tudo
    // "bg-white dark:bg-neutral-900": Muda o fundo automaticamente
    <View className="flex-1 justify-center items-center bg-white dark:bg-zinc-800 px-5">
      
      {/* Texto muda de cor automaticamente */}
      <Text className="text-3xl font-bold mb-2 text-red-700 dark:text-red-600">
        Tema: {theme?.toUpperCase()}
      </Text>

      <Text className="text-base mb-10 opacity-70 text-black dark:text-gray-300">
        Agora usando classes do Tailwind!
      </Text>

      <View className="w-[50%] gap-4">
        <SelectButton 
          onPress={toggleTheme}
          icon={Moon}
        >
          {theme === 'dark' ? 'Claro' : 'Escuro'}
        </SelectButton>  
        <InputBar
          label="Nome"
          placeholder="Digite seu nome"
          onChangeText={() => {}}
        />
        <BotaoPadrao 
        className = 'bg-white border-2 border-tork-red dark:bg-tork-md-gray dark:border-tork-red'
        textClassName = 'text-tork-red dark:text-tork-red'
        onPress={ () => router.push('/(SignOut)/(EsqueciSenha)/esqueciSenha3')}
        >esquecisenha1</BotaoPadrao>
        <BotaoPadrao 
        className = 'bg-white border-2 border-tork-red dark:bg-tork-md-gray dark:border-tork-red'
        textClassName = 'text-tork-red dark:text-tork-red'
        onPress={ () => router.push('/(SignOut)/login')}
        >login</BotaoPadrao>
      </View>

    </View>
  );
}