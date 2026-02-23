import { useRouter } from "expo-router";
import { View, Text, TouchableOpacity, Image } from 'react-native';

interface CardCarroProps {
    id: string;
    nome: string;
    fotoCustomizada: string;
    fotoModelo: string;
}

export default function CardCarro({ id, nome, fotoCustomizada, fotoModelo }: CardCarroProps) {
    const router = useRouter();
    
    const handleCardPress = () => {
        router.push(`/(SignIn)/(Garagem)/editar-carro/${id}`);
    };

    // Usar fotoCustomizada se disponível, senão usar fotoModelo
    const fotoExibir = fotoCustomizada || fotoModelo;
    
    return(
        <TouchableOpacity 
            onPress={handleCardPress} 
            className='w-full bg-white dark:bg-tork-dark-gray rounded-2xl p-4 shadow-md'
        >
            <View className='flex-row items-center gap-4 mb-2'>
                {/* Imagem do carro com borda vermelha */}
                <View className='w-16 h-16 rounded-full border-2 border-red-600 overflow-hidden bg-gray-200 dark:bg-gray-700'>
                    {fotoExibir ? (
                        <Image
                            source={{ uri: fotoExibir }}
                            className='w-full h-full'
                            resizeMode="cover"
                        />
                    ) : null}
                </View>
                
                {/* Nome do carro */}
                <View className='flex-1 justify-center top-3'>
                    <Text className='text-lg font-semibold text-tork-bg-dark dark:text-white mb-4'>
                        {nome}
                    </Text>
                    <View className='h-[1px] bg-tork-light-gray dark:bg-black' />
                </View>
            </View>
            
            {/* Linha separadora */}
        </TouchableOpacity>
    )
}