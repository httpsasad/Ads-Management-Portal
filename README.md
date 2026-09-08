# 🚀 AdsPortal Enterprise — Multi-Platform Ads Management Portal

> A high-performance, enterprise-grade multi-platform ad campaign management portal for **Meta (Facebook/Instagram)**, **Google Ads**, and **TikTok Ads**. Built with **Next.js 14**, **TypeScript**, **Express**, **Prisma ORM**, **PostgreSQL**, **BullMQ**, and **AES-256-GCM Encryption**.

---

## 🌟 Key Features

- 🎯 **Unified Campaign Creator**: Launch campaigns simultaneously across Meta, Google, and TikTok with standard canonical payloads.
- 🔐 **OAuth 2.0 & AES-256 Token Encryption**: Secure client access tokens stored in PostgreSQL with military-grade AES-256-GCM encryption.
- ⚡ **Automated Rules & ROAS Engine**: Define automated rules to auto-pause low-performing ads (e.g. CPC > $5.00) or boost high-performing campaigns (e.g. ROAS > 4.0x).
- 📊 **Bulk CSV Importer & BullMQ Worker Queue**: Upload multi-campaign CSV spreadsheets and process async launches cleanly with distributed Redis background queues.
- ✨ **AI Creative Copywriter**: Integrated AI helper to generate high-converting ad headlines and body text.
- 📱 **Fully Responsive Modern UI**: Sleek dark/light dynamic glassmorphism UI optimized for mobile, tablet, and desktop views.
- ⚡ **1-Click Local Runner**: Instant start with `run` script launching both Backend & Frontend concurrently.

---

## 🛠️ Tech Stack

### **Frontend**
- **Framework**: Next.js 14 (App Router)
- **UI Library**: React 18, Tailwind CSS, Lucide Icons
- **Language**: TypeScript

### **Backend**
- **Framework**: Node.js & Express.js
- **Database ORM**: Prisma ORM with PostgreSQL
- **Queue System**: BullMQ & Redis
- **Security**: AES-256-GCM Encryption, JWT Authentication
- **Adapters**: Modular Canonical Platform Adapters (Meta Graph API, Google Ads API v16, TikTok Business API)

---

## 📁 Project Architecture

```
Ads-Management-Portal/
├── frontend/                 # Next.js 14 Web Application
│   ├── src/
│   │   ├── app/              # Next.js Pages & Layouts
│   │   └── components/       # UI Components (CSV Importer, Preview, Modals)
│   ├── next.config.js        # API Proxy & Rewrites Configuration
│   └── package.json
├── backend/                  # Express REST API Server
│   ├── src/
│   │   ├── adapters/         # Meta, Google & TikTok API Canonical Adapters
│   │   ├── services/         # Rules Engine, BullMQ Queue, AI & Crypto Services
│   │   └── server.ts         # Express Application Entry Point
│   ├── prisma/               # PostgreSQL Database Schema & Migrations
│   └── package.json
├── run.bat                   # Windows Command Prompt 1-Click Launcher
├── run.ps1                   # PowerShell 1-Click Launcher
├── run                       # Linux / Git Bash 1-Click Launcher
└── README.md
```

---

## 🚀 Quick Start Guide (Local Development)

### 1. Clone the Repository
```bash
git clone https://github.com/httpsasad/Ads-Management-Portal.git
cd Ads-Management-Portal
```

### 2. Install Dependencies
```bash
# Install Backend Dependencies
cd backend
npm install

# Install Frontend Dependencies
cd ../frontend
npm install
cd ..
```

### 3. Environment Variables Setup
Copy `.env.example` in `backend/` and configure your credentials:
```env
PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/ads_portal?schema=public"
JWT_SECRET="your_jwt_secret_key"
AES_ENCRYPTION_KEY="32_byte_hex_encryption_key"
REDIS_URL="redis://localhost:6379"
```

### 4. Run the Application
Simply run the launcher script from the root folder:

**Command Prompt / PowerShell:**
```powershell
.\run
```
*(Starts both Backend on port 5000 and Frontend on port 3000 in separate windows)*

---

## ☁️ Deployment Instructions

### 🌐 Frontend (Vercel)
1. Import the repository on [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL` = `https://your-backend-api.onrender.com`
4. Click **Deploy**.

### ⚙️ Backend API (Render / Railway)
1. Create a new Web Service on [Render](https://render.com).
2. Set **Root Directory** to `backend`.
3. Set **Build Command**: `npm install && npm run build`
4. Set **Start Command**: `npm start`
5. Add Environment Variables (`DATABASE_URL`, `PORT`, `JWT_SECRET`).
6. Click **Deploy**.

---

## 🛡️ License

This project is open-source and available under the [MIT License](LICENSE).
