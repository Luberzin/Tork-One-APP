import React, { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useAppTheme } from '../hooks/useTemaTom';
import LoadingSpinner from './LoadingSpinner';
import { useIdioma } from '../hooks/useIdioma';

interface ButtonProps {
  children: React.ReactNode;  
  onPress?: () => void;
  varianteBackgroundDark?: 'dark-gray' | 'black' | 'red';
  varianteBackgroundLight?: 'red' | 'black' | 'white' | 'gray' // prop referindo à tela clara
  varianteFonte?: 'roboto' | 'saira-stencil' | 'saira-medium';
  varianteTextColor?:'red' | 'white' | 'black';
  varianteTextColorBlack?:'white'
  border?: 'red' | 'gray';
  borderBlack?: 'gray' | 'red';
  disabled?: boolean;
  isLoading?: boolean;
}

export default function BotaoPadrao({
   children,
   onPress,
   varianteBackgroundDark,
   varianteBackgroundLight,
   varianteFonte,
   varianteTextColor,
   varianteTextColorBlack,
   border,
   borderBlack,
   disabled = false,
   isLoading = false,
  }: ButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  
  // Define estilos baseados no variant
  const { theme = "light" } = useAppTheme();
  const { currentLanguage } = useIdioma()

  const handlePress = async () => {
    if (onPress && !isPressed && !disabled && !isLoading) {
      setIsPressed(true);
      try {
        await onPress();
      } finally {
        setIsPressed(false);
      }
    }
  };

  const variantBgLight = varianteBackgroundLight === 'red'
    ? 'bg-tork-red'
    : varianteBackgroundLight === 'black'
    ? 'bg-black'
    : varianteBackgroundLight === 'white'
    ? 'bg-white'
    : varianteBackgroundLight === 'gray'
    ? 'bg-tork-gray-pannel'
    : '';

  const variantBgDark = varianteBackgroundDark === 'dark-gray'
    ? 'dark:bg-tork-dark-gray' 
    : varianteBackgroundDark === 'black'
    ? 'dark:bg-tork-bg-dark'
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
    : varianteTextColor === 'black'
    ? 'text-black'
    : 'text-white';

  const variantTextColorBlack = varianteTextColorBlack === 'white'
  ? 'dark:text-white'
  : '';
    
  const variantBorder = border === 'red'
    ? 'border-2 border-tork-red'
    : border === 'gray'
    ? 'border-[1px] border-tork-light-gray'
    : '';

  const variantBorderBlack = borderBlack === 'gray'
    ? 'border-2 dark:border-tork-dark-gray'
    : borderBlack === 'red'
    ? 'border-2 dark:border-tork-red'
    : '';

  const isButtonDisabled = disabled || isPressed || isLoading;
  const disabledStyles = isButtonDisabled ? 'opacity-50' : '';
  
  return (
    <TouchableOpacity 
      onPress={handlePress}
      disabled={isButtonDisabled}
      activeOpacity={0.7}
      key={ currentLanguage }
      className={`flex items-center justify-center rounded-2xl w-full h-full ${variantBorder} ${variantBorderBlack} ${disabledStyles} ${variantBgLight} ${variantBgDark} `}
    >
      {/* Espaço reservado para o componente de loading */}
      {isLoading ? (
        <LoadingSpinner 
          size="small" 
          color={varianteTextColor === 'red' ? '#FF0000' : '#FFFFFF'} 
        />
      ) : (
        <Text 
          className={`text-xl md:text-2xl ${variantFont} ${variantTextColor} ${variantTextColorBlack}`}
        >
          {children}
        </Text>
      )}
    </TouchableOpacity>
  );
}