import { useAppTheme } from "@/src/hooks/useTemaTom";
import { View, TouchableOpacity, Image, ImageSourcePropType } from "react-native";
import { Camera, Plus } from "lucide-react-native";

interface InputFotoProps {
    imageUri: string | null;
    imageSource?: ImageSourcePropType;
    onPressCameraIcon: () => void;
    showCamera?: boolean;
}

export default function InputFoto({ imageUri, imageSource, onPressCameraIcon, showCamera = true }: InputFotoProps) {
    const { theme } = useAppTheme();
    
    return (
        <View className='w-full aspect-square rounded-full bg-[#FAFAFA] justify-center items-center border-2 border-tork-red '>
            {imageSource ? (
                /* Se imageSource estiver presente, exibe a imagem usando a fonte local dos modelos */
                <Image 
                    source={imageSource}
                    className='w-full h-full rounded-full'
                    resizeMode='contain'
                />
            ) : imageUri ? (
                /* Se imageUri estiver presente, exibe a imagem usando a URI */
                <Image 
                    source={{ uri: imageUri }} 
                    className='w-full h-full rounded-full'
                    resizeMode='cover'
                />
            ) : (
                <View className='w-full h-full justify-center items-center'>
                    <Plus size={60} color={"#CCCCCC"} />
                </View>
            )}
            
            {/* Ícone da câmera no canto inferior direito */}
            {showCamera && (
                <TouchableOpacity 
                    onPress={onPressCameraIcon}
                    className='absolute bottom-1 right-1 w-[25%] h-[25%] bg-white dark:bg-tork-bg-dark rounded-full justify-center items-center border border-tork-light-gray dark:border-black'
                >
                    <Camera size={24} color="#FF0000" />
                </TouchableOpacity>
            )}
        </View>
    )
}