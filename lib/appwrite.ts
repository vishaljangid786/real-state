import { openAuthSessionAsync } from "expo-web-browser";
import {
  Account,
  Avatars,
  Client,
  Databases,
  OAuthProvider,
  Query,
} from "react-native-appwrite";

import * as Linking from "expo-linking";
import type { Property } from "@/components/Cards";

export const config = {
  platform: "com.vishaljangid786.restate",
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
  databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID,
  agentsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_AGENTS_COLLECTION_ID,
  galleriesCollectionId:
    process.env.EXPO_PUBLIC_APPWRITE_GALLERIES_COLLECTION_ID,
  reviewsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_REVIEWS_COLLECTION_ID,
  propertiesCollectionId:
    process.env.EXPO_PUBLIC_APPWRITE_PROPERTIES_COLLECTION_ID,
};

export const client = new Client();

client
  .setEndpoint(config.endpoint!)
  .setProject(config.projectId!)
  .setPlatform(config.platform!);

export const avatar = new Avatars(client);

export const account = new Account(client);
export const databases = new Databases(client);

export async function login() {
  try {
    const redirectUri = Linking.createURL("/");
    console.log("Redirect URI:", redirectUri);

    // 1️⃣ Create OAuth token
    let oauthUrl;
    try {
      oauthUrl = await account.createOAuth2Token(
        OAuthProvider.Google,
        redirectUri,
      );
    } catch (error: any) {
      console.error("OAuth token creation error:", error);
      const errorMessage = error?.message || error?.toString() || "Unknown error";
      throw new Error(`Failed to create OAuth token: ${errorMessage}`);
    }

    if (!oauthUrl) throw new Error("Failed to create OAuth token - no URL returned");

    console.log("OAuth URL created:", oauthUrl.toString());

    // 2️⃣ Open browser session
    const browserResult = await openAuthSessionAsync(
      oauthUrl.toString(),
      redirectUri,
    );

    console.log("Browser result type:", browserResult.type);
    console.log("Browser result URL:", browserResult.url);

    if (browserResult.type !== "success") {
      if (browserResult.type === "cancel") {
        throw new Error("Authentication cancelled by user");
      }
      // Check if URL contains error information
      if (browserResult.url) {
        try {
          const url = new URL(browserResult.url);
          const error = url.searchParams.get("error");
          const errorDescription = url.searchParams.get("error_description");
          if (error) {
            throw new Error(
              `OAuth error: ${error}${errorDescription ? ` - ${errorDescription}` : ""}`
            );
          }
        } catch (e) {
          // URL parsing failed, continue with generic error
        }
      }
      throw new Error(`Authentication failed: ${browserResult.type}`);
    }

    // 3️⃣ Extract params from returned URL
    const url = new URL(browserResult.url);
    const secret = url.searchParams.get("secret");
    const userId = url.searchParams.get("userId");
    const error = url.searchParams.get("error");
    const errorDescription = url.searchParams.get("error_description");

    // Check for error in URL params
    if (error) {
      throw new Error(
        `OAuth error in callback: ${error}${errorDescription ? ` - ${errorDescription}` : ""}`
      );
    }

    if (!secret || !userId) {
      console.error("Missing params - secret:", !!secret, "userId:", !!userId);
      console.error("Full URL:", browserResult.url);
      throw new Error("Missing authentication parameters in callback URL");
    }

    // 4️⃣ Create session
    try {
      await account.createSession(userId, secret);
    } catch (error: any) {
      console.error("Session creation error:", error);
      const errorMessage = error?.message || error?.toString() || "Unknown error";
      throw new Error(`Failed to create session: ${errorMessage}`);
    }

    // 5️⃣ Get current session
    const currentSession = await account.getSession("current");

    let avatarUrl = null;

    // 6️⃣ Try to get Google profile photo
    if (currentSession?.providerAccessToken) {
      try {
        const googleRes = await fetch(
          "https://www.googleapis.com/oauth2/v2/userinfo",
          {
            headers: {
              Authorization: `Bearer ${currentSession.providerAccessToken}`,
            },
          },
        );

        const googleUser = await googleRes.json();
        avatarUrl = googleUser.picture || null;
      } catch (err) {
        console.log("Google avatar fetch failed");
      }
    }

    // 7️⃣ Update prefs only if avatar exists
    if (avatarUrl) {
      await account.updatePrefs({ avatar: avatarUrl });
    }

    return true;
  } catch (error: any) {
    console.error("Login error:", error);
    const errorMessage = error?.message || error?.toString() || "Unknown error occurred";
    console.error("Error details:", {
      message: errorMessage,
      stack: error?.stack,
      code: error?.code,
      response: error?.response,
    });
    throw error; // Re-throw to let caller handle it
  }
}
export async function logout() {
  try {
    await account.deleteSession("current");
    return true;
  } catch (error) {
    console.error("Logout error:", error);
    return false;
  }
}
export async function getCurrentUser() {
  try {
    const response = await account.get();

    return {
      ...response,
      avatar:
        response.prefs?.avatar || avatar.getInitials(response.name).toString(),
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}
export async function getLatestProperties(
  _params: Record<string, string | number> = {}
): Promise<Property[]> {
  try {
    const result = await databases.listDocuments(
      config.databaseId!,
      config.propertiesCollectionId!,
      [Query.orderAsc("$createdAt"), Query.limit(5)],
    );
    return result.documents as unknown as Property[];
  } catch (error) {
    console.error(error);
    return [];
  }
}
export async function getProperties({
  filter,
  query,
  limit,
}: {
  filter: string;
  query: string;
  limit?: number;
}): Promise<Property[]> {
  try {
    const buildQuery = [Query.orderDesc("$createdAt")];

    if (filter && filter !== "All")
      buildQuery.push(Query.equal("type", filter));
    if (query) {
      buildQuery.push(Query.or([
        Query.search("name", query),
        Query.search("address", query),
        Query.search("type", query),
      ]));
    }
    if (limit) {
      buildQuery.push(Query.limit(limit));
    }
    const result = await databases.listDocuments(
      config.databaseId!,
      config.propertiesCollectionId!,
      buildQuery,
    );
    return result.documents as unknown as Property[];
  } catch (error) {
    console.error(error);
    return [];
  }
}

export interface PropertyDetail extends Property {
  description?: string;
  type?: string;
  geolocation?: string;
  area?: number;
  bedrooms?: number;
  bathrooms?: number;
  facilities?: string[];
  agent?: string;
  reviews?: string[];
  gallery?: string[];
}

export async function getPropertyById({
  id,
}: {
  id: string;
}): Promise<PropertyDetail | null> {
  try {
    const result = await databases.getDocument(
      config.databaseId!,
      config.propertiesCollectionId!,
      id
    );
    return result as unknown as PropertyDetail;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export interface GalleryImage {
  $id: string;
  image: string;
}

export async function getGalleryImages(
  galleryIds: string[]
): Promise<GalleryImage[]> {
  try {
    if (!galleryIds || galleryIds.length === 0) return [];
    const promises = galleryIds.map((id) =>
      databases.getDocument(
        config.databaseId!,
        config.galleriesCollectionId!,
        id
      )
    );
    const results = await Promise.all(promises);
    return results as unknown as GalleryImage[];
  } catch (error) {
    console.error(error);
    return [];
  }
}

export interface Review {
  $id: string;
  name: string;
  avatar: string;
  review: string;
  rating: number;
}

export async function getReviews(reviewIds: string[]): Promise<Review[]> {
  try {
    if (!reviewIds || reviewIds.length === 0) return [];
    const promises = reviewIds.map((id) =>
      databases.getDocument(
        config.databaseId!,
        config.reviewsCollectionId!,
        id
      )
    );
    const results = await Promise.all(promises);
    return results as unknown as Review[];
  } catch (error) {
    console.error(error);
    return [];
  }
}
