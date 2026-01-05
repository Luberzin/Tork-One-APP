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
    botaoVariante = 'red', // Valor padrão é vermelho
    botaoDoisVariante = 'red'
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
        <View className="bg-white dark:bg-tork-bg-gray rounded-[10px] p-8 items-center justify-center w-[90%] max-w-[500px] self-center">
          <View className="flex flex-col justify-center items-center w-full">
            <Text className="font-saira-bold text-2xl text-black dark:text-white font-semibold text-center mt-[10px]">
              {textoPrincipal}
            </Text>
          </View>
          <View className="flex-1 w-full flex-col">
            <BotaoPadrao 
              onPress={onPress}
              variante={botaoVariante}
              className='mt-6 w-full'
              textClassName='font-saira-stencil'
            >
              {botaoTexto}
            </BotaoPadrao>

            {botaoDoisTexto ? (
              <BotaoPadrao 
              onPress={onPressDois}
              variante={botaoDoisVariante}
              className='mt-2 w-full'
              textClassName='font-saira-stencil'
            >
              {botaoDoisTexto}
            </BotaoPadrao>
            ) : (
              <View style={{ flex: 1 }} />
            )}
          </View>
          <View className="flex flex-col w-full px-[2vw] justify-between mt-[30px] gap-[15px]">
          </View>
        </View>
      </Modal>
    );
}