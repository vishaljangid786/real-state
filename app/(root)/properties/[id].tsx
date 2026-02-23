import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAppwrite } from "@/lib/useAppwrite";
import {
  getPropertyById,
  getGalleryImages,
  getReviews,
  type PropertyDetail,
  type GalleryImage,
  type Review,
} from "@/lib/appwrite";
import icons from "@/constants/icons";
import images from "@/constants/images";
import { facilities } from "@/constants/data";
import Loading from "@/components/Loading";

const { width } = Dimensions.get("window");

export default function PropertyDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const {
    data: property,
    loading,
    error,
  } = useAppwrite<PropertyDetail | null, { id: string }>({
    fn: getPropertyById,
    params: { id: id as string },
  });
  console.log(property);

  useEffect(() => {
    if (property?.gallery && property.gallery.length > 0) {
      getGalleryImages(property.gallery)
        .then(setGalleryImages)
        .catch((err) => {
          console.error("Error loading gallery images:", err);
          setGalleryImages([]);
        });
    } else {
      setGalleryImages([]);
    }
  }, [property?.gallery]);

  useEffect(() => {
    if (property?.reviews && property.reviews.length > 0) {
      getReviews(property.reviews)
        .then(setReviews)
        .catch((err) => {
          console.error("Error loading reviews:", err);
          setReviews([]);
        });
    } else {
      setReviews([]);
    }
  }, [property?.reviews]);

  const allImages = property
    ? [property.image, ...galleryImages.map((img) => img.image)].filter(
        (img) => img && typeof img === "string" && img.length > 0,
      )
    : [];

  const propertyFacilities = property?.facilities || [];
  const facilityIcons: Record<string, any> = {
    Laundry: icons.laundry,
    Parking: icons.carPark,
    SportsCenter: icons.run,
    Cutlery: icons.cutlery,
    Gym: icons.dumbell,
    "Swimming-pool": icons.swim,
    Wifi: icons.wifi,
    "Pet-Center": icons.dog,
  };

  const getFacilityIcon = (facility: string) => {
    return facilityIcons[facility] || icons.info;
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <Loading size={100} />
      </SafeAreaView>
    );
  }

  if (error || !property) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-6">
        <Text className="text-xl font-reubik-bold text-black-300">
          Property not found
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-4 px-6 py-3 bg-primary-300 rounded-lg"
        >
          <Text className="text-white font-reubik-bold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with Back Button */}
        <View className="flex flex-row items-center justify-between mt-5 px-5 pb-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="flex flex-row  bg-primary-200 rounded-full size-11 items-center justify-center"
          >
            <Image source={icons.backArrow} className="size-5" />
          </TouchableOpacity>
          <Text className="text-base font-reubik-medium mr-2 text-center text-black-300">
            {property?.name}
          </Text>
          <Image source={icons.bell} className="size-5" />
        </View>

        {/* Image Carousel */}
        <View className="relative h-80">
          {allImages.length > 0 ? (
            <>
              <FlatList
                data={allImages}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item, index) => `${item}-${index}`}
                onMomentumScrollEnd={(e) => {
                  const index = Math.round(
                    e.nativeEvent.contentOffset.x / width,
                  );
                  setCurrentImageIndex(index);
                }}
                renderItem={({ item }) => (
                  <View style={{ width }}>
                    <Image
                      source={{ uri: item }}
                      style={{ width, height: 320 }}
                      resizeMode="cover"
                      onError={(e) => {
                        console.log("Image failed to load:", item);
                      }}
                    />
                  </View>
                )}
              />
              {/* Image Indicators */}
              {allImages.length > 1 && (
                <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-2">
                  {allImages.map((_, index) => (
                    <View
                      key={index}
                      className={`h-2 rounded-full ${
                        index === currentImageIndex
                          ? "bg-white w-6"
                          : "bg-white/50 w-2"
                      }`}
                    />
                  ))}
                </View>
              )}
            </>
          ) : (
            <View className="w-full h-full bg-primary-100 items-center justify-center">
              <Text className="text-black-200 font-reubik">
                No images available
              </Text>
            </View>
          )}
        </View>

        {/* Property Info */}
        <View className="px-5 pt-5">
          {/* Title and Rating */}
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-1">
              <Text className="text-2xl font-reubik-extrabold text-black-300 mb-1">
                {property.name}
              </Text>
              <View className="flex-row items-center gap-1 mb-1">
                <Image source={icons.location} className="size-4" />
                <Text className="text-sm font-reubik text-black-200">
                  {property.address}
                </Text>
              </View>
              {property.type && (
                <View className="self-start bg-primary-200 px-3 py-1 rounded-full mt-1">
                  <Text className="text-xs font-reubik-bold text-primary-300">
                    {property.type}
                  </Text>
                </View>
              )}
            </View>
            <View className="flex-row items-center bg-primary-100 px-3 py-2 rounded-full">
              <Image source={icons.star} className="size-4" />
              <Text className="text-sm font-reubik-bold text-primary-300 ml-1">
                {property.rating}
              </Text>
            </View>
          </View>

          {/* Price */}
          <Text className="text-3xl font-reubik-extrabold text-primary-300 mb-4">
            ${property.price?.toLocaleString()}
          </Text>

          {/* Property Specs */}
          <View className="flex-row items-center gap-6 mb-5 pb-5 border-b border-primary-100">
            {property.bedrooms && (
              <View className="flex-row items-center gap-2">
                <Image
                  source={icons.bed}
                  className="size-5"
                  tintColor="#666876"
                />
                <Text className="text-sm font-reubik-medium text-black-300">
                  {property.bedrooms} Bed{property.bedrooms > 1 ? "s" : ""}
                </Text>
              </View>
            )}
            {property.bathrooms && (
              <View className="flex-row items-center gap-2">
                <Image
                  source={icons.bath}
                  className="size-5"
                  tintColor="#666876"
                />
                <Text className="text-sm font-reubik-medium text-black-300">
                  {property.bathrooms} Bath{property.bathrooms > 1 ? "s" : ""}
                </Text>
              </View>
            )}
            {property.area && (
              <View className="flex-row items-center gap-2">
                <Image
                  source={icons.area}
                  className="size-5"
                  tintColor="#666876"
                />
                <Text className="text-sm font-reubik-medium text-black-300">
                  {property.area} sqft
                </Text>
              </View>
            )}
          </View>

          {/* Description */}
          {property.description && (
            <View className="mb-5">
              <Text className="text-lg font-reubik-bold text-black-300 mb-2">
                Description
              </Text>
              <Text className="text-sm font-reubik text-black-200 leading-6">
                {property.description}
              </Text>
            </View>
          )}

          {/* Facilities */}
          {propertyFacilities.length > 0 && (
            <View className="mb-5">
              <Text className="text-lg font-reubik-bold text-black-300 mb-3">
                Facilities
              </Text>
              <View className="flex-row flex-wrap gap-3">
                {propertyFacilities.map((facility, index) => (
                  <View
                    key={index}
                    className="flex-row items-center bg-primary-100 px-4 py-2 rounded-full"
                  >
                    <Image
                      source={getFacilityIcon(facility)}
                      className="size-4 mr-2"
                    />
                    <Text className="text-sm font-reubik-medium text-black-300">
                      {facility.replace("-", " ")}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Gallery Section */}
          {galleryImages.length > 0 && (
            <View className="mb-5">
              <Text className="text-lg font-reubik-bold text-black-300 mb-3">
                Gallery
              </Text>
              <FlatList
                data={galleryImages}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.$id}
                contentContainerStyle={{ gap: 12 }}
                renderItem={({ item }) => (
                  <Image
                    source={{ uri: item.image }}
                    style={{ width: 128, height: 128 }}
                    className="rounded-lg"
                    resizeMode="cover"
                  />
                )}
              />
            </View>
          )}

          {/* Map Location */}
          {property.geolocation && (
            <View className="mb-5">
              <Text className="text-lg font-reubik-bold text-black-300 mb-3">
                Location
              </Text>
              <View className="relative rounded-lg overflow-hidden">
                <Image
                  source={images.map}
                  className="w-full h-48"
                  resizeMode="cover"
                />
                <View className="absolute inset-0 bg-black/20" />
                <View className="absolute bottom-4 left-4 right-4">
                  <View className="bg-white/90 px-4 py-3 rounded-lg">
                    <Text className="text-sm font-reubik-bold text-black-300">
                      {property.address}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Reviews Section */}
          {reviews.length > 0 && (
            <View className="mb-5">
              <Text className="text-lg font-reubik-bold text-black-300 mb-3">
                Reviews ({reviews.length})
              </Text>
              {reviews.slice(0, 3).map((review) => (
                <View
                  key={review.$id}
                  className="flex-row gap-3 mb-4 pb-4 border-b border-primary-100 last:border-0"
                >
                  <Image
                    source={{ uri: review.avatar }}
                    className="size-12 rounded-full"
                  />
                  <View className="flex-1">
                    <View className="flex-row items-center justify-between mb-1">
                      <Text className="text-sm font-reubik-bold text-black-300">
                        {review.name}
                      </Text>
                      <View className="flex-row items-center gap-1">
                        <Image source={icons.star} className="size-3" />
                        <Text className="text-xs font-reubik-bold text-primary-300">
                          {review.rating}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-xs font-reubik text-black-200">
                      {review.review}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Contact Buttons */}
      <View className="px-5 pb-5 pt-3 bg-white border-t border-primary-100">
        <View className="flex-row gap-3">
          <TouchableOpacity className="flex-1 bg-primary-100 py-4 rounded-lg flex-row items-center justify-center">
            <Image source={icons.chat} className="size-5 mr-2" />
            <Text className="text-base font-reubik-bold text-primary-300">
              Chat
            </Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 bg-primary-300 py-4 rounded-lg flex-row items-center justify-center">
            <Image
              source={icons.phone}
              className="size-5 mr-2"
              tintColor="#fff"
            />
            <Text className="text-base font-reubik-bold text-white">Call</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
