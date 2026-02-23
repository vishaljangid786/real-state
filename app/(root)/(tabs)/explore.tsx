import Search from "@/components/Search";
import icons from "@/constants/icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { FlatList, Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FeaturedCard, Card, Property } from "@/components/Cards";
import Filters from "@/components/Filters";
import { userGlobalContext } from "@/lib/Global-provider";
import { useAppwrite } from "@/lib/useAppwrite";
import { getLatestProperties, getProperties } from "@/lib/appwrite";
import { useEffect } from "react";
import NoResults from "@/components/NoResults";
import Loading from "@/components/Loading";

export default function Explore() {
  // Same hook order as Index/Profile so tab switching doesn't change hook order
  const {} = userGlobalContext();
  const router = useRouter();
  const params = useLocalSearchParams<{ query?: string; filter?: string }>();

  // ✅ Strongly typed properties
  const {
    data: properties,
    loading,
    refetch,
  } = useAppwrite<
    Property[],
    { filter: string; query: string; limit?: number }
  >({
    fn: getProperties,
    params: {
      filter: params.filter ?? "",
      query: params.query ?? "",
      limit: 20,
    },
    skip: true,
  });

  useEffect(() => {
    refetch({
      filter: params.filter ?? "",
      query: params.query ?? "",
      limit: 20,
    });
  }, [params.filter, params.query]);

  const handleCardPress = (id: string) => {
    router.push(`/properties/${id}`);
  };

  return (
    <SafeAreaView className="bg-white h-full">
      <FlatList<Property>
        data={properties}
        keyExtractor={(item) => item.$id}
        numColumns={2}
        contentContainerClassName="pb-32"
        columnWrapperClassName="gap-5 flex px-5"
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Card item={item} onPress={() => handleCardPress(item.$id)} />
        )}
        ListEmptyComponent={
          loading ? (
            <View className="mt-40">
              <Loading size={100} />
            </View>
          ) : (
            <NoResults />
          )
        }
        ListHeaderComponent={
          <View className="px-5">
            <View className="flex flex-row items-center justify-between mt-5">
              <TouchableOpacity onPress={()=>router.back()} className="flex flex-row  bg-primary-200 rounded-full size-11 items-center justify-center">
                <Image
                  source={icons.backArrow}
                  className="size-5" />
              </TouchableOpacity>
              <Text className="text-base font-reubik-medium mr-2 text-center text-black-300">
                Search for Your Ideal Home
              </Text>
              <Image source={icons.bell} className="size-5" />
            </View>
            <Search />
              <Filters />
            <View className="mt-5">
              <Text className="text-xl font-reubik-bold text-black-300 mt-5">
                Found {properties?.length} properties
              </Text>
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
}
