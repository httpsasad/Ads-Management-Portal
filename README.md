<div align="center">

  # ⚡ AdsPortal Enterprise
  ### Next-Generation Multi-Platform Advertising Management Infrastructure

  [![Next.js](https://img.shields.io/badge/Next.js_14-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript_5.5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Express.js](https://img.shields.io/badge/Express_4.19-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
  [![Prisma](https://img.shields.io/badge/Prisma_ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
  [![License](https://img.shields.io/badge/License-MIT-green.style=for-the-badge)](LICENSE)

  <p align="center">
    <b>A unified multi-channel advertising engine that standardizes, normalizes, and dispatches campaigns across Meta (Facebook & Instagram), Google Ads, and TikTok Ads through a single canonical API adapter layer.</b>
  </p>

  <p align="center">
    👨‍💻 <b>Lead Developer:</b> <a href="https://github.com/httpsasad"><b>Muhammad Asad Akram</b></a>
  </p>

</div>

---

## 👨‍💻 Developer Profile

**Lead Architect & Developer:** **Muhammad Asad Akram**
- 🐙 **GitHub**: [@httpsasad](https://github.com/httpsasad)
- 🚀 **Project Repository**: [Ads-Management-Portal](https://github.com/httpsasad/Ads-Management-Portal)

---

## 📌 Table of Contents
- [Executive Overview](#-executive-overview)
- [System Architecture](#-system-architecture)
- [Core Feature Specs](#-core-feature-specs)
- [API Reference & Endpoints](#-api-reference--endpoints)
- [Security & Encryption Architecture](#-security--encryption-architecture)
- [Tech Stack & Dependencies](#-tech-stack--dependencies)
- [Installation & Local Setup](#-installation--local-setup)
- [Cloud Deployment Guide](#-cloud-deployment-guide)
- [Developer & License](#-developer--license)

---

## 📊 Executive Overview

**AdsPortal Enterprise** solves the fragmentations inherent in running advertising campaigns across disparate platforms. Marketers and agency operators typically face conflicting campaign structures, varying API specs, and token management complexities.

AdsPortal solves this by providing:
1. **Canonical Schema Normalization**: Converts a single intuitive UI form or CSV batch into native Meta Graph API, Google Ads v16 API, and TikTok Business API payloads simultaneously.
2. **Automated Algorithmic Rules**: Continuously evaluates ROAS and CPC bounds to auto-pause failing ad sets or scale daily budgets on high-converting campaigns.
3. **AES-256 Encrypted OAuth Vault**: Ensures zero plaintext storage of client OAuth access tokens or refresh credentials.

---

## 🏗️ System Architecture

```
                                    +-----------------------------------+
                                    |     Client Web Application        |
                                    | (Next.js 14 + Tailwind + React)   |
                                    +-----------------+-----------------+
                                                      |
                                                      v
                                    +-----------------------------------+
                                    |     Next.js Proxy & API Gateway   |
                                    +-----------------+-----------------+
                                                      |
                                                      v
                                    +-----------------------------------+
                                    |   Express Core Backend Server     |
                                    +--------+-----------------+--------+
                                             |                 |
                   +-------------------------+                 +-------------------------+
                   |                                                                     |
                   v                                                                     v
    +------------------------------+                                      +------------------------------+
    |  BullMQ Worker Queue Engine  |                                      |   Automated Rules Engine     |
    | (Async Batch & CSV Imports)  |                                      | (ROAS & Cost Optimizer AST)  |
    +--------------+---------------+                                      +--------------+---------------+
                   |                                                                     |
                   +---------------------------------+-----------------------------------+
                                                     |
                                                     v
                                  +-------------------------------------+
                                  |    Canonical Adapter Abstraction    |
                                  +----+---------------+-----------+----+
                                       |               |           |
                     +-----------------+               |           +-----------------+
                     v                                 v                             v
           +-------------------+             +-------------------+         +-------------------+
           |  Meta Ads Adapter |             | Google Ads API    |         | TikTok Ads API    |
           |  (Graph API v19)  |             | (Ads REST/gRPC)   |         | (Marketing API)   |
           +-------------------+             +-------------------+         +-------------------+
```

---

## 🔥 Core Feature Specs

### 1. Unified Canonical Adapter Abstraction
Write ad copy once. The Canonical Factory (`CanonicalAdapterFactory`) translates abstract fields into platform-specific structures:
- **Meta (Facebook/Instagram)**: Map objectives to `OUTREACH`, `TRAFFIC`, `CONVERSIONS`, handling AdSets, Targeting Specs, and Creatives.
- **Google Ads**: Formats Search/Display payloads, keyword targeting vectors, and ad group asset structures.
- **TikTok Business**: Formats Spark Ads, Video In-Feed Ad structures, and placement specifications.

### 2. AES-256-GCM Token Encryption Vault
Client OAuth tokens are encrypted before entering database storage:
- **Cipher**: `AES-256-GCM` with dynamic Initialization Vectors (IV) and authentication tags.
- **Key Storage**: Secure server environment variables (`AES_ENCRYPTION_KEY`).

### 3. BullMQ Distributed Queue Processor
Handles high-throughput batch uploads (1,000+ campaigns via CSV):
- Retries with exponential backoff on platform rate limits (HTTP 429).
- Sandboxed job isolation powered by Redis.

### 4. Automated ROAS & Cost Optimization Engine
Rules execute in real-time or scheduled crons:
- **`CPC_GREATER_THAN`**: Automatically pauses ad sets exceeding target Cost-Per-Click limits.
- **`ROAS_GREATER_THAN`**: Automatically increases daily budget by configurable percentages when return on ad spend targets are met.

---

## 📡 API Reference & Endpoints

| Method | Endpoint | Description | Payload Example |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/campaigns/dispatch` | Dispatch single campaign to selected platforms | `{ name, budget, platforms: ["META","GOOGLE"] }` |
| `POST` | `/api/bulk/import` | Trigger async BullMQ CSV batch creation | FormData with CSV File |
| `POST` | `/api/rules/execute` | Run automated ROAS & CPC rule evaluations | `{ ruleId: "rule_101" }` |
| `POST` | `/api/accounts/connect` | Perform OAuth 2.0 PKCE token encryption & save | `{ platform: "META", authCode: "..." }` |
| `GET` | `/api/analytics/metrics` | Retrieve aggregated multi-channel metrics | N/A |

---

## 🔒 Security & Encryption Architecture

```ts
// Example: AES-256-GCM Token Encryption Logic
import crypto from 'crypto';

export function encryptToken(token: string, secretKeyHex: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(secretKeyHex, 'hex'), iv);
  let encrypted = cipher.update(token, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}
```

---

## Screenshots

> Frontend UI running locally with demo data (backend/PostgreSQL not connected).

![Analytics dashboard with demo campaign metrics](screenshots/01-dashboard.png)
![Unified campaign creator with live ad preview](screenshots/02-campaign-creator.png)
![Bulk CSV importer and BullMQ queue status](screenshots/03-bulk-csv-queue.png)
![Automated rules engine and ROAS optimizer](screenshots/04-automated-rules.png)

## 💻 Tech Stack & Dependencies

| Layer | Component | Specification |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 14 | App Router, Server Components & Client Hydration |
| **Styling & UI** | Tailwind CSS 3.4 | Custom CSS Grid, HSL tokens, Micro-animations |
| **Icons** | Lucide React | Modern vector icon set |
| **Backend Runtime** | Node.js v20+ | Express.js REST Framework |
| **Database ORM** | Prisma ORM 5.19 | PostgreSQL Schema, Migrations & Type Safety |
| **Async Queues** | BullMQ & Redis | Distributed Job Processing |
| **HTTP Client** | Axios 1.7 | Retries & Interceptors |

---

## ⚡ Installation & Local Setup

### Prerequisites
- Node.js `v18.0.0` or higher
- npm `v9.0.0` or higher
- PostgreSQL Database instance

### Step 1: Clone Repository
```bash
git clone https://github.com/httpsasad/Ads-Management-Portal.git
cd Ads-Management-Portal
```

### Step 2: Install Dependencies
```bash
# Backend Setup
cd backend
npm install

# Frontend Setup
cd ../frontend
npm install
cd ..
```

### Step 3: Configure Environment Variables
Create `.env` inside `backend/`:
```env
PORT=5000
DATABASE_URL="postgresql://postgres:password@localhost:5432/ads_portal?schema=public"
JWT_SECRET="a_very_secure_jwt_secret_key_2026"
AES_ENCRYPTION_KEY="0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
REDIS_URL="redis://localhost:6379"
```

### Step 4: Run Application
Execute the 1-click launcher script:
```powershell
.\run
```
- **Frontend App**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000`

---

## ☁️ Cloud Deployment Guide

### Vercel (Frontend)
1. Import repository on [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Configure `NEXT_PUBLIC_API_URL` environment variable.
4. Deploy.

### Render / Railway (Backend API)
1. Create a Web Service on [Render](https://render.com).
2. Set **Root Directory** to `backend`.
3. **Build Command**: `npm install && npm run build`
4. **Start Command**: `npm start`
5. Configure Environment Variables (`DATABASE_URL`, `JWT_SECRET`, `AES_ENCRYPTION_KEY`).

---

## 👨‍💻 Developer & License

Architected and Developed by **[Muhammad Asad Akram](https.github.com/httpsasad)**.

Licensed under the [MIT License](LICENSE).
