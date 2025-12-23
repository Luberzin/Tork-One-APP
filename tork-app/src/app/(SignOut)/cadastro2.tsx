import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StatusBar } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router'; // <--- IMPORTANTE: Importar useLocalSearchParams
import { Formik } from 'formik';
import * as Yup from 'yup';
import { ChevronLeft } from 'lucide-react-native';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import SenhaSucessoPopUp from '@/src/components/Cadastro/SenhaSucessoPopUp';

// Esquema de validação melhorado
const ValidationSchema = Yup.object().shape({
  senha: Yup.string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres') // Aumentei para 6 por segurança
    .required('Senha é obrigatória'),
  confirmarSenha: Yup.string()
    .oneOf([Yup.ref('senha')], 'As senhas não conferem entre si') // Valida se é igual a anterior
    .required('Confirmação é obrigatória'),
});

export default function Cadastro2() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { nome, email } = params; 
  const [PopUp, setPopUp] = useState(false);
  const { theme } = useAppTheme();

  // Função chamada ao clicar em Cadastrar
  const handleSignUp = (values: { senha: string; confirmarSenha: string }) => {
    
    const usuarioCompleto = {
        nome: nome,        // Veio do params
        email: email,      // Veio do params
        senha: values.senha // Veio do formulário atual
    };

    console.log('Dados completos para POST:', usuarioCompleto);
    setPopUp(true);
  };

  return (
    <>
        <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}/>
        <View 
        key={theme}
        className='flex-1 bg-white dark:bg-tork-bg-gray'>
            {/* --- HEADER --- */}
            <View className="flex-row items-center justify-between mb-8 mt-4">
                <TouchableOpacity onPress={() => router.back()}>
                    <ChevronLeft size={32} className='text-tork-red dark:text-white'/>
                </TouchableOpacity>
            </View>
            
            <View className="items-center justify-center h-[20%] mr-7"> 
                <Text className="text-4xl font-black text-black dark:text-white italic tracking-tighter">
                TORK<Text className="text-red-600">ONE</Text>
                </Text>
                <View className="h-1 w-24 bg-red-600 mt-1" />
            </View>

            <Text className="text-red-600 text-3xl font-bold mb-2 ml-2">
            Cadastro
            </Text>
            
            {/* Opcional: Mostrar que o email veio corretamente (apenas para debug) */}
            {/* <Text className="ml-2 text-gray-500">Finalizando conta para: {email}</Text> */}

            {/* --- FORMULÁRIO (FORMIK) --- */}
            <Formik
            initialValues={{ senha: '', confirmarSenha: '' }}
            validationSchema={ValidationSchema}
            onSubmit={handleSignUp}
            >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                <View className='flex-1 relative m-2'>
                
                <InputBar
                    label="Senha"
                    placeholder="Crie sua senha"
                    value={values.senha}
                    onChangeText={handleChange('senha')}
                    onBlur={handleBlur('senha')} // Corrigido de 'nome' para 'senha'
                    error={errors.senha}
                    touched={touched.senha}
                    secureTextEntry // Esconde a senha
                    autoCapitalize="none"
                    />

                <InputBar
                    label="Confirme sua Senha"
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
        {PopUp && <SenhaSucessoPopUp onClose={() => setPopUp(false)}/>}
    </>
  );
}