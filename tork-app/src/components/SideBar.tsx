import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import Modal from 'react-native-modal';
import { router } from 'expo-router';
import { Home, Car, User, Settings, Headset } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';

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
    const iconColor = colorScheme === 'dark' ? '#FFFFFF' : '#dc2626';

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

    return (
        <Modal
            isVisible={isVisible}
            onBackdropPress={onClose}
            animationIn="slideInLeft"
            animationOut="slideOutLeft"
            backdropOpacity={0.5}
            style={{ margin: 0, justifyContent: 'flex-start' }}
        >
            <View className="bg-white dark:bg-tork-bg-gray w-[60%] h-full py-8 px-6">
                {/* Logo */}
                <View className="items-center mb-8 mt-4">
                    <Text className="font-saira-stencil text-4xl text-tork-red dark:text-white">
                        TORK ONE
                    </Text>
                    <View className="w-16 h-1 bg-tork-red dark:bg-white mt-2" />
                </View>

                {/* Menu Items */}
                <View className="flex-1">
                    {menuItems.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <TouchableOpacity
                                key={index}
                                onPress={() => handleNavigation(item.route)}
                                className="flex-row items-center py-4 px-4 mb-2 rounded-lg active:bg-gray-100 dark:active:bg-tork-md-gray"
                            >
                                <Icon size={24} color={iconColor} />
                                <Text className="font-saira-semibold text-lg text-black dark:text-white ml-4">
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Footer */}
                <View className="border-t border-gray-300 dark:border-tork-md-gray pt-4">
                    <Text className="font-saira text-xs text-gray-500 dark:text-gray-400 text-center">
                        Versão 1.0.0
                    </Text>
                </View>
            </View>
        </Modal>
    );
}
