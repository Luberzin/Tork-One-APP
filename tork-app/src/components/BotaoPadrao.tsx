import React from 'react';
import { Pressable, Text, View } from 'react-native';

interface ButtonProps {
  children: React.ReactNode; 
  className?: string;     // Para estilos de fundo/layout
  textClassName?: string; // Para estilos de cor/fonte (ex: 'text-white')
  onPress?: () => void;   
}

export default function BotaoAzul({ children, className, textClassName, onPress }: ButtonProps) {
  return (
    <Pressable 
      onPress={onPress} // Usamos onPress
      className={`flex items-center justify-center gap-2 px-4 py-2 rounded-r-lg rounded-l-lg ${className}`}
    >
      <Text 
        className={`font-semibold ${textClassName || 'text-white'}`}
      >
        {children}
      </Text>
    </Pressable>
  );
}