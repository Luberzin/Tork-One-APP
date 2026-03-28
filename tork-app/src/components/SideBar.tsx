import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, useWindowDimensions, StatusBar, Platform } from 'react-native';
import { Image } from 'expo-image';
import Modal from 'react-native-modal';
import { router, usePathname } from 'expo-router';
import { Home, Car, User, Settings, Headset } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { useAuth } from '../context/authContext';
import { useCarroSelecionado } from '../context/carroSelecionadoContext';
import * as WebBrowser from 'expo-web-browser';
import { useTranslation } from 'react-i18next';
import facebook from '@/assets/images/facebook.png';
import insta from '@/assets/images/instagram.png';
import tiktok from '@/assets/images/tiktok.png';
import PopUp from './Popups/popup';
import { useSafeAreaInsets } from 'react-native-safe-area-context';



interface SideBarProps {
    isVisible: boolean;
    onClose: () => void;
}


export default function SideBar({ isVisible, onClose }: SideBarProps) {
    const { width: screenWidth, height: screenHeight } = useWindowDimensions();
    const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;
    const insets = useSafeAreaInsets();
    const { colorScheme } = useColorScheme();
    const { signOut } = useAuth();
    const { limparCarro } = useCarroSelecionado();
    const { t } = useTranslation();
    const pathname = usePathname(); // Hook para detectar a rota atual
    
    // Estado para armazenar a rota de destino
    const [pendingRoute, setPendingRoute] = React.useState<string | null>(null);
    const [isPopUpOpen, setIsPopUpOpen] = useState(false);

    const sidebarWidth = screenWidth * 0.6;
    const iconColor = colorScheme === 'dark' ? '#FFFFFF' : '#1A1A1A';

    const menuItems = useMemo(() => [
        { icon: Home, label: 'Home', route: '/home' },
        { icon: Car, label: 'Garagem', route: '/minha-garagem' },
        { icon: User, label: 'Perfil', route: '/meu-perfil' },
        { icon: Settings, label: 'Configurações', route: '/configuracoes' },
        { icon: Headset, label: 'Suporte', route: '/suporte' },
    ], []);

    const handleNavigation = (route: string) => {
        setPendingRoute(route); // Salva a rota
        onClose(); // Inicia o fechamento do modal
    };

    const handleModalHide = () => {
        // Só navega quando o modal sumiu TOTALMENTE da hierarquia de visualização
        if (pendingRoute) {
            router.navigate(pendingRoute as any);
            setPendingRoute(null);
        }
    };

    const handleSignOut = async () => {
        await limparCarro();
        await signOut();
        // Usar replace para o index primeiro, que vai redirecionar para login
        router.replace('/');
    }

    return (
        <Modal
            isVisible={isVisible}
            onBackdropPress={onClose}
            onBackButtonPress={onClose}
            onModalHide={handleModalHide}

            animationIn="slideInLeft"
            animationOut="slideOutLeft"
            animationInTiming={280}
            animationOutTiming={280}

            useNativeDriver
            useNativeDriverForBackdrop

            deviceHeight={screenHeight + statusBarHeight}
            deviceWidth={screenWidth}

            hideModalContentWhileAnimating={false}
            backdropTransitionInTiming={280}
            backdropTransitionOutTiming={280}

            coverScreen={true}

            style={{ margin: 0, justifyContent: 'flex-start' }}
            >
            <View 
                style={{ 
                    width: sidebarWidth,
                    height: screenHeight + statusBarHeight,
                    backgroundColor: colorScheme === 'dark' ? '#1e1e1e' : '#F5F5F5' 
                }}
            >
                {/* Substituí SafeAreaView por View + Padding Top para evitar saltos de layout */}
                <View style={{ flex: 1, paddingTop: 50, paddingBottom: insets.bottom - 12}}>
                    <View className="items-center mb-8 mt-4">
                        <Image
                            source={colorScheme === 'dark' 
                                ? require('./../../assets/images/logo-tela-escura.png') 
                                : require('./../../assets/images/logo-tela-clara.png')
                            }
                            style={{ width: 150, height: 60 }}
                            contentFit="contain"
                            priority="high"
                        />
                    </View>

                    <View className="px-4">
                        {menuItems.map((item, index) => {
                            const isActive = pathname === item.route;
                            const Icon = item.icon;
                            const currentTextColor = isActive ? 'text-red-600' : 'text-black dark:text-white';
                            return (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => handleNavigation(item.route)}
                                    activeOpacity={0.6}
                                    className='flex-row items-center py-4 px-4 rounded-lg mb-1 '
                                >
                                    <Icon 
                                        size={24} 
                                        color={isActive ? '#FF0000' : iconColor} 
                                    />
                                    <Text className={`font-saira-semibold text-lg ml-4 ${
                                        isActive ? 'text-tork-red' : 'text-tork-bg-dark dark:text-white'
                                    }`}>
                                        {t(item.label)}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    <View className="flex-1" />

                    <View style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
                        <View className="flex-row justify-center items-center gap-6 mb-6">
                        <TouchableOpacity onPress={() => WebBrowser.openBrowserAsync("https://www.facebook.com/Torkoneoficial")}>
                            <Image source={facebook} style={{ width: 28, height: 28, resizeMode: "contain" }} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => WebBrowser.openBrowserAsync("https://www.instagram.com/tork_one_oficial/")}>
                            <Image source={insta} style={{ width: 28, height: 28, resizeMode: "contain" }} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => WebBrowser.openBrowserAsync("https://www.tiktok.com/@tork_one")}>
                            <Image source={tiktok} style={{ width: 28, height: 28, resizeMode: "contain" }} />
                          </TouchableOpacity>
                        </View>

                        <Text className="text-xs text-gray-500 text-center mb-4">{t('Versão')} 1.0.0</Text>
                        
                        <TouchableOpacity
                            onPress={() => setIsPopUpOpen(true)}
                            className="flex-row items-center justify-center py-4 bg-black dark:bg-zinc-800"
                        >
                            <Text className="font-saira-semibold text-base text-white">{t('Sair')}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
             {/*PopUp Logout*/}
            <PopUp
                isVisible={isPopUpOpen}
                toggleModal={() => setIsPopUpOpen(false)}
                textoPrincipal={t("Tem certeza que deseja sair?")}
                botaoTexto={t("Não")}
                onPress={() => setIsPopUpOpen(false)}
                botaoDoisTexto={t("Sim, desejo")}
                onPressDois={handleSignOut}
            />

        </Modal>
    );
}

