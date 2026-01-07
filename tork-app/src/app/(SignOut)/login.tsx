  import React from 'react';
  import { View, Text, TouchableOpacity, StatusBar, Alert, Image } from 'react-native';
  import { SafeAreaView } from 'react-native-safe-area-context';
  import { useRouter } from 'expo-router';
  import { Formik } from 'formik';
  import * as Yup from 'yup';
  import InputBar from '@/src/components/InputBar';
  import BotaoPadrao from '@/src/components/BotaoPadrao';
  import { useAppTheme } from '@/src/hooks/useTemaTom';
  import api from '@/services/axios';
  import facebook from '@/assets/images/facebook.png';
  import insta from '@/assets/images/instagram.png';
  import tiktok from '@/assets/images/tiktok.png';
  import { useAuth } from '@/src/context/authContext';
  import { useTranslation } from 'react-i18next';
  import { useIdioma } from '@/src/hooks/useIdioma';
  import * as WebBrowser from 'expo-web-browser';

  // Esquema de validação para Login
  const LoginSchema = Yup.object().shape({
    email: Yup.string()
      .email('Digite um email válido')
      .required('Email é obrigatório'),
    senha: Yup.string()
      .required('Senha é obrigatória'),
  });

  export default function Login() {
    const router = useRouter();
    const {t, i18n} = useTranslation();
    const { currentLanguage } = useIdioma();
    const { theme } = useAppTheme();
    const { signIn } = useAuth();
    // Referências para os campos de entrada no Formik
    const emailRef = React.useRef<any>(null);
    const senhaRef = React.useRef<any>(null);
    
    const facebookUrl = "https://www.facebook.com/Torkoneoficial";
    const instagramUrl = "https://www.instagram.com/tork_one_oficial/";
    const tiktokUrl = "https://www.tiktok.com/@tork_one";

    const handleSocialMedia = async (url?: string) => {
        if (url) {
            try {
                await WebBrowser.openBrowserAsync(url);
            } catch (error) {
                console.error('Erro ao abrir link:', error);
            }
        }
    };

    const handleLogin = async (values: { email: string; senha: string }) => {
      try {
        //back retorna { accesToken, payload }
        const response = await api.post('/auth/login', {
          email: values.email,
          password: values.senha, // ⚠️ Mapeando 'senha' (form) para 'password' (backend)
        });

        await signIn(response.data)
        
        // Substitua '/(tabs)/home' pela rota principal do seu app
        console.log('Logado!')
        router.replace('/'); 

      } catch (error: any) {
        console.log(error);
        
        if (error.response) {
          // O servidor respondeu, mas com erro (ex: 401 Unauthorized)
          const status = error.response.status;
          const mensagem = error.response.data.message;

          if (status === 401) {
            Alert.alert('Login Falhou', 'Email ou senha incorretos.');
          } else {
            Alert.alert('Erro', mensagem || 'Ocorreu um erro no servidor.');
          }
        } else if (error.request) {
          // A requisição foi feita mas não houve resposta (Erro de conexão/IP errado)
          Alert.alert('Erro de Conexão', 'Não foi possível conectar ao servidor. Verifique o IP no axios.tsx.');
        } else {
          Alert.alert('Erro', 'Ocorreu um erro inesperado.');
        }
      }
    };

    return (
      <>
          <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}/>
          <SafeAreaView
          key={theme}
          className='flex-1 bg-white dark:bg-black px-6 pt-12'>
              <View className='h-[10%]'/>
              {/* Logo */}
              <View className="items-center justify-center mb-8 w-full">
                {theme === 'dark' ? (
                    <Image
                        source={require('../../../assets/images/logo-tela-escura.png')}
                        style={{ width: '100%', height: 90, resizeMode: 'contain' }}
                        
                    />
                ) : (
                    <Image
                        source={require('../../../assets/images/logo-tela-clara.png')}
                        style={{ width: '100%', height: 90, resizeMode: 'contain' }}
                    />
                )}
              </View>

              {/* --- TÍTULO --- */}
              <Text className="text-tork-red text-3xl font-saira-bold mb-6 ml-6">
                {t('Login')}
              </Text>

              {/* --- FORMULÁRIO --- */}
              <Formik
                  initialValues={{ email: '', senha: '' }}
                  validationSchema={LoginSchema}
                  onSubmit={handleLogin}
              >
              {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                  <View className='flex-1 mx-6'>
                  
                    {/* Campo Email */}
                    <InputBar
                        label={t('Email')}
                        placeholder={t("Digite seu email")}
                        value={values.email}
                        onChangeText={handleChange('email')}
                        onBlur={handleBlur('email')}
                        error={errors.email}
                        touched={touched.email}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        //função de referência para o proximo componente
                        ref={emailRef}
                        returnKeyType='next'
                        onSubmitEditing={() => senhaRef.current?.focus()}
                        submitBehavior='blurAndSubmit'
                    />

                    {/* Campo Senha */}
                    
                      <InputBar
                          label={t("Senha")}
                          placeholder={t("Digite sua senha")}
                          value={values.senha}
                          onChangeText={handleChange('senha')}
                          onBlur={handleBlur('senha')}
                          error={errors.senha}
                          touched={touched.senha}
                          secureTextEntry 
                          autoCapitalize="none"
                          //função de referência para o proximo componente
                          ref={senhaRef}
                          returnKeyType='done'
                          onSubmitEditing={() => handleSubmit()}
                          submitBehavior='submit'

                      />
                      {/* Link Esqueci a senha */}
                      <TouchableOpacity className="self-end" onPress={() => router.push('/(SignOut)/(EsqueciSenha)/esqueciSenha1')}>
                          <Text className="text-tork-red font-medium">{t('Esqueci a Senha')}</Text>
                      </TouchableOpacity>
                    

                    {/* --- BOTÕES DE AÇÃO E FOOTER--- */}
                    <View className="flex-1 justify-end pb-6 gap-y-4">
                        
                        {/* Botão ENTRAR */}
                        <View className='h-[14%]'>
                          <BotaoPadrao
                              onPress={() => handleSubmit()}
                              varianteBackgroundDark='black'
                              varianteBackgroundLight='white'
                              varianteFonte='saira-stencil'
                              varianteTextColor='red'
                              border='red'
                              >
                            {t('ENTRAR')}
                          </BotaoPadrao>
                        </View>

                        {/* Botão CRIAR CONTA */}
                        <View className='h-[14%]'>
                          <BotaoPadrao
                              onPress={() => router.push('/(SignOut)/cadastro1')}
                              varianteBackgroundDark='dark-gray'
                              varianteBackgroundLight='black'
                              varianteFonte='roboto'
                              varianteTextColor='white'
                              >
                              {t('Criar conta')}
                          </BotaoPadrao>
                        </View>

                        {/* Footer Redes Sociais */}
                        <View className="mt-4">
                            <View className="flex-row items-center justify-center mb-6">
                                <View className="h-[1px] flex-1 bg-red-600/50" />
                                <Text className="mx-4 text-tork-red text-xs">{t('Nossas Redes Sociais')}</Text>
                                <View className="h-[1px] flex-1 bg-red-600/50" />
                            </View>

                            {/* Ícones das Redes */}
                            <View className="flex-row justify-around">
                                <TouchableOpacity 
                                  className="flex justify-center items-center rounded-full"
                                  onPress={() => handleSocialMedia(facebookUrl)}
                                >
                                  <Image
                                      source={facebook}
                                      style={{resizeMode:"contain",width:40, height:40}}
                                  /> 
                                </TouchableOpacity>
                                
                                <TouchableOpacity 
                                  className="flex justify-center items-center rounded-full"
                                  onPress={() => handleSocialMedia(instagramUrl)}
                                >
                                  <Image
                                      source={insta}
                                      style={{resizeMode:"contain", width:40, height:40}}
                                  /> 
                                </TouchableOpacity>

                                <TouchableOpacity 
                                  className="flex justify-center items-center rounded-full"
                                  onPress={() => handleSocialMedia(tiktokUrl)}
                                >
                                  <Image
                                      source={tiktok}
                                      style={{resizeMode:"contain", width:40, height:40}}
                                  /> 
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                  </View>
              )}
              </Formik>

          </SafeAreaView>
      </>
    );
  }