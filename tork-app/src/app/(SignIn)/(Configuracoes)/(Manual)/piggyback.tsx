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

export default function PiggybackInfo() {
    const { t } = useTranslation();
    const { colorScheme } = useColorScheme();
    const {currentLanguage} = useIdioma();      

    const corIconeBluetooth = "#FF0000"; 
    const corTexto = colorScheme === "dark" ? "text-white" : "text-tork-dark-gray";
    const corSubtitulo = "text-tork-red";

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-tork-bg-dark">
            <Header titulo={t("Piggyback")} botaoEsquerda="back" />
            
            <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
                {/* Seção: Como conectar */}
                <View className="mt-6">
                    <Text className={`font-saira-bold text-xl md:text-2xl mb-4 ${corSubtitulo}`}>
                        {t("Como conectar os dispositivos ?")}
                    </Text>
                    <Image 
                        source={currentLanguage === 'pt' ? require("@/assets/images/manual/home-pt.jpg") : currentLanguage === 'en' ? require("@/assets/images/manual/home-en.jpg") : require("@/assets/images/manual/home-es.jpg")}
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

                {/* Seção: Piggyback Info */}
                <View className="mt-8">
                    <Text className={`font-saira-bold text-xl md:text-2xl ${corSubtitulo}`}>
                        {t("Piggyback")}
                    </Text>
                    <Text className={`font-saira text-base md:text-lg mt-4 ${corTexto}`}>
                        {t("O Piggyback é um módulo de potência que aumenta o torque e a cavalaria do motor.")}
                    </Text>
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
