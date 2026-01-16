import React from "react";
import { View, Text, TouchableOpacity, ScrollView, useWindowDimensions } from "react-native";
import { useColorScheme } from "nativewind";
import { LucideIcon } from "lucide-react-native";

export interface ModoConfig {
    id: string;
    titulo: string;
    icon: LucideIcon;
    iconColor?: string; // Cor customizada para o ícone quando selecionado
}

type Props = {
    modos: ModoConfig[];
    modoSelecionado: string | null;
    onModoPress: (modoId: string) => void;
    mensagemVazia?: string;
};

export default function ModosBar({
    modos,
    modoSelecionado,
    onModoPress,
    mensagemVazia = "Nenhum modo disponível"
}: Props) {
    const { colorScheme } = useColorScheme();
    const { width } = useWindowDimensions();

    // Valores responsivos
    const isSmallScreen = width < 375;
    const iconSize = isSmallScreen ? 20 : 24;

    const defaultActiveColor = "#FF0000";
    const inactiveColor = colorScheme === "dark" ? "#FFFFFF" : "#000000";

    const getTextSize = () => {
        return isSmallScreen ? "text-[10px]" : "text-xs";
    };

    return (
        <View className="w-full bg-gray-100 dark:bg-tork-dark-gray rounded-xl p-2">
            <View className="flex-row justify-between items-center"
            >
                {modos.length === 0 ? (
                    <View className="px-6 py-3">
                        <Text className="text-gray-400 text-sm">
                            {mensagemVazia}
                        </Text>
                    </View>
                ) : (
                    modos.map((modo) => {
                        const IconComponent = modo.icon;
                        const isSelected = modoSelecionado === modo.id;
                        const activeColor = modo.iconColor || defaultActiveColor;
                        
                        return (
                            <TouchableOpacity
                                key={modo.id}
                                onPress={() => onModoPress(modo.id)}
                                activeOpacity={0.7}
                                className={`px-4 py-2 rounded-full items-center flex-1 ${
                                    isSelected
                                        ? 'bg-white dark:bg-tork-bg-dark shadow-sm'
                                        : ''
                                }`}
                            >
                                <IconComponent
                                    size={iconSize}
                                    color={isSelected ? activeColor : inactiveColor}
                                />
                                <Text
                                    className={`mt-1 ${getTextSize()} font-saira-semibold ${
                                        isSelected
                                            ? 'text-tork-red'
                                            : 'text-gray-600 dark:text-gray-300'
                                    }`}
                                >
                                    {modo.titulo}
                                </Text>
                            </TouchableOpacity>
                        );
                    })
                )}
            </View>
        </View>
    );
}