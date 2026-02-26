import React, { useState } from 'react';
import { View, Text, TextInput, TextInputProps, TouchableOpacity } from 'react-native';
import { Pencil, Check } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';

interface InputUnderlineProps extends TextInputProps {
  error?: string;
  touched?: boolean;
}

export default function InputUnderline({ error, touched, className, onChangeText, value, ...rest }: InputUnderlineProps) {
  const hasError = touched && error;
  const [isEditing, setIsEditing] = useState(false);
  const [internalText, setInternalText] = useState('');
  const { colorScheme } = useColorScheme();

  // Lógica para saber qual texto usar para calcular a largura (Controlado vs Não Controlado)
  const textValue = value !== undefined ? value : internalText;
  // O texto fantasma deve ser o valor atual OU o placeholder (se estiver vazio)
  const ghostText = textValue || rest.placeholder || '';
  
  // Cor do placeholder baseada no tema e estado de edição
  const placeholderColor = isEditing 
    ? (colorScheme === 'dark' ? '#9ca3af' : '#d1d5db')
    : (colorScheme === 'dark' ? '#ffffff' : '#000000');
  
  // Cor dos ícones baseada no tema
  const iconColor = colorScheme === 'dark' ? '#ffffff' : '#000000';

  const handleEditPress = () => setIsEditing(true);
  const handleDonePress = () => setIsEditing(false);

  const handleTextChange = (text: string) => {
    setInternalText(text);
    onChangeText?.(text);
  };

  return (
    <View className="mb-6 items-center w-full">
      {/* Container da linha vermelha: Flex Row + Self Center + Border Bottom */}
      <View className="flex-row items-center justify-center border-b-2 border-tork-red pb-1 self-center">
        
        {/* Container Relativo para o Input e o Texto Fantasma */}
        <View className="relative justify-center items-center px-4" pointerEvents="box-none">
          
          {/* 1. TEXTO FANTASMA (Invisível) 
              Ele define a largura do container. Deve ter a MESMA fonte e tamanho do Input. 
              opacity-0 o torna invisível, mas ele ocupa espaço.
          */}
          <Text 
            className={`font-saira-bold text-black dark:text-white text-3xl text-center px-1 opacity-0 ${className}`}
          >
            {ghostText}
          </Text>

          {/* 2. INPUT REAL (Absoluto)
              Ele flutua por cima do texto fantasma e ocupa 100% da largura dele.
              pointerEvents="none" quando não está editando impede que o TextInput
              intercepte toques destinados ao botão.
          */}
          <TextInput
            value={textValue}
            className={`absolute top-0 bottom-0 left-0 right-0 font-saira-bold text-black text-3xl dark:text-white text-center p-0 ${className}`}
            placeholderTextColor={placeholderColor}
            editable={isEditing}
            pointerEvents={isEditing ? 'auto' : 'none'}
            onChangeText={handleTextChange}
            {...rest}
          />
        </View>

        {/* Ícone dentro da mesma View da borda, logo após o input */}
        <TouchableOpacity
          onPress={isEditing ? handleDonePress : handleEditPress}
          activeOpacity={0.5}
          className="ml-2 p-2"
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          style={{ zIndex: 99, elevation: 5 }}
        >
          {isEditing ? (
            <Check size={22} color={iconColor} strokeWidth={2.5} />
          ) : (
            <Pencil size={20} color={iconColor} strokeWidth={2} />
          )}
        </TouchableOpacity>

      </View>

      {hasError && (
        <Text className="text-tork-red text-xs mt-1 font-medium">
          {error}
        </Text>
      )}
    </View>
  );
}