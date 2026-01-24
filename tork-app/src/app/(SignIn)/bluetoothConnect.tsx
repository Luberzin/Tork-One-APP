import BotaoPadrao from "@/src/components/BotaoPadrao";
import Header from "@/src/components/Header";
import { useAuth } from "@/src/context/authContext";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";



export default function BluetoothConnection() {
    const { user } = useAuth();
    const { theme = "light" } = useAppTheme();
    const [isLoading, setLoading] = useState(false);
    const router = useRouter()

    const handleConectar = () => {
        console.log('Botao de conectar clicado')
    }

    return(
        <SafeAreaView className="flex-1 bg-white" key={theme}>
            <Header
                titulo="Conectar Bluetooth"
                botaoEsquerda="back"
            />
            <View className="flex-1 flex-col justify-start align-center bg-tork-bg-light dark:bg-tork-bg-dark p-6 py-10">
                {/* Box de busca de bluetooth */}
                <View className="h-[80%] w-full flex-col rounded-lg justify-start align-start bg-white dark:bg-tork-md-gray">

                </View>
                {/* Botão de conectar */}
                <View className="flex-1 flex-col justify-center align-center w-full">
                    <View className="h-[50px] w-full">    
                        <BotaoPadrao
                            onPress={() => {}}
                            varianteBackgroundLight="black"
                            varianteBackgroundDark="dark-gray"
                            varianteTextColor="white"
                            varianteFonte="saira-medium"
                        >
                            Conectar
                        </BotaoPadrao>
                    </View>
                </View>

            </View>
        </SafeAreaView>
    )
}