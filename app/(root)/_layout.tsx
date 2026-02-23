import Loading from "@/components/Loading";
import { userGlobalContext } from "@/lib/Global-provider";
import { Redirect, Slot } from "expo-router";
import { ActivityIndicator, StatusBar, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AppLayout() {
  const { loading, isLoggedIn } = userGlobalContext();
  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-6">
  <View className="bg-white w-full max-w-sm p-8 rounded-2xl shadow-lg shadow-black-100/40 items-center">
    <Loading size={80} />

    <Text className="mt-6 text-xl font-reubik-bold text-black-300">
      Loading...
    </Text>

    <Text className="mt-2 text-sm text-black-200 text-center">
      Finding the best properties for you.
    </Text>
  </View>
</SafeAreaView>
    );
  }

  if (!isLoggedIn) return <Redirect href={"/sign-in"} />;

  return <>
  <StatusBar barStyle={'dark-content'} />
  <Slot />
  </>;
}
