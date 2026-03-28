import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList } from 'react-native';
import { ChevronDown } from 'lucide-react-native';

interface NumberSelectProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  isPedalChip?: boolean;
}

export default function NumberSelect({ 
  label, 
  value, 
  onValueChange,
  min = 0,
  max = 6,
  isPedalChip = false,
}: NumberSelectProps) {
  const [isOpen, setIsOpen] = useState(false);

  const numbers = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  const options = isPedalChip
    ? [
        ...numbers.map((num) => ({ value: num, label: num.toString() })),
        { value: 7, label: 'Eco' },
        { value: 8, label: 'Valet' },
      ]
    : numbers.map((num) => ({ value: num, label: num.toString() }));

  const selectedOption = options.find((option) => option.value === value);
  const selectedLabel = selectedOption?.label ?? value.toString();

  const handleSelect = (num: number) => {
    onValueChange(num);
    setIsOpen(false);
  };

  return (
    <View className="flex-col items-center">
      <Text className="text-black dark:text-white font-saira-semibold text-[22px] mb-2">
        {label}
      </Text>
      
      <TouchableOpacity 
        onPress={() => setIsOpen(true)}
        className="flex-row items-center justify-center bg-tork-gray-tertiary dark:bg-tork-dark-gray border border-tork-gray-tertiary dark:border-black rounded-full px-3 py-1 min-w-[60px]"
      >
        <Text className="text-black dark:text-white font-bold text-2xl mx-2 mb-1">
          {selectedLabel}
        </Text>
        <ChevronDown size={18} color="#000000" strokeWidth={2} className="ml-1" />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity 
          className="flex-1 bg-black/50 justify-center items-center"
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        >
          <View className="bg-white dark:bg-tork-md-gray rounded-xl p-4 w-32">
            <FlatList
              data={options}
              keyExtractor={(item) => item.value.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleSelect(item.value)}
                  className={`py-3 border-b border-gray-200 dark:border-gray-700 ${
                    item.value === value ? 'bg-gray-100 dark:bg-gray-800' : ''
                  }`}
                >
                  <Text className="text-black dark:text-white text-center text-xl font-semibold">
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}
