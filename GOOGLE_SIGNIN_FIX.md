# Google Sign-In Fix for Production APK

## Issue Identified

1. ✅ **Fixed**: Package name now consistently set to `com.vishaljangid786.restate` in both `app.json` and `lib/appwrite.ts`

## Main Issue: SHA Fingerprints

When you build a production APK, it's signed with a **different keystore** than your debug build. Google OAuth requires the **SHA-1** and **SHA-256** fingerprints of your production keystore to be registered in Google Cloud Console.

## Steps to Fix

### Step 1: Get Your Production SHA Fingerprints

#### Option A: If you built with EAS Build

1. Go to your [EAS Build dashboard](https://expo.dev/accounts/[your-account]/projects/real-state/builds)
2. Find your latest production build
3. Download the keystore or get the SHA fingerprints from the build details
4. Alternatively, run:
   ```bash
   eas credentials
   ```
   Select your Android production credentials and view the keystore info

#### Option B: If you have the keystore file

```bash
keytool -list -v -keystore your-release-key.keystore -alias your-key-alias
```

#### Option C: Get from existing APK

```bash
keytool -printcert -jarfile your-app.apk
```

### Step 2: Register SHA Fingerprints in Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (or create one)
3. Navigate to **APIs & Services** > **Credentials**
4. Find your **OAuth 2.0 Client ID** for Android
5. Click **Edit**
6. Add your **SHA-1** and **SHA-256** fingerprints from Step 1
7. Make sure the **Package name** is: `com.vishaljangid786.restate`
8. Save the changes

### Step 3: Configure Appwrite

1. Go to your [Appwrite Console](https://cloud.appwrite.io/)
2. Navigate to your project: **ReState**
3. Go to **Auth** > **Settings**
4. Under **Platforms**, ensure Android platform is configured with:
   - **Package name**: `com.vishaljangid786.restate`
   - **SHA-1 fingerprint**: (your production SHA-1)
   - **SHA-256 fingerprint**: (your production SHA-256)

### Step 4: Verify Redirect URI

The redirect URI should be: `restate://` (based on your scheme in app.json)

Make sure this is configured in:
- **Appwrite**: Auth > Settings > Redirect URLs
- **Google Cloud Console**: OAuth 2.0 Client ID > Authorized redirect URIs

### Step 5: Rebuild Your APK

After updating the fingerprints:

```bash
eas build --platform android --profile production
```

## Quick Check Commands

### Verify package name consistency:
```bash
grep -r "com.vishaljangid786" app.json lib/appwrite.ts
```

### Check if SHA fingerprints are needed:
- Development builds use debug keystore (works automatically)
- Production builds need production keystore fingerprints registered

## Common Issues

1. **"10: Error" or "DEVELOPER_ERROR"**: SHA fingerprints not registered
2. **"Network error"**: Check internet connection and Appwrite endpoint
3. **"Invalid redirect URI"**: Verify redirect URI matches in both Appwrite and Google Console

## Testing

After fixing:
1. Build a new production APK
2. Install on a device
3. Test Google sign-in
4. Check logs: `adb logcat | grep -i "oauth\|google\|appwrite"`
