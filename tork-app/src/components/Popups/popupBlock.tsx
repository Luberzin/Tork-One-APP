import React from 'react';
import { View, Text, useWindowDimensions, Platform, StatusBar } from 'react-native';
import Modal from 'react-native-modal';
import BotaoPadrao from '../BotaoPadrao';
import { useColorScheme } from 'nativewind';
import { useAppTheme } from '@/src/hooks/useTemaTom';


interface PopUpBlockProps {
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

export default function PopUpBlock({ 
    isVisible, 
    toggleModal, 
    nomeUsuario,
    textoPrincipal,
    botaoTexto,
    botaoDoisTexto,
    onPress,
    onPressDois,
}: PopUpBlockProps) {
    const { theme = "light" } = useAppTheme();
    const { width: screenWidth, height: screenHeight } = useWindowDimensions();
    const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;
    return (
      <Modal
        isVisible={isVisible}
        onBackdropPress={toggleModal}
        animationIn="pulse"
        animationOut="pulse"
        backdropOpacity={0.5}
        deviceHeight={screenHeight + statusBarHeight}
        deviceWidth={screenWidth}
        coverScreen={true}
        key={theme}
      >
        <View className="bg-white dark:bg-tork-dark-gray rounded-[10px] px-6 py-6 items-center gap-y-5 justify-center w-full max-w-[450px] self-center">
          <View className="flex flex-col justify-center items-center w-full">
            <Text className="font-saira-semibold text-lg text-black dark:text-white text-center leading-6">
              {textoPrincipal}
            </Text>
          </View>
          <View className="w-full gap-x-4 flex-row justify-center items-center">
            <View className="flex-1 h-12">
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
              <View className="flex-1 h-12">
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