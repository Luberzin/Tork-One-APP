import React, { useState } from 'react';
import { View, Text, TouchableOpacity, useColorScheme } from 'react-native';
import { Star } from 'lucide-react-native';
import { useFavoritos } from '../context/favoritosContext';
import { router } from 'expo-router';

interface CardSetupProps {
    id: number;
    titulo: string;
    pedalChip: number;
    piggyBack: number;
    onShowPopup: () => void;
}

export default function CardSetup({ id, titulo, pedalChip, piggyBack, onShowPopup }: CardSetupProps) {
    const { toggleFavorito, isFavorito, canAddMoreFavoritos } = useFavoritos();
    const isFav = isFavorito(id);
    const colorScheme = useColorScheme();
    
    // Define as cores da estrela baseado no tema
    const starColor = isFav 
        ? "#FFD700" 
        : (colorScheme === 'dark' ? "#FFFFFF" : "#333");
    const starFill = isFav ? "#FFD700" : "transparent";

    const handleStarPress = (e: any) => {
        e.stopPropagation(); // Evita que o clique na estrela acione o card
        
        // Se já é favorito, permite remover
        if (isFav) {
            toggleFavorito({ id, titulo, pedalChip, piggyBack });
            return;
        }
        
        // Se não é favorito, verifica se pode adicionar
        if (!canAddMoreFavoritos()) {
            onShowPopup();
            return;
        }
        
        toggleFavorito({ id, titulo, pedalChip, piggyBack });
    };

    const handleCardPress = () => {
        router.push(`/(SignIn)/(Configuracoes)/editar-setup/${id}`);
    };
    
    return(
        <TouchableOpacity activeOpacity={0.7} onPress={handleCardPress} className='w-full bg-white dark:bg-tork-dark-gray rounded-2xl p-4 px-6 shadow-md'>
            {/* Header com título e estrela */}
            <View className='flex-row justify-between items-center mb-3'>
                <Text className='text-black dark:text-white text-xl text-base font-saira'>{titulo}</Text>
                <TouchableOpacity
                    onPress={handleStarPress}
                    activeOpacity={0.5}
                    className='p-3 -m-1'
                    hitSlop={{top:28, bottom: 28, left: 28, right: 28}}
                    style={{zIndex: 99, elevation: 5}}
                    >
                    <Star 
                        size={24} 
                        color={starColor} 
                        fill={starFill} 
                    />
                </TouchableOpacity>
            </View>
            
            {/* Subtítulos lado a lado */}
            <View className='flex-row gap-4 mb-3'>
                <Text className='text-tork-light-gray text-base font-saira'>
                    {'Pedal Chip: '}<Text className='font-semibold'>{pedalChip === 7 ? 'Eco' : pedalChip === 8 ? 'Valet' : pedalChip}</Text>
                </Text>
                <Text className='text-tork-light-gray text-base font-saira'>
                    {'Piggy Back: '}<Text className='font-semibold'>{piggyBack}</Text>
                </Text>
            </View>

            {/* Linha divisória */}
            <View className='w-full h-[1px] bg-gray-300 dark:bg-black' />
        </TouchableOpacity>
    )
}