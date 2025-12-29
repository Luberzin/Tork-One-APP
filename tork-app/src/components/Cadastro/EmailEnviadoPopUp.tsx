import { useAppTheme } from '@/src/hooks/useTemaTom';
import React from 'react';
import { View, Text } from 'react-native';
import BotaoPadrao from '../BotaoPadrao';
import { useRouter } from 'expo-router';

interface PopupProps {
  onClose: () => void;
}

export default function PopUpEmailEnviado({ onClose }: PopupProps) {
    const router = useRouter()
    const {theme} = useAppTheme();
    const handleContinuar = () => {
        onClose()
        router.push({
            pathname: "/(SignOut)/cadastro2",})
    }
  return (
    <View 
    key={theme}
    className="absolute inset-0 z-50 bg-black/50 items-center justify-center">
      
      {/*  O CARD BRANCO */}
      <View className="bg-white dark:bg-tork-bg-gray p-6 rounded-3xl mx-8 items-center shadow-2xl">
        
        <Text className="text-xl font-extrabold text-black dark:text-white ">
          Email de confirmação
        </Text>
        <Text className="text-xl font-extrabold text-black dark:text-white ">
          foi enviado!
        </Text>

        <BotaoPadrao 
          className = 'bg-black border border-tork-red w-[80%]'
          onPress = {handleContinuar} //push.login
        > 
        Ok!
        </BotaoPadrao>
      </View>
    </View>
  );
}