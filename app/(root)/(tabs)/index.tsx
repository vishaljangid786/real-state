import Search from "@/components/Search";
import Avatar from "@/components/Avatar";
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

export default function Index() {
  const { user } = userGlobalContext();
  const router = useRouter();
  const params = useLocalSearchParams<{ query?: string; filter?: string }>();

  // ✅ Strongly typed latest properties
  const { data: latestProperties, loading: latestPropertiesLoading } =
    useAppwrite<Property[]>({
      fn: getLatestProperties,
    });

  // ✅ Strongly typed properties
  const {
    data: properties,
    loading,
    refetch,
  } = useAppwrite<Property[]>({
    fn: getProperties,
    params: {
      filter: params.filter ?? "",
      query: params.query ?? "",
      limit: 6,
    },
    skip: true,
  });

  useEffect(() => {
    refetch({
      filter: params.filter ?? "",
      query: params.query ?? "",
      limit: 6,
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
            {/* Header */}
            <View className="flex flex-row items-center justify-between mt-5">
              <View className="flex flex-row">
                <Avatar
                  name={user?.name}
                  size={48}
                />
                <View className="flex flex-col items-start ml-2 justify-center">
                  <Text className="text-xs font-reubik text-black-100">
                    Good Morning
                  </Text>
                  <Text className="text-base font-reubik-medium text-black-300">
                    {user?.name}
                  </Text>
                </View>
              </View>
              <Image source={icons.bell} className="size-6" />
            </View>

            <Search />

            {/* Featured Section */}
            <View className="my-5">
              <View className="flex flex-row items-center justify-between">
                <Text className="text-xl font-reubik-bold text-black-300">
                  Featured
                </Text>
                <TouchableOpacity>
                  <Text className="text-base font-reubik-bold text-primary-300">
                    See All
                  </Text>
                </TouchableOpacity>
              </View>

              {latestPropertiesLoading ? (
                <View className="mt-5 items-center">
                  <Loading size={60} />
                </View>
              ) : !latestProperties || latestProperties.length === 0 ? (
                <View className="mt-5">
                  <NoResults />
                </View>
              ) : (
                <FlatList<Property>
                  data={latestProperties}
                  keyExtractor={(item) => item.$id}
                  horizontal
                  bounces={false}
                  showsHorizontalScrollIndicator={false}
                  contentContainerClassName="flex gap-5 mt-5"
                  renderItem={({ item }) => (
                    <FeaturedCard
                      item={item}
                      onPress={() => handleCardPress(item.$id)}
                    />
                  )}
                />
              )}
            </View>

            {/* Recommendation Section */}
            <View className="my-5">
              <View className="flex flex-row items-center justify-between">
                <Text className="text-xl font-reubik-bold text-black-300">
                  Our Recommendations
                </Text>
                <TouchableOpacity>
                  <Text className="text-base font-reubik-bold text-primary-300">
                    See All
                  </Text>
                </TouchableOpacity>
              </View>
              <Filters />
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
}
