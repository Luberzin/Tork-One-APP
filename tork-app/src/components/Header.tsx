import { useState } from "react";
import { TouchableOpacity, View, Text, Modal, Pressable } from "react-native";
import Entypo from '@expo/vector-icons/Entypo';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { router } from "expo-router";
import { useAuth } from "../context/authContext";
import findHome from "../utils/findHome";
import { useRoleFlow } from "../context/roleFlowContext";

interface props {
    texto: string;
    podeAlterarSenha?: boolean;
}

export default function HeaderTitulo({ texto, podeAlterarSenha = false }: props){
    const { user, signOut } = useAuth();
    const [modalVisible, setModalVisible] = useState(false);
    const { flow } = useRoleFlow();

    return (
        <View className="w-full bg-white flex-row items-center justify-between px-4 pb-2 py-2">
            <TouchableOpacity>
                <Entypo name="chevron-left" size={28} color="#F10420" />
            </TouchableOpacity>
            
            <Text className="text-brand-primary font-roboto-condensed font-bold text-2xl">
                {texto}
            </Text>
            
            {/* Engrenagem e menu colado à direita */}
            <View style={{ flexDirection: "row", alignItems: "center" }}>
                <TouchableOpacity
                    onPress={() => setModalVisible((v) => !v)}
                    disabled={!podeAlterarSenha}
                    style={{ width: 28, alignItems: "flex-end", opacity: podeAlterarSenha ? 1 : 0 }}
                >
                    <Ionicons name="settings-sharp" size={26} color="#F10420" />
                </TouchableOpacity>
                {/* Popover ao lado da engrenagem */}
                <Modal
                    visible={modalVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setModalVisible(false)}
                >
                    <Pressable
                        style={{
                            flex: 1,
                            backgroundColor: "rgba(0,0,0,0.2)",
                        }}
                        onPress={() => setModalVisible(false)}
                    >
                        <View
                            style={{
                                position: "absolute",
                                top: 100,
                                right: 28,
                                backgroundColor: "white",
                                borderRadius: 8,
                                paddingVertical: 4,
                                minWidth: 160,
                                elevation: 4,
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.15,
                                shadowRadius: 4,
                                flexDirection: "row",
                                alignItems: "center",
                            }}
                        >
                            <TouchableOpacity
                                onPress={handleAlterarSenha}
                                disabled={!podeAlterarSenha}
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    paddingVertical: 10,
                                    paddingHorizontal: 16,
                                    opacity: podeAlterarSenha ? 1 : 0.5,
                                }}
                            >
                                <MaterialIcons name="lock-reset" size={20} color="#F10420" style={{ marginRight: 8 }} />
                                <Text style={{ color: "#F10420", fontWeight: "bold", fontSize: 16 }}>
                                    Alterar senha
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </Pressable>
                </Modal>
            </View>
        </View>
    )
}