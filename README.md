# AR Full-Stack – Laravel API + Vue CRUD + React/Inertia Landing

> Monorepo untuk aplikasi produk sederhana: **Laravel API** (Sanctum cookie-based) + **Vue 2** (CRUD di `/produk`) + **React (Inertia)** untuk halaman landing & autentikasi. Disajikan lewat **Nginx** dan dikelola dengan **Docker Compose** + **PostgreSQL**.

---

## ✨ Fitur Utama

* **Backend (Laravel)**

  * API Produk (CRUD) + search, filter kategori, sort.
  * CSV **import / export / template**.
  * Autentikasi **Sanctum** (cookie-based, SPA friendly).
  * Middleware + CORS sudah disetel untuk SPA.
* **Frontend A (Vue 2) – path `/produk`**

  * Form tambah/edit, tabel dengan pencarian, filter kategori, sort.
  * Import CSV (3 mode), export CSV.
  * Tanpa Axios (native `fetch`), Tailwind look & feel.
* **Frontend B (React + Inertia) – path `/landing`**

  * Landing cepat (tanpa full page reload).
  * **Login / Register / Logout** (Inertia, tanpa Axios).
  * Menampilkan sample data produk (fetch dari `/api/produk`).
* **Infra**

  * Nginx reverse proxy: **Laravel di root (`/`)**, **Vue build di `/produk`**, API tetap `/api`.
  * Docker Compose: PHP-FPM + Nginx + PostgreSQL.

---

## 🗺️ Arsitektur Singkat

```
[Browser]
   │
   ├── http://localhost/                 → Nginx → Laravel (app)  → PostgreSQL
   ├── http://localhost/landing          → Inertia React pages
   ├── http://localhost/produk           → Vue build (dist/)
   └── http://localhost/api/*            → Laravel API (Sanctum cookie-based)
```

---

## 📁 Struktur Repo

```
.
├─ belajar-laravel/           # Laravel app (API + Inertia landing + auth)
│  ├─ app/
│  ├─ config/
│  ├─ public/
│  ├─ resources/
│  │  └─ js/
│  │     ├─ pages/
│  │     │  ├─ Landing.tsx   # Landing + header (Login/Register/Logout)
│  │     │  └─ auth/         # Inertia auth pages (login/register/...)
│  │     └─ lib/
│  │        └─ api.js        # helper fetch (csrf & cookie-aware)
│  └─ routes/
│     ├─ api.php             # API routes (produk, auth REST endpoints)
│     └─ web.php             # Inertia pages (/landing, /login, /register, /logout)
│
├─ vue-frontend/              # Vue 2 CRUD (dibuild & disajikan di /produk)
│  ├─ src/
│  │  ├─ App.vue              # navbar & wrapper
│  │  └─ components/
│  │     └─ ProdukList.vue   # CRUD + search/filter/sort + import/export CSV
│  └─ vue.config.js          # publicPath=/produk, dev proxy → Laravel
│
├─ nginx/                     # Nginx config (root → Laravel, /produk → Vue build)
├─ docker-services/           # docker-compose.yml & tooling
└─ README.md
```

---

## 🚀 Quick Start (Docker)

> **Prasyarat**: Docker & Docker Compose terinstal.

```bash
# dari root repo
docker compose -f docker-services/docker-compose.yml up -d --build

# migrasi database & cache laravel (opsional)
docker compose exec app php artisan key:generate
docker compose exec app php artisan migrate
docker compose exec app php artisan optimize:clear
```

**URL Penting**

* Landing (Inertia): `http://localhost/landing`
* Vue CRUD: `http://localhost/produk`
* API sample: `http://localhost/api/halo`

> Jika Landing/CRUD tampil tapi login gagal → lihat bagian **Troubleshooting** (CSRF/Sanctum, CORS, cookie, dll).

---

## ⚙️ Konfigurasi Penting (Laravel)

### Sanctum & CSRF (cookie-based SPA)

* **Middleware** (contoh di `app/Http/Kernel.php` – group `api`):

  * `\Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,`
  * `\Illuminate\Routing\Middleware\SubstituteBindings::class,` (default)

* **CORS** (`config/cors.php`) – asal sama host/port yang dipakai Frontend.

