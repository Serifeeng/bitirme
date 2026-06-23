<div align="center">

# ☕ CafeRate

**Kafeni keşfet. Ürünleri karşılaştır. Deneyimini paylaş.**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org)
[![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)

</div>

---

## 📖 Proje Hakkında

**CafeRate**, kullanıcıların şehirlerindeki kafeleri keşfedebileceği, menü ürünlerini karşılaştırabileceği, yorum ve puan bırakabileceği ve sipariş verebileceği modern bir web uygulamasıdır. Bitirme projesi olarak geliştirilmiştir.

### 🎯 Temel Özellikler

| Özellik | Açıklama |
|---|---|
| 🔍 **Arama & Keşfet** | Ürün veya kafe adıyla arama yapın, şehre göre filtreleyin |
| ⭐ **Puan & Yorum** | Kafeler ve ürünler için puan verin, yorum yazın |
| 🛒 **Sipariş** | Kafe menüsünden sipariş oluşturun, ödeme yapın |
| 👤 **Profil** | Sipariş geçmişi, yorumlarınız ve puanlamalarınızı yönetin |
| 🏆 **Sıralama** | En yüksek puanlı kafeleri şehre göre keşfedin |
| 🔐 **Kimlik Doğrulama** | JWT tabanlı güvenli giriş & kayıt sistemi |

---

## 🛠️ Kullanılan Teknolojiler

### Backend
- **Node.js** + **Express.js** — REST API
- **PostgreSQL** — İlişkisel veritabanı
- **JWT** — Token tabanlı kimlik doğrulama
- **bcrypt** — Şifre hashleme
- **dotenv** — Ortam değişkeni yönetimi

### Frontend
- **React 18** — UI kütüphanesi
- **Vite** — Geliştirme & derleme aracı
- **React Router v6** — Sayfa yönlendirme
- **React Hot Toast** — Bildirim sistemi
- **Lucide React** — İkon kütüphanesi
- **Vanilla CSS** — Özel stiller

---

## 🗂️ Proje Yapısı

```
bitirme-projesi/
├── backend/
│   ├── config/
│   │   └── db.js                 # PostgreSQL bağlantı havuzu
│   ├── controllers/
│   │   ├── cafeCtrl.js           # Kafe işlemleri
│   │   ├── categoryCtrl.js       # Kategori işlemleri
│   │   ├── commentCtrl.js        # Yorum CRUD
│   │   ├── likeCtrl.js           # Beğeni işlemleri
│   │   ├── orderCtrl.js          # Sipariş işlemleri
│   │   ├── productCtrl.js        # Ürün işlemleri
│   │   ├── ratingCtrl.js         # Puanlama CRUD
│   │   ├── statsCtrl.js          # Genel istatistikler
│   │   └── userCtrl.js           # Kullanıcı & kimlik doğrulama
│   ├── middleware/
│   │   └── auth.js               # JWT doğrulama middleware
│   ├── routes/
│   │   ├── cafes.js
│   │   ├── categories.js
│   │   ├── comments.js
│   │   ├── likes.js
│   │   ├── orders.js
│   │   ├── products.js
│   │   ├── ratings.js
│   │   ├── stats.js
│   │   └── users.js
│   ├── .env.example              # Ortam değişkeni şablonu
│   ├── server.js                 # Uygulama giriş noktası
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── images/               # Kafe logoları & ürün görselleri
    ├── src/
    │   ├── components/
    │   │   ├── ConfirmModal.jsx  # Özel onay modalı
    │   │   ├── Features.jsx
    │   │   ├── Footer.jsx
    │   │   ├── Hero.jsx          # Ana sayfa hero & istatistikler
    │   │   ├── Navbar.jsx
    │   │   └── PaymentModal.jsx  # Ödeme modalı
    │   ├── context/
    │   │   ├── AuthContext.jsx   # Kimlik doğrulama state'i
    │   │   ├── CartContext.jsx   # Sepet state'i
    │   │   └── CityContext.jsx   # Şehir filtresi state'i
    │   ├── pages/
    │   │   ├── CafeDetail.jsx    # Kafe detay + yorum + sipariş
    │   │   ├── CafesList.jsx     # Kafe listeleme & filtreleme
    │   │   ├── Cart.jsx          # Sepet yönetimi
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Profile.jsx       # Kullanıcı profili & geçmiş
    │   │   └── Register.jsx
    │   ├── utils/
    │   │   └── avatarHelper.js   # Avatar renk & baş harf üretici
    │   ├── App.jsx
    │   └── main.jsx
    ├── vite.config.js
    └── package.json
```

---

## 🚀 Kurulum & Çalıştırma

### Gereksinimler
- [Node.js](https://nodejs.org) v18 veya üzeri
- [PostgreSQL](https://postgresql.org) v13 veya üzeri

### 1. Repoyu Klonla

```bash
git clone https://github.com/Serifeeng/bitirme.git
cd bitirme
```

### 2. Backend Kurulumu

```bash
cd backend
npm install
```

`.env` dosyasını oluştur (`.env.example` dosyasını kopyala):

```bash
cp .env.example .env
```

`.env` dosyasını düzenle:

```env
PORT=5000
PG_HOST=127.0.0.1
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=your_password
PG_DATABASE=cafe_app
JWT_SECRET=your_super_secret_key
```

### 3. Veritabanını Oluştur

PostgreSQL'de `cafe_app` adında bir veritabanı oluşturun ve gerekli tabloları migrate edin:

```bash
# Gerekli tablolar: users, cafes, products, categories,
#                   ratings, comments, likes, orders, order_items
```

### 4. Frontend Kurulumu

```bash
cd ../frontend
npm install
```

### 5. Uygulamayı Başlat

Backend (terminal 1):
```bash
cd backend
npm run dev
# → http://localhost:5000
```

Frontend (terminal 2):
```bash
cd frontend
npm run dev
# → http://localhost:5173
```

---

## 🔌 API Endpointleri

### 👤 Kullanıcılar `/api/users`
| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| `POST` | `/register` | Kayıt ol | ❌ |
| `POST` | `/login` | Giriş yap | ❌ |
| `GET` | `/profile` | Profil bilgileri | ✅ |
| `PUT` | `/profile` | Profili güncelle | ✅ |
| `PUT` | `/change-password` | Şifre değiştir | ✅ |

### ☕ Kafeler `/api/cafes`
| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| `GET` | `/` | Tüm kafeler (arama & şehir filtresi) | ❌ |
| `GET` | `/:id` | Kafe detay + ürünler | ❌ |

### ⭐ Puanlamalar `/api/ratings`
| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| `GET` | `/product/:pro_id/summary` | Ürün puan özeti | ❌ |
| `GET` | `/cafe/:cafe_id/summary` | Kafe puan özeti | ❌ |
| `POST` | `/` | Puan ekle | ✅ |
| `PUT` | `/` | Puan güncelle | ✅ |
| `DELETE` | `/:rate_id` | Puan sil | ✅ |

### 💬 Yorumlar `/api/comments`
| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| `GET` | `/cafe/:cafe_id` | Kafe yorumları | ❌ |
| `GET` | `/:pro_id` | Ürün yorumları | ❌ |
| `POST` | `/` | Yorum ekle | ✅ |
| `DELETE` | `/:com_id` | Yorum sil | ✅ |

### 🛒 Siparişler `/api/orders`
| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| `POST` | `/` | Sipariş oluştur | ✅ |
| `GET` | `/` | Siparişlerimi getir | ✅ |

---

## 📸 Ekran Görüntüleri

> Ana Sayfa — En yüksek puanlı kafeler & istatistikler
>
> Kafeler — Şehir & puan filtreli listeleme
>
> Kafe Detay — Menü, yorumlar, puanlama & sipariş modu
>
> Profil — Sipariş geçmişi, yorumlar, puanlamalar & ayarlar

---

## ✨ Öne Çıkan Mimari Kararlar

- **Transaction güvenliği:** Sipariş oluşturma `BEGIN / COMMIT / ROLLBACK` ile korunur
- **Route sıralaması:** Express'te `/cafe/:cafe_id` route'u `/:pro_id`'den önce tanımlanarak parametre çakışması önlendi
- **Statik dosya servisi:** Backend, `frontend/public/images` klasörünü `/images` path'inden serve eder
- **JWT 7 günlük ömür:** Kullanıcı deneyimini bozmadan güvenli oturum
- **Çoklu kafe koruması:** Sepette farklı kafeden ürün eklenmeye çalışıldığında uyarı mekanizması

---

## 👩‍💻 Geliştirici

**Şerife Enginar** — [@Serifeeng](https://github.com/Serifeeng)

---

<div align="center">

⭐ Projeyi beğendiyseniz yıldız vermeyi unutmayın!

</div>
