# Fixing 400 Error in Production APK Google Sign-In

## What I've Fixed

1. ✅ **Enhanced Error Handling** - Now shows actual error messages instead of generic "login failed"
2. ✅ **Better Logging** - Added console logs to track the OAuth flow
3. ✅ **Error Detection** - Checks for error parameters in OAuth callback URL

## Common Causes of 400 Error

### 1. Redirect URI Mismatch (Most Common)

The redirect URI must match exactly what's configured in:
- **Appwrite Console** → Auth → Settings → Platforms → Android → Redirect URLs
- **Google Cloud Console** → OAuth 2.0 Client → Authorized redirect URIs

**Your current redirect URI format:**
- Scheme: `restate://`
- Full redirect URI: `restate:///` (from `Linking.createURL("/")`)

### 2. Appwrite Platform Configuration

In your Appwrite Console, make sure:

1. Go to **Auth** → **Settings** → **Platforms**
2. Find or add Android platform with:
   - **Package name**: `com.vishaljangid786.restate`
   - **Redirect URLs**: Add `restate:///` (with trailing slash)
   - **SHA-1 fingerprint**: Your production SHA-1
   - **SHA-256 fingerprint**: Your production SHA-256

### 3. Google Cloud Console Configuration

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** → **Credentials**
3. Find your **OAuth 2.0 Client ID** for Android
4. Ensure:
   - **Package name**: `com.vishaljangid786.restate`
   - **SHA-1 fingerprint**: Your production SHA-1
   - **SHA-256 fingerprint**: Your production SHA-256
5. Under **Authorized redirect URIs**, add:
   - `restate:///`
   - Or whatever Appwrite expects (check Appwrite docs)

## Testing Steps

1. **Build a new APK** with the improved error handling:
   ```bash
   eas build --platform android --profile production
   ```

2. **Install and test** - The error messages will now show the actual problem

3. **Check logs** - Connect device and run:
   ```bash
   adb logcat | grep -i "oauth\|google\|appwrite\|restate"
   ```

4. **Look for these specific errors:**
   - `redirect_uri_mismatch` - Redirect URI not registered
   - `invalid_client` - Client ID/Secret issue
   - `access_denied` - User cancelled or permissions issue
   - `invalid_grant` - Token expired or invalid

## What the New Error Handling Shows

The improved code will now display:
- Exact error message from OAuth provider
- Error description if available
- Which step failed (token creation, browser session, session creation)
- Full callback URL for debugging

## Next Steps

1. **Rebuild APK** with the updated code
2. **Test login** - You'll see the actual error message
3. **Check Appwrite Console** - Verify redirect URI is registered
4. **Check Google Cloud Console** - Verify OAuth client configuration
5. **Share the error message** - The new error handling will tell us exactly what's wrong

## Quick Checklist

- [ ] Redirect URI `restate:///` added to Appwrite Platform settings
- [ ] Package name `com.vishaljangid786.restate` matches in all places
- [ ] Production SHA-1 and SHA-256 fingerprints registered in Google Cloud Console
- [ ] Production SHA-1 and SHA-256 fingerprints registered in Appwrite
- [ ] OAuth 2.0 Client ID configured correctly in Google Cloud Console
- [ ] Rebuilt APK with new error handling code
- [ ] Tested and captured actual error message
