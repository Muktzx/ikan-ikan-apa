# Panduan Build Aplikasi Android Offline (.apk) — Sungai Cozy Aquarium

Aplikasi ini sudah disiapkan menggunakan **Capacitor** sehingga seluruh game, **49 sprite ikan**, **16 karakter & hewan desa**, **latar panorama**, suara, dan **Mod Studio** terbungkus langsung di dalam **1 file `.apk` yang berjalan 100% offline di HP Android**.

## Cara 1: Paling Praktis (Tanpa Install Android Studio di PC!)
1. Upload folder proyek `ikaniig` ini ke repository **GitHub**.
2. Buka tab **Actions** di repository GitHub tersebut.
3. Jalankan workflow **Build Android APK (Offline)** (otomatis jalan saat push ke `main`/`master`, atau klik **Run workflow**).
4. Setelah selesai (~3 menit), download artifact **`Sungai-Cozy-Aquarium-APK`**.
5. Kirim file `app-debug.apk` ke HP Android kamu lalu install. Selesai! **100% offline!**

## Cara 2: Build Lokal di PC (Jika Punya Android Studio)
1. Install dependensi:
   ```bash
   npm install
   ```
2. Salin game ke folder `www/`:
   ```bash
   npm run build:www
   ```
3. Buat project Android (sekali saja):
   ```bash
   npx cap add android
   ```
4. Sinkronkan setiap ada perubahan game/mod:
   ```bash
   npx cap sync android
   ```
5. Buka di Android Studio untuk build APK:
   ```bash
   npx cap open android
   ```
   Di Android Studio: klik **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## Cara 3: Langsung Install via PWA (Tanpa File APK)
- Double-click `Buka Aplikasi.bat` di PC, lalu buka alamat **`HP URL`** yang muncul di Chrome/Safari HP (satu WiFi) dan pilih **Tambahkan ke Layar Utama (Add to Home Screen)**. Setelah ter-cache, game juga langsung jalan **offline**!
