import React from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, Alert, Platform, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { ChevronLeft, Moon } from 'lucide-react-native';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { SelectButton } from '@/src/components/Configuracoes/SelectButton';
import { useAppTheme } from '@/src/hooks/useTemaTom';


// Esquema de validação
const ValidationSchema = Yup.object().shape({
  nome: Yup.string()
    .min(3, 'O nome deve ter pelo menos 3 letras')
    .required('Nome completo é obrigatório'),
  email: Yup.string()
    .email('Digite um email válido')
    .required('Email é obrigatório'),
});

export default function Cadastro() {
  const router = useRouter();
  // Função chamada ao clicar em Continuar e se os dados estiverem válidos
  const handleSignUp = (values: { nome: string; email: string }) => {
    console.log('Dados do formulário:', values);
    // chamada para sua API ou Backend
    Alert.alert("Sucesso", "Formulário enviado com sucesso!");
  };
  const { theme } = useAppTheme();
  return (
    <>
        <StatusBar barStyle = 'light-content'/>
        <View className = 'flex-1 bg-white dark:bg-tork-bg-gray'>
            {/* --- HEADER --- */}
            <View className="flex-row items-center justify-between mb-8 mt-4">
            <TouchableOpacity onPress={() => router.back()}>
                {/* Ícone de voltar vermelho conforme a imagem */}
                <ChevronLeft size = {32} className = 'text-tork-red dark:text-white'/>
            </TouchableOpacity>
            
            {/* Espaço para a Logo TORK ONE */}
            <View className="items-center justify-center flex-1 mr-7"> 
                {/* Substitua pela sua tag <Image /> real */}
                <Text className="text-3xl font-black text-black dark:text-white italic tracking-tighter">
                TORK<Text className="text-red-600">ONE</Text>
                </Text>
                <View className="h-1 w-24 bg-red-600 mt-1" />
            </View>
            </View>

            {/* --- TÍTULO --- */}
            <Text className="text-red-600 text-3xl font-bold mb-8">
            Cadastro
            </Text>

            {/* --- FORMULÁRIO (FORMIK) --- */}
            <Formik
            initialValues={{ nome: '', email: '' }}
            validationSchema={ValidationSchema}
            onSubmit={handleSignUp}
            >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                <View>
                
                {/* Campo Nome */}
                <InputBar
                    label="Nome completo"
                    placeholder="Digite seu nome completo"
                    value={values.nome}
                    onChangeText={handleChange('nome')}
                    onBlur={handleBlur('nome')}
                    error={errors.nome}
                    touched={touched.nome}
                    // keyboardType="default"
                    autoCapitalize="words"
                    />

                {/* Campo Email */}
                <InputBar
                    label="Email"
                    placeholder="Digite seu email"
                    value={values.email}
                    onChangeText={handleChange('email')}
                    onBlur={handleBlur('email')}
                    error={errors.email}
                    touched={touched.email}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    />

                {/* Botão Continuar */}
                <BotaoPadrao
                    onPress={() => handleSubmit()}
                    className="bg-black dark:bg-neutral-700 rounded-2xl py-4 mt-8 items-center shadow-lg"
                    >
                    Continuar
                </BotaoPadrao>

                </View>
            )}
            </Formik>
        </View>
    </>
  );
}