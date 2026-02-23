import LoadingSpinner from "@/src/components/LoadingSpinner";
import TorkLogo from "@/src/components/TorkLogo";
import InputFoto from "@/src/components/MinhaGaragem/InputFoto";
import { useAuth } from "@/src/context/authContext";
import { useCarros } from "@/src/hooks/useCarros";
import { useIdioma } from "@/src/hooks/useIdioma";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView, View, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getModeloById } from "@/src/constants/modelosFotoCarro";
import { LogOut } from "lucide-react-native";

export default function Garagem() {
    const { theme } = useAppTheme();
    const { currentLanguage } = useIdioma();
    const { t } = useTranslation();
    const router = useRouter();
    const { signOut } = useAuth();

    //buscar carros do usuário logado
    const { carros, isLoading, isError } = useCarros();

    const handleCarroPress = (carroId: number) => {
        // Navegar para a tela do carro selecionado
        router.push(`/(SignIn)/(Garagem)/editar-carro/${carroId}`);
    };

    const handleLogout = async () => {
        await signOut();
        router.replace('/');
    };

    return(
        <SafeAreaView className='flex-1 bg-white dark:bg-tork-bg-dark'>
            {/* Botão de Logout no canto superior direito */}
            <View className='absolute top-16 right-6 z-10 '>
                <TouchableOpacity onPress={handleLogout}>
                    <LogOut size={28} color={'#FF0000'} />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 50, paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Logo */}
                <TorkLogo showChevron={false} />

                {/* Título */}
                <Text className='text-black dark:text-white text-2xl font-saira-semibold text-center mb-12'>
                    {t("Qual carro você vai dirigir hoje?")}
                </Text>

                {/* Loading ou erro */}
                {isLoading ? (
                    <View className='items-center justify-center py-20'>
                        <LoadingSpinner size="large" color="#FF0000" />
                    </View>
                ) : isError ? (
                    <View className='items-center justify-center py-20'>
                        <Text className='text-gray-500 dark:text-gray-400'>{t("Erro ao carregar carros")}</Text>
                    </View>
                ) : (
                    <>
                        {/* Grid de carros */}
                        <View className='flex-row flex-wrap justify-center gap-8 mb-8'>
                            {carros && carros.length > 0 ? (
                                carros.map((carro: any) => {
                                    const fotoUri = carro.fotoCustomizada?.url || null;
                                    const fotoModelo = carro.fotoModelo ? getModeloById(carro.fotoModelo.modelo_id) : null;
                                    const imageSource = fotoModelo?.imagemLocal;

                                    return (
                                        <TouchableOpacity 
                                            key={carro.id}
                                            onPress={() => handleCarroPress(carro.id)}
                                            className='items-center'
                                            style={{ width: 140 }}
                                        >
                                            <View style={{ width: 120, height: 120 }}>
                                                <InputFoto
                                                    imageUri={fotoUri}
                                                    imageSource={imageSource}
                                                    onPressCameraIcon={() => {}}
                                                    showCamera={false}
                                                />
                                            </View>
                                            <Text className='text-black dark:text-white text-lg font-saira-medium mt-3 text-center'>
                                                {carro.NM_carro}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })
                            ) : (
                                <View className='items-center justify-center py-10'>
                                    <Text className='text-gray-500 dark:text-gray-400 text-center'>
                                        {t("Nenhum carro encontrado")}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </>
                )}
            </ScrollView>

            {/* Botão adicionar novo veículo - fixo na parte inferior */}
            <View className='items-center py-6  dark:border-gray-700'>
                <TouchableOpacity 
                    onPress={() => router.push('/(SignIn)/(Garagem)/criar-carro')}
                >
                    <Text className='text-tork-red text-lg font-saira-medium'>
                        {t("Adicionar novo veículo")}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )
}