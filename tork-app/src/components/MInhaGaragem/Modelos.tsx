import { View, Text, TouchableOpacity, Modal, Pressable, Image, Platform } from "react-native";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useTranslation } from "react-i18next";
import { MODELOS_FOTO_CARRO, ModeloFotoCarroId } from "@/src/constants/modelosFotoCarro";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface ModelosProps {
    visible: boolean;
    onClose: () => void;
    onSelectModelo: (modeloId: ModeloFotoCarroId) => void;
}

export default function Modelos({ visible, onClose, onSelectModelo }: ModelosProps) {
    const { theme } = useAppTheme();
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
     const androidBottomInset = Platform.OS === 'android' ? Math.max(insets.bottom, 16) : 0;
    

    const handleSelectModelo = (modeloId: ModeloFotoCarroId) => {
        onSelectModelo(modeloId);
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable 
                className='flex-1 bg-black/50'
                onPress={onClose}
            >
                <View className='flex-1 justify-end'>
                    <Pressable onPress={(e: any) => e.stopPropagation()}>
                        <View 
                            className='bg-white dark:bg-tork-dark-gray rounded-t-3xl pb-8'
                            style={{ paddingBottom: 32 + androidBottomInset }}
                        >
                            {/* Handle */}
                            <TouchableOpacity className='w-full items-center py-4' onPress={onClose}>
                                <View className='w-[100px] h-1 bg-gray-300 dark:bg-gray-600 rounded-full' />
                            </TouchableOpacity>

                            {/* Título */}
                            <View className='px-6 pb-6'>
                                <Text className='text-black dark:text-white font-saira-semibold text-lg'>
                                    {t('Modelos padrão:')}
                                </Text>
                            </View>

                            {/* Grid de Modelos */}
                            <View className='px-6 flex-row justify-start items-center gap-4'>
                                {MODELOS_FOTO_CARRO.map((modelo) => (
                                    <TouchableOpacity
                                        key={modelo.id}
                                        className='items-center flex-1'
                                        onPress={() => handleSelectModelo(modelo.id)}
                                    >

                                            <Image 
                                                source={modelo.imagemLocal}
                                                className='w-[70%]'
                                                resizeMode='contain'
                                            />
                                        
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </Pressable>
                </View>
            </Pressable>
        </Modal>
    );
}