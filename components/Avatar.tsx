import { Image, Text, View } from "react-native";

function getInitials(name: string | undefined): string {
  if (!name?.trim()) return "?";
  const words = name.trim().split(/\s+/);
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase();
  }
  return (
    words[0].charAt(0).toUpperCase() + words[words.length - 1].charAt(0).toUpperCase()
  );
}

interface AvatarProps {
  name?: string;
  avatar?: string | null;
  size?: number;
  className?: string;
}

export default function Avatar({
  name,
  avatar,
  size = 48,
  className = "",
}: AvatarProps) {
  const hasValidAvatar = avatar && avatar.trim().length > 0;

  if (hasValidAvatar) {
    return (
      <Image
        className={`rounded-full ${className}`}
        style={{ width: size, height: size }}
        source={{ uri: avatar }}
      />
    );
  }

  const initials = getInitials(name);
  const fontSize = size * 0.4;

  return (
    <View
      className={`rounded-full items-center justify-center bg-primary-200 ${className}`}
      style={{ width: size, height: size }}
    >
      <Text
        className="font-reubik-bold text-primary-300"
        style={{ fontSize }}
      >
        {initials}
      </Text>
    </View>
  );
}
