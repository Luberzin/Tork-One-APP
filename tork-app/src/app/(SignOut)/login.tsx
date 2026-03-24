import React, { useState, useEffect } from 'react'; 
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StatusBar, 
  Alert, 
  Image, 
  Platform, 
  Keyboard 
} from 'react-native';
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
import TorkLogo from '@/src/components/TorkLogo';
import { ScrollView } from 'react-native-gesture-handler';
import { usePreventBackNavigation } from '@/src/hooks/usePreventBackNavigation';

const LoginSchema = Yup.object().shape({
  email: Yup.string().email('Digite um email válido').required('Email é obrigatório'),
  senha: Yup.string().required('Senha é obrigatória'),
});

export default function Login() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useAppTheme();
  const { signIn } = useAuth();
  const emailRef = React.useRef<any>(null);
  const senhaRef = React.useRef<any>(null);

  // Impede navegação para trás nesta tela
  usePreventBackNavigation();

  // --- LÓGICA PARA DETECTAR TECLADO ---
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  const handleLogin = async (values: { email: string; senha: string }) => {
    Keyboard.dismiss();
    setIsLoading(true);
    
    try {
      const response = await api.post('/auth/login', {
        email: values.email,
        password: values.senha,
      });
      await signIn(response.data);
      router.replace('/(SignIn)/garagem-netflix');
      
    } catch (error: any) {
      let tituloErro = t('Erro');
      let mensagemErro = t('Não foi possível realizar o login. Tente novamente.');

      if (error.response) {
        // Backend retornou uma resposta com erro
        const mensagemBackend = error.response.data?.message;
        
        if (mensagemBackend) {
          // Se for um array de mensagens (validação), pega a primeira
          if (Array.isArray(mensagemBackend)) {
            mensagemErro = mensagemBackend[0];
          } else {
            mensagemErro = mensagemBackend;
          }
        }
      } else if (error.request) {
        // Erro de conexão - sem resposta do servidor
        tituloErro = t('Erro de Conexão');
        mensagemErro = t('Não foi possível conectar ao servidor. Verifique sua internet.');
      } else {
        // Outro tipo de erro
        mensagemErro = t('Ocorreu um erro inesperado. Tente novamente.');
      }

      Alert.alert(tituloErro, mensagemErro);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <SafeAreaView key={theme} className='flex-1 bg-tork-bg-light dark:bg-tork-bg-dark'>
          <ScrollView 
            scrollEnabled={isKeyboardVisible}
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps='handled'
            showsVerticalScrollIndicator={false}
          >
          <View className="flex-1 px-6">
            <View className='h-[5%]' />
            <TorkLogo showChevron={false} />

      <Text className="text-tork-red text-3xl md:text-4xl font-saira-bold mb-6 ml-6">
        {t('Login')}
      </Text>

      <Formik
              initialValues={{ email: '', senha: '' }}
              validationSchema={LoginSchema}
              onSubmit={handleLogin}
            >
              {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                <View className='flex-1 mx-6'>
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
                    ref={emailRef}
                    returnKeyType='next'
                    onSubmitEditing={() => senhaRef.current?.focus()}
                  />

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
                    ref={senhaRef}
                    returnKeyType='done'
                    onSubmitEditing={() => handleSubmit()}
                  />

                  <TouchableOpacity 
                    className="self-end -mt-2" 
                    onPress={() => router.push('/(SignOut)/(EsqueciSenha)/esqueciSenha1')}
                  >
                    <Text className="text-tork-red font-medium">{t('Esqueci a Senha')}</Text>
                  </TouchableOpacity>

                  {/* --- FOOTER( BOTÕES DE AÇÃO E REDES) --- */}
                  
                    <View className="flex-1 justify-end pb-6 gap-y-4 mt-auto">
                      <View className='h-[14%] md:h-[10%]'>
                        <BotaoPadrao
                          onPress={() => handleSubmit()}
                          varianteBackgroundDark='black'
                          varianteBackgroundLight='white'
                          varianteFonte='saira-stencil'
                          varianteTextColor='red'
                          border='red'
                          isLoading={isLoading}
                        >
                          {t('ENTRAR')}
                        </BotaoPadrao>
                      </View>

                      <View className='h-[14%] md:h-[10%]'>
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
                          
                      <View className="mt-4">
                        <View className="flex-row items-center justify-center mb-6">
                          <View className="h-[2px] flex-1 bg-tork-red" />
                          <Text className="mx-4 text-tork-red text-xs">{t('Nossas Redes Sociais')}</Text>
                          <View className="h-[2px] flex-1 bg-tork-red" />
                        </View>

                        <View className="flex-row justify-around">
                          <TouchableOpacity onPress={() => WebBrowser.openBrowserAsync("https://www.facebook.com/Torkoneoficial")}>
                            <Image source={facebook} style={{ width: 40, height: 40, resizeMode: "contain" }} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => WebBrowser.openBrowserAsync("https://www.instagram.com/tork_one_oficial/")}>
                            <Image source={insta} style={{ width: 40, height: 40, resizeMode: "contain" }} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => WebBrowser.openBrowserAsync("https://www.tiktok.com/@tork_one")}>
                            <Image source={tiktok} style={{ width: 40, height: 40, resizeMode: "contain" }} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                </View>
              )}
            </Formik>
          </View>
          </ScrollView>
        
      </SafeAreaView>
    </>
  );
}