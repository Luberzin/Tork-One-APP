import { useAppTheme } from '@/src/hooks/useTemaTom';
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import BotaoPadrao from '../BotaoPadrao';
import { useRouter } from 'expo-router';

interface PopupProps {
  onClose: () => void;
}

export default function PopUpSenhaCadastrada({ onClose }: PopupProps) {
    const {theme} = useAppTheme();
    const router = useRouter();
    const handleCadastrar = () => {
      onClose()
      router.replace({
        pathname: '/(SignOut)/login'
      })
    }
  return (
    <View className="absolute inset-0 z-50 bg-black/50 items-center justify-center" key={theme}>
      
      {/*  O CARD BRANCO */}
      <View className="bg-white dark:bg-tork-bg-gray p-6 rounded-3xl mx-8 items-center shadow-2xl">
        
        <Text className="text-xl font-extrabold text-black dark:text-white ">
          Senha cadastrada com 
        </Text>

        <Text className="text-xl font-extrabold text-black dark:text-white mb-4">
          sucesso! 
        </Text>

        <BotaoPadrao 
          className = 'bg-black border border-tork-red w-[80%]'
          onPress = {handleCadastrar} 
        > 
        Ok!
        </BotaoPadrao>
      </View>
    </View>
  );
}