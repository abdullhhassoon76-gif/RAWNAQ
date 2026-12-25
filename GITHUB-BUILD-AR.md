# RAWNAQ 12.0 — GitHub APK Build

1. Create a new GitHub repository.
2. Extract this ZIP and upload the **contents** of this folder to the repository root (the `.github` folder must also be included).
3. Open **Actions** → **Build RAWNAQ APK** → **Run workflow**.
4. When the workflow finishes successfully, open the run and download the `RAWNAQ-12.0` artifact.
5. Extract the downloaded artifact to get `RAWNAQ-12.0.apk`.

Package: `com.rawnaq.gallery`
Build type: Debug APK (for testing; not a Play Store release).

The APK is not included in this ZIP. GitHub Actions must run to compile it.
