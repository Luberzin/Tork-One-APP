import React from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  touched?: boolean;
}

export default function Input({ label, error, touched, className, ...rest }: InputProps) {
  
  const hasError = touched && error;

  // Lógica das classes dinâmicas
  let inputClasses = "rounded-2xl border px-4 py-3 text-base ";

  if (hasError) {
    // ERRO:
    // Light: bg-red-100 (fundo vermelho suave), border-red-500, texto vermelho escuro
    // Dark: bg-tork-md-gray (fundo original), border-red-500 (borda vermelha), texto branco
    inputClasses += "bg-white border-tork-red text-black dark:text-tork-light-gray dark:bg-tork-md-gray dark:border-tork-red dark:text-tork-light-gray";
  } else {
    // PADRÃO (Sem erro):
    // Light: bg-white, borda cinza, texto preto
    // Dark: bg-tork-md-gray, borda cinza, texto branco
    inputClasses += "bg-white border-tork-red text-black dark:text-tork-light-gray dark:bg-tork-md-gray dark:text-tork-light-gray";
  }

  return (
    <View className="mb-4">
      <Text className="text-black dark:text-white font-semibold text-base mb-2">
        {label}
      </Text>
      
      <TextInput
        className={`${inputClasses} ${className}`}
        // Placeholder condicional: cinza escuro no light, cinza claro no dark
        placeholderTextColor= '#d1d5db' 
        {...rest} 
      />

      {hasError && (
        <Text className="text-tork-red text-xs mt-1 ml-2 font-medium">
          {error}
        </Text>
      )}
    </View>
  );
}