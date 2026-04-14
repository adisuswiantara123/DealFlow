# 🚀 DealFlow — Modern CRM & Sales Pipeline

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-14+-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

**DealFlow** adalah platform CRM (*Customer Relationship Management*) modern yang dirancang untuk membantu tim sales mengelola kontak, perusahaan, dan pipeline penjualan dengan lebih efisien. Dengan interface yang intuitif dan fitur Kanban board, setiap deal dapat dipantau dari tahap awal hingga closing.

---

## ✨ Fitur Utama

- 🔐 **Secure Authentication** — Sistem login & register yang aman menggunakan JWT dan hashing bcrypt.
- 🏢 **Company Directory** — Manajemen database perusahaan secara terpusat.
- 👤 **Contact Hub** — Pengelolaan data kontak pelanggan yang terintegrasi dengan data perusahaan.
- 💰 **Opportunity Tracking** — Pantau setiap deal, nilai transaksi, dan target closing date.
- 🎯 **Visual Kanban Board** — Atur pipeline penjualan dengan fitur *drag & drop* (Lead → Contacted → Negotiation → Won → Lost).
- 📊 **Insightful Dashboard** — Ringkasan data statistik real-time untuk membantu pengambilan keputusan.
- 📱 **Fully Responsive** — Akses lancar dari perangkat mobile maupun desktop.
- 📄 **Advanced Data Management** — Mendukung pencarian, filter, dan pagination yang cepat.

---

## 🛠 Tech Stack

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Vanilla CSS (Modern Custom Properties)
- **Icons:** Lucide React
- **Drag & Drop:** @hello-pangea/dnd

### Backend
- **Runtime:** Node.js (Express.js)
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Auth:** JSON Web Token (JWT) & bcrypt

---

## 📦 Panduan Instalasi

Ikuti langkah-langkah di bawah ini untuk menjalankan project di lingkungan lokal Anda.

### 1. Clone Repository
```bash
git clone https://github.com/adisuswiantara123/DealFlow.git
cd DealFlow
```

### 2. Konfigurasi Backend
```bash
cd backend
npm install

# Buat file .env dan sesuaikan dengan database Anda:
# DATABASE_URL="postgresql://username:password@localhost:5432/dealflow_db"

# Jalankan migrasi database
npx prisma migrate dev --name init

# (Opsional) Jalankan seed data untuk testing
npx prisma db seed
```

### 3. Konfigurasi Frontend
```bash
cd ../frontend
npm install

# Buat file .env.local
# NEXT_PUBLIC_API_URL="http://localhost:5000/api"
```

---

## 🚀 Cara Menjalankan

Buka dua terminal terpisah:

**Terminal 1: Backend**
```bash
cd backend
npm run dev
```

**Terminal 2: Frontend**
```bash
cd frontend
npm run dev
```

Aplikasi dapat diakses di: `http://localhost:3000`

---

## 📁 Struktur Folder

```text
DealFlow/
├── backend/            # Express.js API & Prisma
│   ├── prisma/         # Database schema & migrations
│   └── src/            # Logic (Controllers, Services, Routes)
├── frontend/           # Next.js Application
│   ├── src/app/        # Pages & Layouts
│   ├── src/lib/        # Utils & API client
│   └── src/types/      # TypeScript interfaces
└── README.md
```

---

## 🔒 Akun Demo (Default Seed)

| Role | Email | Password |
|------|-------|----------|
| **Administrator** | `admin@dealflow.com` | `admin123` |
| **Sales User** | `user@dealflow.com` | `user123` |

---

## 👤 Developer

**Adi Suswiantara**
- GitHub: [@adisuswiantara123](https://github.com/adisuswiantara123)

---

## 📝 Lisensi

Project ini dibuat sebagai bagian dari portfolio pengembangan aplikasi full-stack. Bebas digunakan untuk referensi belajar.

---
*Developed with ❤️ by Adi Suswiantara*
