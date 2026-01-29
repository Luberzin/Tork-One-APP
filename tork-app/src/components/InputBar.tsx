import React, { forwardRef } from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';
import { useAppTheme } from '../hooks/useTemaTom';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  touched?: boolean;
}

const Input = forwardRef<TextInput, InputProps>(({ label, error, touched, className, ...rest }, ref) => {
  const {theme = "light"} = useAppTheme();
  const hasError = touched && error;
  let inputClasses = "rounded-xl border font-medium px-4 py-3 text-base bg-white border-tork-red dark:border-tork-md-gray text-black dark:text-tork-light-gray dark:bg-tork-md-gray"

  return (
    <View className="mb-4" key={theme}>
      <Text className="text-black dark:text-white font-saira-semibold text-base mb-2">
        {label}
      </Text>
      
      <TextInput
        ref={ref}
        className={`${inputClasses} ${className} `}
        // Placeholder condicional: cinza escuro no light, cinza claro no dark
        placeholderTextColor= '#CCCCCC' 
        {...rest} 
      />

      {hasError && (
        <Text className="text-tork-red text-xs mt-1 ml-2 font-medium">
          {error}
        </Text>
      )}
    </View>
  );
});

Input.displayName = 'InputBar';

export default Input;