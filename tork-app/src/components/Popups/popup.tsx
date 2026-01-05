import React from 'react';
import { View, Text } from 'react-native';
import Modal from 'react-native-modal';
import BotaoPadrao from '../BotaoPadrao';
import { useColorScheme } from 'nativewind';


interface PopUpProps {
    isVisible: boolean;
    toggleModal: () => void;
    nomeUsuario?: string;
    textoPrincipal?: string;
    botaoTexto: string;
    botaoDoisTexto?: string;
    onPress?: () => void;
    onPressDois?: () => void;
    botaoVariante?: 'red' | 'black'; // Adicionar variante do botão
    botaoDoisVariante?: 'red' | 'black'; // Adicionar variante do botão
}

export default function PopUp({ 
    isVisible, 
    toggleModal, 
    nomeUsuario,
    textoPrincipal,
    botaoTexto,
    botaoDoisTexto,
    onPress,
    onPressDois,
}: PopUpProps) {
    const { colorScheme } = useColorScheme();

    return (
      <Modal
        isVisible={isVisible}
        onBackdropPress={toggleModal}
        animationIn="pulse"
        animationOut="pulse"
        backdropOpacity={0.5}
      >
        <View className="bg-white dark:bg-tork-dark-gray rounded-[10px] py-6 px-4 items-center gap-y-4 justify-center w-[80%] max-w-[450px] self-center">
          <View className="flex flex-col justify-center items-center w-full">
            <Text className="font-saira-semibold text-2xl text-black dark:text-white font-semibold text-center ">
              {textoPrincipal}
            </Text>
          </View>
          <View className="w-[75%] gap-y-4 flex-col">
            <View className="h-10 w-full">
              <BotaoPadrao 
                onPress={onPress}
                varianteBackgroundLight='black'
                varianteFonte='saira-stencil'
                varianteTextColor='white'
                border='red'
              >
                {botaoTexto}
              </BotaoPadrao>
            </View>

            {botaoDoisTexto && (
              <View className="h-10 w-full">
                <BotaoPadrao 
                  onPress={onPressDois}
                  varianteBackgroundDark='red'
                  varianteBackgroundLight='red'
                  varianteFonte='saira-stencil'
                  varianteTextColor='white'
                >
                  {botaoDoisTexto}
                </BotaoPadrao>
              </View>
            )}
          </View>
        </View>
      </Modal>
    );
}