# GATRA NETWORK — Gatradiksa 2026/2027

Fondasi aplikasi web statis dengan Firebase Authentication dan Cloud Firestore.

## Status
Ini adalah **starter project**, bukan aplikasi produksi yang seluruh modulnya sudah selesai. Dashboard navigasi dan login dasar disiapkan; modul data, pembayaran, kehadiran, unggahan, audit log, dan pengujian akses per wali/santri masih perlu implementasi serta pengujian sebelum dipakai.

## Konfigurasi Firebase
1. Buka `firebase-config.js`.
2. Ganti placeholder dengan konfigurasi Web App dari Firebase Console.
3. Authentication harus mengaktifkan Email/Password.
4. Deploy `firestore.rules` melalui tab Rules di Firestore.
5. Buat dokumen `users/{UID}` secara administratif untuk setiap akun. Contoh:

```json
{
  "displayName": "Admin Utama",
  "role": "super_admin",
  "active": true,
  "permissions": {}
}
```

Jangan buat akun wali/santri sebelum rules khusus kepemilikan data mereka selesai. Rules starter ini belum memberikan akses wali/santri ke data keuangan dan belum mengimplementasikan relasi orang tua-anak.

## Menjalankan
Karena memakai ES modules, jalankan melalui static web server atau hosting HTTPS (misalnya Cloudflare Pages), bukan membuka `index.html` sebagai `file://`.

## Batasan paket gratis
Firebase Spark dan Cloudflare Free memiliki kuota dan batas layanan. Tidak ada jaminan gratis tanpa batas atau selamanya. Jangan mengaktifkan billing tanpa persetujuan pemilik proyek.
