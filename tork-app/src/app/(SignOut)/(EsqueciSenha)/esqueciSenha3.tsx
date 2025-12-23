import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, Alert, Platform, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { ChevronLeft, Moon } from 'lucide-react-native';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import EmailEnviadoPopUp from '@/src/components/Cadastro/EmailEnviadoPopUp';
import CodigoEnviadoPopUp from '@/src/components/EsqueciSenha/CodigoEnviadoPopUp';
import SenhaAlteradaPopUp from '@/src/components/EsqueciSenha/SenhaAlteradaPopUp';


// Esquema de validação
const ValidationSchema = Yup.object().shape({
  senha: Yup.string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres') // Aumentei para 6 por segurança
    .required('Senha é obrigatória'),
  confirmarSenha: Yup.string()
    .oneOf([Yup.ref('senha')], 'As senhas não conferem entre si') // Valida se é igual a anterior
    .required('Confirmação é obrigatória'),
});

export default function EsqueciMinhaSenha3() {
  const { theme } = useAppTheme();
  const router = useRouter();
  const [PopUpVisible, setPopUpVisible] = useState(false)
  // Função chamada ao clicar em Continuar e se os dados estiverem válidos
  const handleContinuar = (values: { senha: string, confirmarSenha: string }) => {
    console.log('Dados do formulário:', values)
    try{
        //requisição

        setPopUpVisible(true)
        Alert.alert("Sucesso", "Formulário enviado com sucesso!");
    } catch(error){
        console.error(error)
    }
  };
  return (
    <>
        <StatusBar barStyle = {theme === 'dark' ? 'light-content' : 'dark-content'}/>
        <View 
        key={theme}
        className = 'flex-1 bg-white dark:bg-tork-bg-gray'>
            {/* --- HEADER --- */}
            <View className="flex-row items-center justify-between mb-12 mt-3">
            <TouchableOpacity onPress={() => router.back()}>
                {/* Ícone de voltar vermelho conforme a imagem */}
                <ChevronLeft size = {32} className = 'text-tork-red dark:text-white'/>
            </TouchableOpacity>
            </View>
            {/* Espaço para a Logo TORK ONE */}
            <View className="items-center justify-center h-[20%] mr-5 "> 
                {/* Substitua pela sua tag <Image /> real */}
                <Text className="text-4xl font-black text-black dark:text-white italic tracking-tighter">
                TORK<Text className="text-red-600">ONE</Text>
                </Text>
                <View className="h-1 w-24 bg-red-600 mt-1" />
            </View>

            {/* --- TÍTULO --- */}
            <Text className="text-red-600 text-3xl font-bold mb-2 ml-2">
            Esqueci minha senha
            </Text>

            {/* --- FORMULÁRIO (FORMIK) --- */}
            <Formik
            initialValues={{ senha:'', confirmarSenha:'' }}
            validationSchema={ValidationSchema}
            onSubmit={handleContinuar}
            >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                <View className = 'flex-1 relative m-2'>
                <InputBar
                    label="Senha nova"
                    placeholder="Digite sua senha nova"
                    value={values.senha}
                    onChangeText={handleChange('senha')}
                    onBlur={handleBlur('senha')} // Corrigido de 'nome' para 'senha'
                    error={errors.senha}
                    touched={touched.senha}
                    secureTextEntry // Esconde a senha
                    autoCapitalize="none"
                    />

                <InputBar
                    label="Confirme sua nova senha"
                    placeholder="Digite sua senha novamente"
                    value={values.confirmarSenha}
                    onChangeText={handleChange('confirmarSenha')}
                    onBlur={handleBlur('confirmarSenha')} // Corrigido de 'email' para 'confirmarSenha'
                    error={errors.confirmarSenha}
                    touched={touched.confirmarSenha}
                    secureTextEntry // Esconde a senha
                    autoCapitalize="none"
                    />

                <View className='absolute bottom-12 w-full self-center'>
                    <BotaoPadrao
                        onPress={() => handleSubmit()}
                        className="bg-black dark:bg-neutral-700 rounded-2xl py-4 items-center shadow-lg"
                        >
                        Continuar
                    </BotaoPadrao>
                </View>

                </View>
            )}
            </Formik>
        </View>
        {PopUpVisible && (
            <SenhaAlteradaPopUp
                onClose={() => setPopUpVisible(false)}
            />
        )}
    </>
  );
}