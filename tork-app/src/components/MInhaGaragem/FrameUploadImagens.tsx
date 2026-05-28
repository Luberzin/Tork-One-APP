import { View, Text, TouchableOpacity, Modal, Pressable, Platform } from "react-native";
import { useColorScheme } from "nativewind";
import { useTranslation } from "react-i18next";
import { Upload, Images, Trash2 } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface FrameUploadImagensProps {
    visible: boolean;
    onClose: () => void;
    onFazerUpload: () => void;
    onEscolherModelos: () => void;
    onRemoverFoto: () => void;
    hasFoto: boolean;
}

export default function FrameUploadImagens({
    visible,
    onClose,
    onFazerUpload,
    onEscolherModelos,
    onRemoverFoto,
    hasFoto
}: FrameUploadImagensProps) {
    const { colorScheme } = useColorScheme();
    const theme = colorScheme ?? "light";
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const androidBottomInset = Platform.OS === 'android' ? Math.max(insets.bottom, 16) : 0;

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
                                <View className='w-[100px] h-1 bg-[#A1A1A1] rounded-full' />
                            </TouchableOpacity>

                            {/* Título */}
                            <View className='px-6 pb-4'>
                                <Text className='text-black dark:text-white font-semibold text-lg'>
                                    {t('Imagem da unidade')}
                                </Text>
                            </View>

                            {/* Opções */}
                            <View className='px-6'>
                                {/* Fazer upload de foto */}
                                <TouchableOpacity
                                    className='flex-row items-center py-4 border-b border-gray-200 dark:border-gray-700'
                                    onPress={onFazerUpload}
                                >
                                    <Upload size={24} color={theme === 'dark' ? '#ffffff' : '#000000'} />
                                    <Text className='text-black dark:text-white font-regular text-base ml-4'>
                                        {t('Fazer upload de foto')}
                                    </Text>
                                </TouchableOpacity>

                                {/* Escolher modelos */}
                                <TouchableOpacity
                                    className='flex-row items-center py-4 border-b border-gray-200 dark:border-gray-700'
                                    onPress={onEscolherModelos}
                                >
                                    <Images size={24} color={theme === 'dark' ? '#ffffff' : '#000000'} />
                                    <Text className='text-black dark:text-white font-regular text-base ml-4'>
                                        {t('Escolher modelos')}
                                    </Text>
                                </TouchableOpacity>

                                {/* Remover foto */}
                                <TouchableOpacity
                                    className='flex-row items-center py-4'
                                    onPress={onRemoverFoto}
                                    disabled={!hasFoto}
                                >
                                    <Trash2 size={24} color={hasFoto ? '#FF0000' : '#9CA3AF'} />
                                    <Text className={`font-regular text-base ml-4 ${hasFoto ? 'text-tork-red' : 'text-gray-400'}`}>
                                        {t('Remover foto')}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </Pressable>
                </View>
            </Pressable>
        </Modal>
    );
}