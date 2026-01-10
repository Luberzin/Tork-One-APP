import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useAppTheme } from '../hooks/useTemaTom';

interface ButtonProps {
  children: React.ReactNode;  
  onPress?: () => void;
  varianteBackgroundDark?: 'dark-gray' | 'black' | 'red';
  varianteBackgroundLight?: 'red' | 'black' | 'white' // prop referindo à tela clara
  varianteFonte?: 'roboto' | 'saira-stencil' | 'saira-medium';
  varianteTextColor?:'red' | 'white';
  border?: 'red';
  disabled?: boolean;
}

export default function BotaoPadrao({
   children,
   onPress,
   varianteBackgroundDark,
   varianteBackgroundLight,
   varianteFonte,
   varianteTextColor, 
   border,
   disabled = false,
  }: ButtonProps) {
  // Define estilos baseados no variant
  const { theme } = useAppTheme();

  const variantBgLight = varianteBackgroundLight === 'red'
    ? 'bg-tork-red'
    : varianteBackgroundLight === 'black'
    ? 'bg-black'
    : varianteBackgroundLight === 'white'
    ? 'bg-white'
    : '';

  const variantBgDark = varianteBackgroundDark === 'dark-gray'
    ? 'dark:bg-tork-dark-gray' 
    : varianteBackgroundDark === 'black'
    ? 'dark:bg-black'
    : varianteBackgroundDark === 'red'
    ? 'dark:bg-tork-red'
    : ''

  const variantFont = varianteFonte === 'roboto'
    ? 'font-roboto-bold' 
    : varianteFonte === 'saira-medium'
    ? 'font-saira-medium'
    : varianteFonte === 'saira-stencil'
    ? 'font-saira-stencil'
    : '';

  const variantTextColor = varianteTextColor === 'red'
    ? 'text-tork-red' 
    : 'text-white';
    
  const variantBorder = border === 'red'
    ? 'border-2 border-tork-red'
    : '';

  const disabledStyles = disabled ? 'opacity-50' : '';
  return (
    <TouchableOpacity 
      onPress={onPress}
      key={theme}
      className={`flex items-center justify-center rounded-2xl w-full h-full ${variantBorder} ${disabledStyles} ${variantBgLight} ${variantBgDark} `}
    >
      <Text 
        className={` text-xl  md:text-2xl ${variantFont} ${variantTextColor}`}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}