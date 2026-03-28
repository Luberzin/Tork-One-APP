import React from 'react';
import { View, Text, Platform, StatusBar, useWindowDimensions } from 'react-native';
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

    const { width: screenWidth, height: screenHeight } = useWindowDimensions();
    const { theme = "light" } = useAppTheme();
    const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;
    const textoSeguro = typeof textoPrincipal === 'string' ? textoPrincipal : String(textoPrincipal ?? '');
    const isTextoLongo = textoSeguro.trim().length >= 42;
    const popupPaddingY = isTextoLongo ? 'py-12' : 'py-8';

    return (
      <Modal
        isVisible={isVisible}
        onBackdropPress={toggleModal}
        animationIn="pulse"
        animationOut="pulse"
        backdropOpacity={0.5}
        key={theme}
        deviceHeight={screenHeight + statusBarHeight}
        deviceWidth={screenWidth}
        coverScreen={true}
      >
        <View className={`bg-white dark:bg-tork-dark-gray rounded-[10px] px-6 ${popupPaddingY} items-center justify-center w-[80%] max-w-[450px] self-center h-[20%]`}>
          <View className="flex flex-col justify-center items-center w-full">
            <Text className="font-saira-semibold text-2xl  text-black dark:text-white text-center ">
              {textoSeguro}
            </Text>
          </View>
          <View className="w-full gap-y-4 flex-col items-center justify-center flex">
            <View className={`w-[80%] ${botaoDoisTexto ? 'h-[40%]' : 'h-[60%]'}`}>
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
              <View className="w-[80%] h-[40%]">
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