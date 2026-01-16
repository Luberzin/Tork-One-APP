import React from 'react';
import { ActivityIndicator, View } from 'react-native';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
}

export default function LoadingSpinner({ 
  size = 'small', 
  color = '#ffffff' 
}: LoadingSpinnerProps) {
  return (
    <View className="flex items-center justify-center">
      <ActivityIndicator size={size} color={color} />
    </View>
  );
}
