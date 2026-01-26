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

    const { width: screenWidth, height: screenHeight } = useWindowDimensions();
    const { theme = "light" } = useAppTheme();
    const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;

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
        <View className="bg-white dark:bg-tork-dark-gray rounded-[10px] px-6 py-6 items-center gap-y-5 justify-center w-full max-w-[450px] self-center">
          <View className="flex flex-col justify-center items-center w-full">
            <Text className="font-saira-semibold text-lg text-black dark:text-white text-center leading-6">
              {textoPrincipal}
            </Text>
          </View>
          <View className="w-full gap-y-4 flex-col">
            <View className="w-full h-12">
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
              <View className="w-full h-12">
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