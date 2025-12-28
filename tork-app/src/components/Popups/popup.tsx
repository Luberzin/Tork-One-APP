import React from 'react';
import { View, Text } from 'react-native';
import Modal from 'react-native-modal';
import BotaoPadrao from '../BotaoPadrao';


interface PopUpProps {
    isVisible: boolean;
    toggleModal: () => void;
    nomeUsuario?: string;
    textoPrincipal?: string;
    botaoTexto: string;
    onPress?: () => void;
    botaoVariante?: 'red' | 'black'; // Adicionar variante do botão
}

export default function PopUp({ 
    isVisible, 
    toggleModal, 
    nomeUsuario,
    textoPrincipal,
    botaoTexto,
    onPress,
    botaoVariante = 'red' // Valor padrão é vermelho
}: PopUpProps) {

    return (
      <Modal
        isVisible={isVisible}
        onBackdropPress={toggleModal}
        animationIn="pulse"
        animationOut="pulse"
        backdropOpacity={0.5}
      >
        <View className="bg-white rounded-[10px] p-8 items-center justify-center w-[80%] max-w-[450px] self-center">
          <View className="flex flex-col justify-center items-center w-full">
            <Text className="font-saira-bold text-2xl text-black font-semibold text-center mt-[10px]">
              {textoPrincipal}
            </Text>
          </View>
          
          <BotaoPadrao 
            variante={botaoVariante}
            className='mt-6 w-full'
            textClassName='font-saira-semiboldtext-white font-saira-stencil'
            
          >
            {botaoTexto}
          </BotaoPadrao>
          
          <View className="flex flex-col w-full px-[2vw] justify-between mt-[30px] gap-[15px]">
          </View>
        </View>
      </Modal>
    );
}