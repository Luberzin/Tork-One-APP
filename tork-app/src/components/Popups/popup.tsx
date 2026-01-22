import React from 'react';
import { View, Text } from 'react-native';
import Modal from 'react-native-modal';
import BotaoPadrao from '../BotaoPadrao';
import { useColorScheme } from 'nativewind';
import { useAppTheme } from '@/src/hooks/useTemaTom';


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
    isLoading?: boolean;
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
    isLoading,
}: PopUpProps) {
    const { theme } = useAppTheme();
    return (
      <Modal
        isVisible={isVisible}
        onBackdropPress={toggleModal}
        animationIn="pulse"
        animationOut="pulse"
        backdropOpacity={0.5}
        key={theme}
      >
        <View className="bg-white dark:bg-tork-dark-gray rounded-[10px] px-4 items-center gap-y-4 justify-center w-[80%] max-w-[450px] self-center min-h-[20%]">
          <View className="flex flex-col justify-center items-center w-full">
            <Text className="font-saira-semibold text-2xl text-black dark:text-white font-semibold text-center ">
              {textoPrincipal}
            </Text>
          </View>
          <View className={botaoDoisTexto ? "w-[75%] h-[30%] gap-y-4 flex-col mb-3" : "w-[75%] h-[20%] flex-col"}>
            <View className={botaoDoisTexto ? "h-[50%] w-full" : "h-[100%] w-full"}>
              <BotaoPadrao 
                onPress={onPress}
                varianteBackgroundLight='black'
                varianteFonte='saira-stencil'
                varianteTextColor='white'
                border='red'
                isLoading={isLoading}
              >
                {botaoTexto}
              </BotaoPadrao>
            </View>

            {botaoDoisTexto && (
              <View className="h-[50%] w-full">
                <BotaoPadrao 
                  onPress={onPressDois}
                  varianteBackgroundDark='red'
                  varianteBackgroundLight='red'
                  varianteFonte='saira-stencil'
                  varianteTextColor='white'
                  isLoading={isLoading}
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