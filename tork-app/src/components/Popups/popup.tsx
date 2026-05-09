import React from 'react';
import { View, Text, Platform, StatusBar, useWindowDimensions } from 'react-native';
import Modal from 'react-native-modal';
import BotaoPadrao from '../BotaoPadrao';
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
    botaoVariante?: 'red' | 'black';
    botaoDoisVariante?: 'red' | 'black';
    isLoading?: boolean;
}

export default function PopUp({ 
    isVisible, 
    toggleModal, 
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
        {/* Container Principal: Removido o h-[25%], adicionado padding uniforme (p-6) */}
        <View className="flex flex-col bg-white dark:bg-tork-dark-gray rounded-xl p-6 items-center justify-center w-[85%] max-w-[400px] self-center">
          
          {/* Container do Texto: Margem inferior (mb-6) para distanciar dos botões */}
          <View className="flex flex-col justify-center items-center w-full mb-6">
            <Text className="font-saira-semibold text-2xl text-black dark:text-white text-center">
              {textoSeguro}
            </Text>
          </View>
          
          {/* Container dos Botões: Uso de gap-y-3 para espaçamento natural entre eles */}
          <View className="w-full flex-col items-center justify-center gap-y-3">
            
            {/* Envelopes dos botões com altura fixa em pixels (h-12) em vez de % */}
            <View className="w-full h-12">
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
              <View className="w-full h-12">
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