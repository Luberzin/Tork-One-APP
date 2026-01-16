import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useRouter } from "expo-router";
import { View, Image, TouchableOpacity } from "react-native";
import { ChevronLeft } from "lucide-react-native";

interface TorkLogoProps {
    showChevron?: boolean;
}

export default function TorkLogo({ showChevron = true }: TorkLogoProps) {
    const { theme = "light" } = useAppTheme();
    const router = useRouter();
    
    return (
        <>
            {showChevron && (
                <View className="flex-row items-center justify-start mt-4 mb-1">
                    <TouchableOpacity onPress={() => router.back()}>
                        <ChevronLeft size={32} color={theme === 'dark' ? '#f8fafc' : '#dc2626'} />
                    </TouchableOpacity>
                </View>
            )}
            {/* Espaço para a Logo TORK ONE */}
            <View className="items-center justify-center mb-8 w-full">
                {theme === 'dark' ? (
                    <Image
                        source={require('../../../assets/images/logo-tela-escura.png')}
                        style={{ width: '100%', height: 90, resizeMode: 'contain' }}
                        
                    />
                ) : (
                    <Image
                        source={require('../../../assets/images/logo-tela-clara.png')}
                        style={{ width: '100%', height: 90, resizeMode: 'contain' }}
                    />
                )}
            </View>
        </>
    );
}