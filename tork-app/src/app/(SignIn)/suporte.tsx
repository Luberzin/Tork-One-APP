import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Mail, Phone, MessageCircle } from "lucide-react-native";
import Header from "@/src/components/Header";
import ContactCard from "@/src/components/ContactCard";
import SideBar from "@/src/components/SideBar";
import { t } from "i18next";


export default function Suporte() {
  const email = "contato@torkone.com.br";
  const telefone = "+55 (019) 3284-4831";
  const whatsapp = "+55 (19) 98301-4344";

  const [isSidebarVisible, setSidebarVisible] = React.useState(false);

  return (
    <SafeAreaView className="flex-1 bg-tork-bg-light dark:bg-tork-bg-dark" edges={["left", "right"]}>
      <SafeAreaView edges={["top"]} className="bg-white" />

      <Header 
        titulo={t("Suporte")}
        botaoEsquerda="menu"
        onMenuPress={() => setSidebarVisible(true)}
         />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }} // espaço pro BottomBar
        >

      {/* Conteúdo */}
      <View className="flex-1 px-5 pt-6 gap-4">
        <ContactCard
          title={t("Email")}
          value={email}
          icon={<Mail size={28} color="#dc2626" />}
        />

        <ContactCard
          title={t("Telefone")}
          value={telefone}
          icon={<Phone size={28} color="#dc2626" />}
        />

        <ContactCard
          title="Whatsapp"
          value={whatsapp}
          icon={<Ionicons name="logo-whatsapp" size={28} color="#dc2626"/>}
        />

        <View className="items-center mt-6">
          <Text className="text-xl font-saira-semibold text-tork-red font-inter">
            {t("Horário de atendimento")}
          </Text>
          <Text className="text-[10px] text-gray-400 mt-1 font-inter">
            {t("SEGUNDA A SEXTA")}
          </Text>
          <Text className="text-[10px] text-gray-400 font-inter">
            {t("9:00 AS 17:30")}
          </Text>
        </View>
      </View>
      </ScrollView>
      <SideBar
            isVisible={isSidebarVisible}
            onClose={() => setSidebarVisible(false)}
        />
    </SafeAreaView>
  );
}
