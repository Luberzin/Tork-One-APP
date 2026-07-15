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
    disabled?: boolean;
};

export default function ModosBar({
    modos,
    modoSelecionado,
    onModoPress,
    mensagemVazia = "Nenhum modo disponível",
    disabled = false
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

    // Separar AutoStop dos demais modos
    const autoStopModo = modos.find(m => m.id === "AutoStop");
    const outrosModos = modos.filter(m => m.id !== "AutoStop");

    // Componente para renderizar um modo
    const renderModo = (modo: ModoConfig) => {
        const IconComponent = modo.icon;
        const isSelected = modoSelecionado === modo.id;
        const activeColor = modo.iconColor || defaultActiveColor;
        
        return (
            <TouchableOpacity
                key={modo.id}
                onPress={() => onModoPress(modo.id)}
                activeOpacity={0.7}
                disabled={disabled}
                className={`px-4 py-2 rounded-full items-center flex-1 ${disabled ? 'opacity-50' : ''}`}
            >
                <IconComponent
                    size={iconSize}
                    color={isSelected ? activeColor : inactiveColor}
                />
                <Text
                    className={`mt-1 ${getTextSize()} font-saira-semibold dark:text-tork-light-gray`}
                >
                    {modo.titulo}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <View className="w-full flex-row items-center">
            {/* AutoStop separado à esquerda */}
            {autoStopModo && (
                <View className="bg-gray-100 dark:bg-tork-dark-gray rounded-xl p-2 mr-2">
                    {(() => {
                        const IconComponent = autoStopModo.icon;
                        const isSelected = modoSelecionado === autoStopModo.id;
                        const activeColor = autoStopModo.iconColor || defaultActiveColor;
                        
                        return (
                            <TouchableOpacity
                                onPress={() => onModoPress(autoStopModo.id)}
                                activeOpacity={0.7}
                                disabled={disabled}
                                className={`px-3 py-2 rounded-full items-center ${isSelected ? 'text-red-500' : ''} ${disabled ? 'opacity-50' : ''}`}
                            >
                                <IconComponent
                                    size={iconSize}
                                    color={isSelected ? activeColor : inactiveColor}
                                />
                                <Text
                                    className={`mt-1 ${getTextSize()} font-saira-semibold dark:text-tork-light-gray`}
                                >
                                    {autoStopModo.titulo}
                                </Text>
                            </TouchableOpacity>
                        );
                    })()}
                </View>
            )}

            {/* Outros modos */}
            <View className="flex-1 bg-gray-100 dark:bg-tork-dark-gray rounded-xl p-2">
                <View className="flex-row justify-between items-center">
                    {outrosModos.length === 0 ? (
                        <View className="px-6 py-3 flex-1">
                            <Text className="text-gray-400 text-sm">
                                {mensagemVazia}
                            </Text>
                        </View>
                    ) : (
                        outrosModos.map((modo) => renderModo(modo))
                    )}
                </View>
            </View>
        </View>
    );
}