* **Share props Inertia** (`app/Http/Middleware/HandleInertiaRequests.php`):

  * Bagikan `auth.user` & flash messages supaya header bisa tampil login/logout.

### Migrasi + Sanctum

```bash
docker compose exec app php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
docker compose exec app php artisan migrate
```

> Jika dapat error `personal_access_tokens` tidak ada → jalankan migrate di atas.

---

## 🔐 Autentikasi

* **Register**: `POST /register` → login otomatis (session cookie).
* **Login**: `POST /login`
* **Me**: `GET /me` (butuh `auth:sanctum`)
* **Logout**: `POST /logout`

> **CSRF**: Untuk request `POST/PUT/PATCH/DELETE`, mintalah cookie CSRF dulu lewat `GET /sanctum/csrf-cookie`.
> *Helper* `resources/js/lib/api.js` sudah otomatis lakukan ini.

---

## 📦 API Produk

**Resource**: `/api/produk`

### Endpoints

* `GET /api/produk`
  Query:

  * `q`: cari di `nama`/`deskripsi`/`kategori`
  * `kategori`: filter
  * `sort`: `asc|desc` (default `desc`)
* `GET /api/produk/{id}`
* `POST /api/produk` *(auth diperlukan)*
* `PUT /api/produk/{id}` *(auth diperlukan)*
* `DELETE /api/produk/{id}` *(auth diperlukan)*

**Tambahan**:

* `GET /api/produk/export` → unduh CSV
* `GET /api/produk/template` → contoh CSV
* `POST /api/produk/import?mode=insert-id|update-id|upsert-id` → unggah CSV
* `GET /api/produk/kategori` → daftar kategori unik

### Skema Data (contoh)

```json
{
  "id": 1,
  "nama": "Kaos",
  "deskripsi": "Merah",
  "kategori": "Fashion",
  "harga": 15000,
  "created_at": "2025-08-26T01:23:45Z",
  "updated_at": "2025-08-26T01:23:45Z"
}
```

### CSV Spec

Kolom yang didukung (header):

```
id,nama,deskripsi,harga,kategori
```

* **Mode `insert-id`**: Insert saja (id ikut CSV jika ada, abaikan konflik).
* **Mode `update-id`**: Update baris yang id-nya ada; baris id baru → **skip**.
* **Mode `upsert-id`**: Insert jika baris belum ada, update jika id sudah ada.

Respons contoh:

```json
{ "status":"ok", "mode":"insert-id", "insert":10, "update":0, "skip":0 }
```

---

## 🖼️ Frontend – Vue 2 (CRUD di `/produk`)

* Kode utama: `vue-frontend/src/components/ProdukList.vue`
* Fitur:

  * Tambah/ubah/hapus produk.
  * Pencarian, filter kategori, sort.
  * Import CSV (3 mode), export CSV, unduh template.
  * Tanpa Axios (pakai `fetch`), class Tailwind sederhana.

**Dev (opsional, lokal tanpa Docker)**

```bash
cd vue-frontend
npm ci
npm run serve
# dev server di :8080, proxy /api → http://localhost (lihat vue.config.js)
```

**Build (untuk Nginx /produk)**

```bash
cd vue-frontend
npm ci
npm run build
# output: vue-frontend/dist → disajikan Nginx di /produk
```

> `vue.config.js` sudah set `publicPath: '/produk/'` dan proxy dev untuk `/api` & `/sanctum`.

---

## 🧭 Frontend – React (Inertia) Landing

* Halaman: `belajar-laravel/resources/js/pages/Landing.tsx`
* Header: tombol **Login / Register** saat belum login, **Logout** saat sudah login.
* Interaksi:

  * Tombol `Login`/`Register` pakai `<Link href="/login">` & `<Link href="/register">`.
  * Tombol `Logout` panggil `useForm().post('/logout')`.
  * Produk pratinjau: `fetch('/api/produk')` (read-only).

> Inertia membutuhkan respons valid (bukan JSON biasa) saat request Inertia.
> Page React/TSX disajikan oleh route **web** (bukan route **api**).

---

## 🧪 Perintah Berguna

