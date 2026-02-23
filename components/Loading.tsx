import React, { useEffect, useRef } from "react";
import { View, Animated, Easing } from "react-native";

interface LoaderProps {
  size?: number;
  bars?: number;
}

export default function Loading({ size = 60, bars = 5 }: LoaderProps) {
  const animations = useRef(
    Array.from({ length: bars }, () => new Animated.Value(0.4))
  ).current;

  useEffect(() => {
    animations.forEach((anim, index) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 500,
            delay: index * 120,
            easing: Easing.ease,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.4,
            duration: 500,
            easing: Easing.ease,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, []);

  return (
    <View className="flex-row items-end justify-center">
      {animations.map((anim, index) => (
        <Animated.View
          key={index}
          style={{
            width: size / 8,
            height: size,
            marginHorizontal: 4,
            transform: [{ scaleY: anim }],
          }}
          className="bg-primary-300 rounded-full"
        />
      ))}
    </View>
  );
}