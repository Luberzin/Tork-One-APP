import React from "react";
import { Animated, Easing, View, Text, TouchableOpacity, useWindowDimensions } from "react-native";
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
    transitionDuration?: number;
};

type ModoButtonProps = {
    modo: ModoConfig;
    isSelected: boolean;
    onPress: () => void;
    disabled: boolean;
    iconSize: number;
    textSize: string;
    inactiveColor: string;
    activeColor: string;
    selectedBackgroundColor: string;
    transitionDuration: number;
    compact?: boolean;
};

function ModoButton({
    modo,
    isSelected,
    onPress,
    disabled,
    iconSize,
    textSize,
    inactiveColor,
    activeColor,
    selectedBackgroundColor,
    transitionDuration,
    compact = false,
}: ModoButtonProps) {
    const selectionProgress = React.useRef(new Animated.Value(isSelected ? 1 : 0)).current;
    const IconComponent = modo.icon;

    React.useEffect(() => {
        Animated.timing(selectionProgress, {
            toValue: isSelected ? 1 : 0,
            duration: transitionDuration,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
        }).start();
    }, [isSelected, selectionProgress, transitionDuration]);

    const backgroundColor = selectionProgress.interpolate({
        inputRange: [0, 1],
        outputRange: ['rgba(0, 0, 0, 0)', selectedBackgroundColor],
    });
    const scale = selectionProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.035],
    });

    return (
        <Animated.View
            style={{
                flex: compact ? undefined : 1,
                borderRadius: 8,
                backgroundColor,
                opacity: disabled ? 0.5 : 1,
                transform: [{ scale }],
            }}
        >
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.7}
                disabled={disabled}
                className={`${compact ? 'px-3' : 'px-4'} py-2 rounded-lg items-center`}
            >
                <IconComponent
                    size={iconSize}
                    color={isSelected ? activeColor : inactiveColor}
                />
                <Text
                    className={`mt-1 ${textSize} font-saira-semibold dark:text-tork-light-gray`}
                >
                    {modo.titulo}
                </Text>
            </TouchableOpacity>
        </Animated.View>
    );
}

export default function ModosBar({
    modos,
    modoSelecionado,
    onModoPress,
    mensagemVazia = "Nenhum modo disponível",
    disabled = false,
    transitionDuration = 220,
}: Props) {
    const { colorScheme } = useColorScheme();
    const { width } = useWindowDimensions();

    // Valores responsivos
    const isSmallScreen = width < 375;
    const iconSize = isSmallScreen ? 20 : 24;

    const defaultActiveColor = "#FF0000";
    const inactiveColor = colorScheme === "dark" ? "#FFFFFF" : "#000000";
    const selectedBackgroundColor = colorScheme === "dark"
        ? "rgba(75, 85, 99, 0.8)"
        : "rgba(209, 213, 219, 0.8)";

    const getTextSize = () => {
        return isSmallScreen ? "text-[10px]" : "text-xs";
    };

    // Separar AutoStop dos demais modos
    const autoStopModo = modos.find(m => m.id === "AutoStop");
    const outrosModos = modos.filter(m => m.id !== "AutoStop");

    // Componente para renderizar um modo
    const renderModo = (modo: ModoConfig) => {
        const isSelected = modoSelecionado === modo.id;
        const activeColor = modo.iconColor || defaultActiveColor;

        return (
            <ModoButton
                key={modo.id}
                modo={modo}
                isSelected={isSelected}
                onPress={() => onModoPress(modo.id)}
                disabled={disabled}
                iconSize={iconSize}
                textSize={getTextSize()}
                inactiveColor={inactiveColor}
                activeColor={activeColor}
                selectedBackgroundColor={selectedBackgroundColor}
                transitionDuration={transitionDuration}
            />
        );
    };

    return (
        <View className="w-full flex-row items-center">
            {/* AutoStop separado à esquerda */}
            {autoStopModo && (
                <View className="bg-gray-100 dark:bg-tork-dark-gray rounded-xl p-2 mr-2">
                    {(() => {
                        const isSelected = modoSelecionado === autoStopModo.id;
                        const activeColor = autoStopModo.iconColor || defaultActiveColor;

                        return (
                            <ModoButton
                                modo={autoStopModo}
                                isSelected={isSelected}
                                onPress={() => onModoPress(autoStopModo.id)}
                                disabled={disabled}
                                iconSize={iconSize}
                                textSize={getTextSize()}
                                inactiveColor={inactiveColor}
                                activeColor={activeColor}
                                selectedBackgroundColor={selectedBackgroundColor}
                                transitionDuration={transitionDuration}
                                compact
                            />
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