```bash
# laravel
docker compose exec app php artisan tinker
docker compose exec app php artisan migrate:fresh --seed
docker compose exec app php -l app/Http/Kernel.php
docker compose exec app php artisan optimize:clear

# database (psql)
docker compose exec db psql -U postgres -d app

# vue build ulang
cd vue-frontend && npm ci && npm run build
```

### Membuat user dev (opsional)

```bash
docker compose exec app php artisan tinker
>>> $u = \App\Models\User::firstOrCreate(
...   ['email' => 'dev@example.com'],
...   ['name' => 'Dev', 'password' => bcrypt('secret123')]
... );
```

---

## 🧑‍💻 Development Workflow

1. Jalankan stack:
   `docker compose -f docker-services/docker-compose.yml up -d --build`
2. Instal & migrate Laravel (sekali):
   `docker compose exec app composer install` (jika diperlukan)
   `docker compose exec app php artisan migrate`
3. Build Vue jika ada perubahan UI:
   `cd vue-frontend && npm run build`
4. Buka:

   * Landing/Inertia: `http://localhost/landing`
   * CRUD/Vue: `http://localhost/produk`
   * API: `http://localhost/api/*`

---

## 🛠️ Troubleshooting

**1) 404 /landing atau /login (Inertia)**

* Pastikan route **web** untuk Inertia terdaftar, *bukan* di `routes/api.php`.
* Jangan balas JSON biasa untuk request Inertia; gunakan `Inertia::render()` / redirect.

**2) “All Inertia requests must receive a valid Inertia response…”**

* Ini muncul kalau Inertia mengharapkan komponen tapi backend membalas JSON.
  Solusi: kembalikan `Inertia::render('NamaHalaman', [...])` atau redirect Inertia.

**3) Method Not Allowed (POST /register hanya GET/HEAD)**

* Cek `routes/web.php`: pastikan `Route::post('/register', ...)` ada.
* Jangan menimpa route register dengan GET.

**4) 419 / CSRF Token Mismatch saat login/register**

* Pastikan frontend memanggil `GET /sanctum/csrf-cookie` sebelum request POST.
  `resources/js/lib/api.js` sudah handle ini otomatis.

**5) Cookie tidak terkirim / session tidak jalan**

* Pastikan domain & port **satu origin** (misal semuanya `localhost`).
* Cek `SESSION_DOMAIN`, `SANCTUM_STATEFUL_DOMAINS` (bisa dikosongkan untuk localhost).

**6) Tabel `personal_access_tokens` tidak ada**

* Jalankan:

  ```bash
  docker compose exec app php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
  docker compose exec app php artisan migrate
  ```

**7) CRLF / LF warnings saat `git add`**

* Tambahkan `.gitattributes` (lihat bagian di bawah) lalu **renormalize**:

  ```bash
  git add --renormalize .
  git commit -m "chore: normalize line endings"
  ```

---

## 🔧 `.gitattributes` (disarankan)

Di root repo:

```gitattributes
* text=auto

# force LF untuk source code lintas OS
*.php  text eol=lf
*.js   text eol=lf
*.ts   text eol=lf
*.tsx  text eol=lf
*.vue  text eol=lf
*.css  text eol=lf
*.scss text eol=lf
*.json text eol=lf
*.yml  text eol=lf
*.yaml text eol=lf
Dockerfile text eol=lf
*.sh   text eol=lf

# Windows script tetap CRLF
*.bat  text eol=crlf
*.cmd  text eol=crlf
```

Lalu:

```bash
git add --renormalize .
git commit -m "chore: normalize line endings (LF/CRLF)"
git push
```

---

## 🧾 Lisensi

Pilih sesuai kebutuhan (contoh **MIT**):

```
MIT License © 2025 AR Products
```

---

## 🤝 Kontribusi

1. Fork & clone repo ini.
2. Buat branch fitur: `git checkout -b feat/nama-fitur`.
3. Commit kecil-kecil & jelas: `git commit -m "feat: ..."`.
4. Buat PR ke `main` beserta deskripsi perubahan.

---

## 📌 Catatan

* **Jangan inisialisasi Git di subfolder** (mis. `vue-frontend/.git`). Repo ini monorepo – gunakan Git di root saja.
* Saat develop **Vue** terpisah (`npm run serve`), gunakan proxy di `vue.config.js` agar request `/api` & `/sanctum` tetap ke Laravel.
