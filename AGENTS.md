# AGENTS.md — ayotrip-mobile-capasitor

@[AyoTrip Multi-Repo Context](../AGENTS.md)

## Aturan Khusus `ayotrip-mobile-capasitor`

- Repo ini adalah **aplikasi mobile khusus end-user (traveler)** berbasis Capacitor 8 + React 19 + TanStack Router/Query/Form.
- **Fokus ketat**: hanya bangun alur pengguna (eksplorasi wisata, detail event, order/pembayaran, riwayat pesanan, favorit, profil, kompas). **Jangan** membuat halaman atau alur admin/provider/master data di sini.
- Alias `@/*` menunjuk ke `./src/*`. Token auth disimpan di `localStorage` via `src/utils/token.ts` dan dikelola interceptor `src/lib/axios.ts`.
- Periksa apakah modul yang disentuh masih memakai mock `localStorage` (`bookingService`, `tripService`, `wishlistService`) atau sudah terhubung ke API `ayotrip-backend` (`authService`, `eventService`).
- Verifikasi setiap perubahan dengan `npm run build` dan `npm run lint`.
