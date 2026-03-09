import { TouchableOpacity, View, Text, Platform } from "react-native";
import Entypo from '@expo/vector-icons/Entypo';
import { Ionicons } from '@expo/vector-icons';
import { router } from "expo-router";
import { useAuth } from "../context/authContext";
import { Info } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { useAppTheme } from "../hooks/useTemaTom";

type botaoEsquerdaType = "back" | "menu" | "logout" | "none";

interface HeaderProps {
    titulo?: string;
    botaoEsquerda?: botaoEsquerdaType;
    onMenuPress?: () => void;
    showInfoButton?: boolean;
    onInfoPress?: () => void;
}

export default function Header({ 
    titulo, 
    botaoEsquerda = "back",
    onMenuPress,
    showInfoButton = false,
    onInfoPress
}: HeaderProps) {
    const { signOut } = useAuth();
    const { colorScheme } = useColorScheme();
    const { theme = "light" } = useAppTheme();
    const iconColor = colorScheme === "dark" ? "#FFFFFF" : "#FF0000";

    const handlebotaoEsquerdaPress = async () => {
        switch (botaoEsquerda) {
            case "back":
                router.back();
                break;
            case "menu":
                onMenuPress?.();
                break;
            case "logout":
                try {
                    await signOut();
                    router.replace("/");
                } catch (error) {
                    console.error("Erro ao fazer logout:", error);
                }
                break;
            case "none":
                break;
        }
    };

    const renderbotaoEsquerda = () => {
        if (botaoEsquerda === "none") {
            return <View style={{ width: 28 }} />;
        }

        let icon;
        switch (botaoEsquerda) {
            case "back":
                icon = <Entypo name="chevron-left" size={28} color={iconColor} />;
                break;
            case "menu":
                icon = <Ionicons name="menu" size={28} color={iconColor} />;
                break;
            case "logout":
                icon = <Ionicons name="log-out-outline" size={28} color={iconColor} />;
                break;
        }

        return (
            // Margem mt-2 removida daqui
            <TouchableOpacity onPress={handlebotaoEsquerdaPress}>
                {icon}
            </TouchableOpacity>
        );
    };

    return (
        // Alterado de items-start para items-center e ajustado o padding para py-4
        <View className="w-full bg-white dark:bg-tork-bg-dark flex-row items-center justify-between px-5 py-4" key={theme}>
            {renderbotaoEsquerda()}
            
            {titulo ? (
                <Text 
                    className="font-saira-stencil text-3xl text-tork-red dark:text-white text-center"
                    style={{
                        lineHeight: Platform.OS === 'ios' ? 36 : undefined,
                        includeFontPadding: false,
                        textAlignVertical: 'center'
                    }}
                >
                    {titulo}
                </Text>
            ) : (
                <View style={{ flex: 1 }} />
            )}
            
            {/* Botão de informação no canto direito */}
            {showInfoButton ? (
                // Margem mt-[1.1px] removida daqui
                <TouchableOpacity onPress={onInfoPress}>
                    <Info size={26} color={iconColor} />
                </TouchableOpacity>
            ) : (
                <View style={{ width: 28 }} />
            )}
        </View>
    );
}