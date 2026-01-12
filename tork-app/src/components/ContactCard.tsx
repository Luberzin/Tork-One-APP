import { View, Text } from 'react-native'

type CardProps = {
  title: string;
  value: string;
  icon: React.ReactNode;
};

export default function ContactCard({ title, value, icon }: CardProps){
    return (
        <View
          className="bg-white dark:bg-tork-md-gray border border-[#E5E5E5] dark:border-[#3A3A3A] rounded-2xl px-6 py-6 items-center"
        >
          <View className="w-14 h-14 rounded-xl bg-[#F5F5F5] dark:bg-[#3A3A3A] items-center justify-center">
            {icon}
          </View>
    
          <Text className="mt-3 text-base font-semibold text-black dark:text-white font-inter">
            {title}
          </Text>
    
          <Text className="mt-1 text-sm text-[#CCCCCC] dark:text-white font-inter">{value}</Text>
        </View>
      );
}