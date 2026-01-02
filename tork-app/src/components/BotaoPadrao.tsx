import React from 'react';
import { Pressable, Text, View } from 'react-native';

interface ButtonProps {
  children: React.ReactNode; 
  className?: string;     // Para estilos de fundo/layout
  textClassName?: string; // Para estilos de cor/fonte (ex: 'text-white')
  onPress?: () => void;
  variante?: 'red' | 'black'; // Prop para definir a cor (vermelho ou preto com borda vermelha)
  contorno?: 'red' | 'black'; // Cor da borda
}

export default function BotaoPadrao({ children, className, textClassName, onPress, variante, contorno = 'red' }: ButtonProps) {
  // Define estilos da borda baseado no contorno
  const contornoStyles = contorno === 'red' 
    ? 'border-tork-red dark:border-red-600'
    : contorno === 'black'
    ? 'border-black dark:border-gray-800'
    : 'border-tork-red dark:border-red-600';

  // Define estilos baseados no variant
  const variantStyles = variante === 'red' 
    ? `bg-tork-red border-2 ${contornoStyles}` 
    : variante === 'black'
    ? `bg-black border-2 ${contornoStyles}`
    : '';

  const variantTextStyles = (variante === 'red' || variante === 'black') ? 'text-white' : '';

  return (
    <Pressable 
      onPress={onPress}
      className={`flex w-full items-center justify-center gap-2 px-4 py-2 rounded-r-lg rounded-l-lg ${variantStyles} ${className}`}
    >
      <Text 
        className={`font-saira ${variantTextStyles} ${textClassName || 'text-white'}`}
      >
        {children}
      </Text>
    </Pressable>
  );
}