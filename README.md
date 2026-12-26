# Panduan Deploy Portofolio ke Firebase Hosting

Dokumentasi langkah-langkah untuk mendeploy pembaruan aplikasi portofolio pribadi ke Firebase Hosting [1.1.2].

## Prasyarat
Pastikan Anda sudah menginstal **Node.js** di komputer Anda.

## Langkah-Langkah Deploy

### 1. Instal Firebase CLI secara Global
Jalankan perintah ini di terminal untuk menginstal Firebase CLI agar bisa diakses di direktori mana saja [1.1.2]:
```bash
npm install -g firebase-tools
```
### 2. Login ke Akun Firebase
Jalankan perintah berikut untuk login ke akun Firebase Anda:
```bash
firebase login / firebase logout
```
### 3. Build Aplikasi
Jalankan perintah ini untuk melakukan build aplikasi portofolio Anda:
```bash
npm run build
```
### 4. Inisiasi Projek dan Pilih Project 
Jalankan perintah ini untuk melakukan deploy aplikasi portofolio Anda ke Firebase Hosting dan ubah folder public menjadi dist pada file firebase.json:
```bash
firebase init

firebase use portofolio-personal-2025
```
### 5. Jalankan uji coba di lokal
```bash
firebase emulators:start
```
### 6. Jalankan Deploy dengan komen
```bash
firebase deploy --only hosting -m "Pesan untuk perubahan yang dilakukan"
```