import Header from "@/src/components/Header";
import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useColorScheme } from "nativewind";
import { Bluetooth, FileText } from "lucide-react-native";
import { Image } from "expo-image";
import { SelectButton } from "@/src/components/Configuracoes/SelectButton";
import { router } from "expo-router";
import { useIdioma } from "@/src/hooks/useIdioma";

export default function PedalChipInfo() {
    const { t } = useTranslation();
    const { colorScheme } = useColorScheme();
    const {currentLanguage} = useIdioma();  

    const corIconeBluetooth = "#FF0000"; 
    const corTexto = colorScheme === "dark" ? "text-white" : "text-tork-dark-gray";
    const corSubtitulo = "text-tork-red";
    

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-tork-bg-dark">
            <Header titulo={t("Pedal Chip")} botaoEsquerda="back" />
            
            <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
                {/* Seção: Como conectar */}
                <View className="mt-6">
                    <Text className={`font-saira-bold text-xl md:text-2xl mb-4 ${corSubtitulo}`}>
                        {t("Como conectar os dispositivos ?")}
                    </Text>
                    <Image 
                        source={currentLanguage === 'pt' ? require("@/assets/images/manual/home-pt  .jpg") : currentLanguage === 'en' ? require("@/assets/images/manual/home-en.jpg") : require("@/assets/images/manual/home-es.jpg")}
                        style={{ width: '100%', aspectRatio: 9/16 }}
                        className="rounded-xl mt-4"
                        contentFit="contain"
                    />
                    <View className="flex-row items-center flex-wrap mt-4">
                        <Text className={`font-saira text-base md:text-lg ${corTexto}`}>
                            {t("É necessário seguir o botão de bluetooth ")}
                        </Text>
                        <Bluetooth size={20} color={corIconeBluetooth} />
                        <Text className={`font-saira text-base md:text-lg ${corTexto}`}>
                            {t(" para conectar o Pedal Chip ou Piggyback.")}
                        </Text>
                    </View>
                </View>

                {/* Seção: Pedal Chip Info */}
                <View className="mt-8">
                    <Text className={`font-saira-bold text-xl md:text-2xl ${corSubtitulo}`}>
                        {t("Pedal Chip e seus modos")}
                    </Text>
                    <Text className={`font-saira text-base md:text-lg mt-4 ${corTexto}`}>
                        {t("O Pedal Chip é um dispositivo que remove o atraso (delay) do acelerador, proporcionando respostas mais rápidas.")}
                    </Text>
                    <Text className={`font-saira text-base md:text-lg mt-4 ${corTexto}`}>
                        {t("Seus mapas variam de 1 a 7, onde quanto maior o nível, mais agressiva é a response. Além disso, possui os modos Eco, Valet e Block.")}
                    </Text>

                    {/* Explicações detalhadas dos modos */}
                    <View className="mt-4 space-y-3">
                        <View className="bg-tork-bg-light dark:bg-tork-dark-gray/30 p-3 rounded-lg border-l-4 border-green-500">
                            <Text className={`font-saira-bold text-base md:text-lg ${corTexto}`}>{t("Modo Eco")}</Text>
                            <Text className={`font-saira text-sm md:text-base ${corTexto}`}>{t("Modo Eco: Suaviza a resposta do pedal para uma condução mais progressiva e econômica, ideal para o trânsito urbano.")}</Text>
                        </View>
                        
                        <View className="bg-tork-bg-light dark:bg-tork-dark-gray/30 p-3 rounded-lg border-l-4 border-blue-500">
                            <Text className={`font-saira-bold text-base md:text-lg ${corTexto}`}>{t("Modo Valet")}</Text>
                            <Text className={`font-saira text-sm md:text-base ${corTexto}`}>{t("Modo Valet: Limita a aceleração do veículo, impedindo altas velocidades. Útil ao deixar o carro com terceiros.")}</Text>
                        </View>

                        <View className="bg-tork-bg-light dark:bg-tork-dark-gray/30 p-3 rounded-lg border-l-4 border-red-600">
                            <Text className={`font-saira-bold text-base md:text-lg ${corTexto}`}>{t("Modo Block")}</Text>
                            <Text className={`font-saira text-sm md:text-base ${corTexto}`}>{t("Modo Block: Funciona como um dispositivo antifurto, bloqueando totalmente o sinal do acelerador.")}</Text>
                        </View>
                    </View>
                    
                    {/* AutoStop */}
                    <View className="mt-8 bg-tork-gray-tertiary dark:bg-tork-dark-gray p-4 rounded-xl">
                        <Text className={`font-saira-bold text-lg md:text-xl mb-2 ${corSubtitulo}`}>
                            {t("AutoStop")}
                        </Text>
                        <Image  
                            source={currentLanguage === 'pt' ? require("@/assets/images/manual/configuracoes-pt.jpg") : currentLanguage === 'en' ? require("@/assets/images/manual/configuracoes-en.jpg") : require("@/assets/images/manual/configuracoes-es.jpg")}
                            style={{ width: '100%', aspectRatio: 9/16 }}
                            className="rounded-lg mt-3"
                            contentFit="contain"
                        />
                        <Text className={`font-saira text-sm md:text-base mt-3 ${corTexto}`}>
                            {t("AutoStop: Desativa automaticamente o sistema Start-Stop do veículo, evitando o desligamento do motor em paradas.")}
                        </Text>
                        <Text className={`font-saira text-xs md:text-sm mt-1 ${corTexto} opacity-70`}>
                            {t("É necessário ativar o AutoStop nas configurações para utilizar esta função.")}
                        </Text>
                    </View>
                </View>

                {/* Recomendação Setup */}
                <View className="mt-10 mb-12 border-t border-tork-light-gray pt-8">
                    <View className="bg-tork-red/10 dark:bg-tork-red/20 p-4 rounded-2xl border border-tork-red/30">
                        <Text className={`font-saira-medium text-base text-center ${corTexto}`}>
                            {t("Caso queira uma configuração mais rápida com os Setups, veja o Manual no botão abaixo.")}
                        </Text>
                        <SelectButton icon={FileText} onPress={() => router.push('/(SignIn)/(Configuracoes)/(Manual)/manual')} className="mt-4 w-full py-2" varianteArrow="right" iconSize="large" >
                            {t('Manual')}
                        </SelectButton>
                    </View>
                </View>
                
                <View className="h-10" />
            </ScrollView>
        </SafeAreaView>
    );
}
