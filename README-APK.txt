RENRENGOALS — ANDROID APK BUILD

This project packages the RENRENGOALS web app as an Android app using Capacitor.
It builds a DEBUG APK through GitHub Actions. It is not a signed Play Store release.

HOW TO BUILD USING GITHUB (PHONE-FRIENDLY)
1. Create a NEW public or private GitHub repository named RENRENGOALS-APK.
2. Upload all files and folders from this ZIP to the repository root.
   IMPORTANT: Include the hidden .github/workflows/build-apk.yml file.
   If the GitHub mobile website hides dot-folders during upload, use GitHub's
   "Add file > Create new file" and create the workflow path manually:
   .github/workflows/build-apk.yml
   Then paste the workflow content from this project.
3. Commit the files to the main branch.
4. Open the repository's Actions tab.
5. Select "Build RENRENGOALS APK" and wait for the run to finish with a green check.
6. Open the completed workflow run, scroll to Artifacts, and download RENRENGOALS-APK.
7. Extract the downloaded artifact ZIP to get app-debug.apk.
8. Open app-debug.apk on your Android phone and allow installation from that source if Android asks.

NOTES
- The APK uses local browser/WebView storage on that phone. It does not sync savings
  records to GitHub or another device.
- This is a debug APK for personal testing. A signed release APK/AAB requires a signing key.
- Keep the PWA hosted on GitHub Pages separately if you also want the web version.
- Never upload signing passwords or private keys to a public repository.
