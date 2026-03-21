import React, { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { View, Text, TextInput, TextInputProps, TouchableOpacity } from 'react-native';
import { Pencil, Check } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';

interface InputUnderlineProps extends TextInputProps {
  error?: string;
  touched?: boolean;
}

const InputUnderline = forwardRef<TextInput, InputUnderlineProps>(({ error, touched, className, onChangeText, value, onSubmitEditing, returnKeyType, ...rest }, ref) => {
  const hasError = touched && error;
  const [isEditing, setIsEditing] = useState(false);
  const { colorScheme } = useColorScheme();
  const inputRef = useRef<TextInput>(null);
  
  // Expõe métodos do TextInput para o componente pai
  useImperativeHandle(ref, () => ({
    focus: () => {
      setIsEditing(true);
      setTimeout(() => inputRef.current?.focus(), 100);
    },
    blur: () => inputRef.current?.blur(),
    clear: () => inputRef.current?.clear(),
    isFocused: () => inputRef.current?.isFocused() || false,
    setNativeProps: (nativeProps: any) => inputRef.current?.setNativeProps(nativeProps),
  } as any));
  
  const iconColor = colorScheme === 'dark' ? '#ffffff' : '#000000';
  const placeholderColor = isEditing 
  ? (colorScheme === 'dark' ? '#9ca3af' : '#d1d5db')
  : (colorScheme === 'dark' ? '#ffffff' : '#000000');

  const handleContainerPress = () => {
    setIsEditing(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };
  
  const handleDonePress = () => {
    setIsEditing(false);
    inputRef.current?.blur();
  };

  const handleSubmitEditing = (e: any) => {
    setIsEditing(false);
    inputRef.current?.blur();
    onSubmitEditing?.(e);
  };

  return (
    <>
      {/* Container principal - agora com largura fixa ou flexível */}
      <TouchableOpacity 
        onPress={handleContainerPress}
        activeOpacity={0.5}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        className="flex-row items-center justify-center border-b-2 border-tork-red dark:border-red-800 "
        style={{ minHeight: 50 }}
      >
        {/* Input centralizado */}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          className={`font-saira-bold text-3xl text-tork-bg-dark dark:text-white text-center flex-1 ${className}`}
          placeholderTextColor={placeholderColor}
          editable={isEditing}
          placeholder="Nome"
          returnKeyType={returnKeyType}
          onSubmitEditing={handleSubmitEditing}
          pointerEvents={isEditing ? 'auto' : 'none'}
          style={{ 
            includeFontPadding: false, 
            textAlignVertical: 'center',
            paddingVertical: 2,
            lineHeight: 42
          }}
          {...rest}
        />

        {/* Ícone de edição/confirmação */}
        <TouchableOpacity 
          onPress={isEditing ? handleDonePress : handleContainerPress} 
          className=""
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={{ zIndex: 99, elevation: 5 }}
        >
          {isEditing ? (
            <Check size={22} color={iconColor} strokeWidth={2.5} />
          ) : (
            <Pencil size={20} color={iconColor} strokeWidth={2} />
          )}
        </TouchableOpacity>
      </TouchableOpacity>

      {/* Mensagem de erro */}
      {hasError && (
        <Text className="text-tork-red text-xs mt-1 font-medium text-center">
          {error}
        </Text>
      )}
    </>
  );
});

InputUnderline.displayName = 'InputUnderline';

export default InputUnderline;
