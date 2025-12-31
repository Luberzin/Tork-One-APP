import React from 'react';
import { Pressable, Text, View } from 'react-native';

interface ButtonProps {
  children: React.ReactNode; 
  className?: string;     // Para estilos de fundo/layout
  textClassName?: string; // Para estilos de cor/fonte (ex: 'text-white')
  onPress?: () => void;
  variante?: 'red' | 'black'; // Nova prop para definir a cor (vermelho ou preto com borda vermelha)
}

export default function BotaoPadrao({ children, className, textClassName, onPress, variante }: ButtonProps) {
  // Define estilos baseados no variant
  const variantStyles = variante === 'red' 
    ? 'bg-tork-red border-2 border-tork-red' 
    : variante === 'black'
    ? 'bg-black border-2 border-tork-red'
    : '';

  const variantTextStyles = (variante === 'red' || variante === 'black') ? 'text-white' : '';

  return (
    <Pressable 
      onPress={onPress}
      className={`flex items-center justify-center gap-2 px-4 py-2 rounded-r-lg rounded-l-lg ${variantStyles} ${className}`}
    >
      <Text 
        className={`font-semibold ${variantTextStyles} ${textClassName || 'text-white'}`}
      >
        {children}
      </Text>
    </Pressable>
  );
}