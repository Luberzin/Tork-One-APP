import { useColorScheme } from 'nativewind';
import React, { useEffect, useRef } from 'react';
import {  Animated, StyleSheet, TouchableOpacity } from 'react-native';

interface ToggleProps {
  value: boolean;
  onValueChange: (val: boolean) => void;
}

export function Toggle({ value, onValueChange }: ToggleProps) {
  const { colorScheme } = useColorScheme();
  const theme = colorScheme ?? "light";

  // 0 = desligado, 1 = ligado
  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value ? 1 : 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [value]);

  // Interpolação para mover a bolinha (46% da largura total quando ativo)
  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  // Define cores baseadas no tema
  const inactiveColor = theme === 'dark' ? '#333333' : '#EEEEEE';
  const activeColor = '#FF0000';

  // Interpolação para a cor de fundo (Track)
  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [inactiveColor, activeColor],
  });

  return (
    <TouchableOpacity onPress={() => onValueChange(!value)} className="w-full rounded-full border dark:border-black  border-[#E6E6E6]">
      <Animated.View 
        style={[styles.track, { backgroundColor }]}
        className="rounded-full justify-center pl-2"
      >
        <Animated.View
          style={[
            styles.thumb,
            { transform: [{ translateX }] }
          ]}
          className="bg-[#D9D9D9] dark:bg-tork-bg-dark rounded-full"
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    aspectRatio: 2, // Proporção largura/altura (56/32 = 1.75)
    paddingHorizontal: '1%',
  },
  thumb: {
    aspectRatio: 1, // Mantém circular
    height: '75%', // 75% da altura do track
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
});