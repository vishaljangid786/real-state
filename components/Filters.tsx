import { View, Text, ScrollView, TouchableOpacity } from 'react-native'
import React, { useState, useEffect } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router';
import { categories } from '@/constants/data';

const Filters = () => {
  const params = useLocalSearchParams<{ filter?: string }>();
  const router = useRouter();

  const [selectedCategory, setSelectedCategory] = useState(params.filter ?? 'All');

  useEffect(() => {
    setSelectedCategory(params.filter ?? 'All');
  }, [params.filter]);

  const handleCategory = (categoryValue: string) => {
    if (selectedCategory === categoryValue) {
      setSelectedCategory('All');
      router.setParams({ filter: 'All' });
      return;
    }
    setSelectedCategory(categoryValue);
    router.setParams({ filter: categoryValue });
  };

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className='mt-3 mb-2'>
      {categories.map((item, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => handleCategory(item.category)}
          className={`flex flex-col items-start mr-4 px-4 py-2 rounded-full ${selectedCategory === item.category ? 'bg-primary-300' : 'bg-primary-100 border border-primary-200'}`}
        >
          <Text className={`text-sm font-reubik-medium ${selectedCategory === item.category ? 'font-reubik-bold mt-0.5 text-white' : 'text-black-300 font-reubik'}`}>
            {item.title}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}

export default Filters