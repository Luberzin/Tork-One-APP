import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import Modal from 'react-native-modal';
import { router } from 'expo-router';
import { Home, Car, User, Settings, Headset } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { useAuth } from '../context/authContext';
import * as WebBrowser from 'expo-web-browser';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';



interface SideBarProps {
    isVisible: boolean;
    onClose: () => void;
}

interface MenuItem {
    icon: any;
    label: string;
    route: string;
}

export default function SideBar({ isVisible, onClose }: SideBarProps) {
    const { colorScheme } = useColorScheme();
    const { signOut } = useAuth();
    const { t } = useTranslation();
    const iconColor = colorScheme === 'dark' ? '#FFFFFF' : '#dc2626';

    // URLs das redes sociais
    const facebookUrl = "https://www.facebook.com/Torkoneoficial";
    const instagramUrl = "https://www.instagram.com/tork_one_oficial/";
    const tiktokUrl = "https://www.tiktok.com/@tork_one";

    const menuItems: MenuItem[] = [
        { icon: Home, label: 'Home', route: '/home' },
        { icon: Car, label: 'Garagem', route: '/garagem' },
        { icon: User, label: 'Perfil', route: '/perfil' },
        { icon: Settings, label: 'Configurações', route: '/configuracoes' },
        { icon: Headset, label: 'Suporte', route: '/suporte' },
    ];

    const handleNavigation = (route: string) => {
        onClose();
        router.push(route as any);
    };

    const handleLogOut = async () => {
        try {
            onClose(); // Fecha a sidebar primeiro
            await signOut(); // Faz o logoutbpa
            router.replace('/'); // Redireciona para a tela inicial
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
        }
    };

    const handleSocialMedia = async (url?: string) => {
        if (url) {
            try {
                await WebBrowser.openBrowserAsync(url);
            } catch (error) {
                console.error('Erro ao abrir link:', error);
            }
        }
    };

    return (
        <Modal
            isVisible={isVisible}
            onBackdropPress={onClose}
            animationIn="slideInLeft"
            animationOut="slideOutLeft"
            backdropOpacity={0.5}
            style={{ margin: 0, justifyContent: 'flex-start' }}
        >
            <View 
                className="w-[60%] h-full"
                style={{ backgroundColor: colorScheme === 'dark' ? '#1e1e1e' : '#F5F5F5' }}
            >
                <SafeAreaView className="flex-1 py-8 px-6">
                    {/* Logo */}
                    <View className="items-center mb-8 mt-4">
                        {colorScheme === 'dark' ? (
                            <Image
                                source={require('./../../assets/images/logo-tela-escura.png')}
                                style={{ width: 150, height: 60 }}
                                
                            />
                        ) : (
                            <Image
                                source={require('./../../assets/images/logo-tela-clara.png')}
                                style={{ width: 150, height: 60 }}
                                resizeMode="contain"
                            />
                        )}
                    </View>

                    {/* Menu Items */}
                    <View className="m-5">
                        {menuItems.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => handleNavigation(item.route)}
                                    className="flex-row items-center py-4 px-4 rounded-lg"
                                    style={{ backgroundColor: colorScheme === 'dark' ? '#1e1e1e' : '#F5F5F5' }}
                                >
                                    <Icon size={24} color={iconColor} />
                                    <Text className="font-saira-semibold text-lg text-black dark:text-white ml-4">
                                        {t(item.label)}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {/* Spacer para empurrar o footer para baixo */}
                    <View className="flex-1" />

                    {/* Footer */}
                    <View>
                        {/* Redes sociais */}
                        <View className="flex-row justify-center items-center gap-6 mb-4">
                            {facebookUrl && (
                                <TouchableOpacity 
                                    onPress={() => handleSocialMedia(facebookUrl)}
                                    className="active:opacity-60"
                                >
                                    <Image
                                        source={require('./../../assets/images/facebook.png')}
                                        style={{ width: 32, height: 32 }}
                                        resizeMode="contain"
                                    />
                                </TouchableOpacity>
                            )}
                            
                            {instagramUrl && (
                                <TouchableOpacity 
                                    onPress={() => handleSocialMedia(instagramUrl)}
                                    className="active:opacity-60"
                                >
                                    <Image
                                        source={require('./../../assets/images/instagram.png')}
                                        style={{ width: 32, height: 32 }}
                                        resizeMode="contain"
                                    />
                                </TouchableOpacity>
                            )}
                            
                            {tiktokUrl && (
                                <TouchableOpacity 
                                    onPress={() => handleSocialMedia(tiktokUrl)}
                                    className="active:opacity-60"
                                >
                                    <Image
                                        source={require('./../../assets/images/tiktok.png')}
                                        style={{ width: 32, height: 32 }}
                                        
                                    />
                                </TouchableOpacity>
                            )}
                        </View>

                        <Text className="font-saira text-xs text-gray-500 dark:text-gray-400 text-center">
                            Versão 1.0.0
                        </Text>
                        
                        <TouchableOpacity
                            onPress={handleLogOut}
                            className="flex-row items-center justify-center py-3 px-4 mb-3 bg-black dark:bg-tork-md-gray active:opacity-80"
                        >
                            <Text className="font-saira-semibold text-base text-white ml-3">
                                {t('Sair')}
                            </Text>

                        </TouchableOpacity>
                        
                    </View>
                </SafeAreaView>
            </View>
        </Modal>
    );
}