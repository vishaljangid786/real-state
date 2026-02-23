import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import images from "@/constants/images";
import icons from "@/constants/icons";
import { login } from "@/lib/appwrite";
import { userGlobalContext } from "@/lib/Global-provider";
import { Redirect, useRouter } from "expo-router";

const signIn = () => {
  const { refetch, loading, isLoggedIn } = userGlobalContext();
  const router = useRouter()

  const handleLogin = async () => {
    if (!loading && isLoggedIn) return <Redirect href="/" />;

    try {
      const result = await login();
      
      if (result) {
        refetch();
        Alert.alert("Success", "Login successful");
        router.replace("/");
      } else {
        Alert.alert("Error", "Login failed - please try again");
      }
    } catch (error: any) {
      const errorMessage = error?.message || "Login failed";
      console.error("Login error in sign-in:", error);
      Alert.alert(
        "Login Error", 
        errorMessage,
        [{ text: "OK" }]
      );
    }
  };

  return (
    <SafeAreaView className="bg-white h-full">
      <ScrollView contentContainerClassName="h-full">
        <Image
          source={images.onboarding}
          className="w-full h-4/6"
          resizeMode="contain"
        />

        <View className="px-10 ">
          <Text className="text-base text-center uppercase font-reubik text-black-200">
            Welcome to ReState
          </Text>

          <Text className="text-3xl font-reubik-bold text-black-300 text-center mt-2">
            Let's Get You Closer to {"\n"}
            <Text className="text-primary-300">Your Ideal Home</Text>
          </Text>
          <Text className="text-lg font-reubik text-black-200 text-center mt-12">
            Login to ReState with Google
          </Text>

          <TouchableOpacity
            onPress={handleLogin}
            className="bg-white shadow-md shadow-zinc-300 rounded-full w-full py-4 mt-5"
          >
            <View className="flex flex-row items-center justify-center">
              <Image
                source={icons.google}
                className="w-5 h-5"
                resizeMode="contain"
              />
              <Text className="text-lg font-reubik-medium text-black-300 ml-2">
                Continue with Google
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default signIn;
