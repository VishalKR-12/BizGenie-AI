# BizGenie-AI

AI-powered business operations cockpit for small businesses — extract invoices, sync inventory, generate new invoices, and monitor real-time business health from a unified dashboard.

---

## 1. Overview

BizGenie-AI is a full-stack intelligent business management system designed for freelancers, small business owners, and startup founders.
It centralizes invoice processing, inventory management, analytics, and business profile management—powered by AI (Gemini) and automated data parsing.

The system allows users to:

- Upload invoices and extract structured data via Gemini AI or fallback regex
- Maintain clean, searchable invoice records
- Manage real-time inventory synced from invoices
- Generate professional invoices using AI-assisted drafting
- View a modern dashboard with revenue trends, quick stats, and inventory insights
- Update & store a business profile
- Test the system using a safe demo account

---

## 2. Key Features

### 🔐 Authentication & User Management

- Secure email/password login & signup
- Demo login supported
- Each user’s data isolated (invoices, inventory, profile)

### 📊 Dashboard (Real Data + Demo Mode)

- Total invoices, revenue, pending payments
- Monthly revenue trends
- Category distribution & inventory charts
- Popular products (based on invoice line-items)
- Recent activity + recent invoices
- Fetches all stats from MongoDB aggregations

### 🧾 Invoice Upload (AI Extractor)

- Upload PDF or supported formats
- Extract invoice details via:
  - Gemini AI (when API key available)
  - Regex fallback (offline-safe)
- Review, correct, and bulk-save results
- Saved invoices appear instantly in:
  - Invoices list
  - Dashboard
  - Inventory sync

### 📚 Invoices List

- Fetch invoices filtered by user
- Demo invoices when in demo mode
- Actions:
  - View
  - Delete
  - Download JSON
  - Download CSV

### 📦 Inventory Hub

- Full CRUD for inventory items
- Sync inventory using saved invoices
- Recent inventory activity tracking
- Inventory analytics shown on dashboard
- Automatic item updates (quantities, prices, stock status)

### 🖨 Invoice Generator

- Generates new invoices using:
  - User’s Business Profile
  - Item list
  - AI-generated drafts (Gemini)
- Output:
  - Printable invoice
  - PDF via custom PDF generation utilities

### 🏢 Business Profile

- Central vendor/business information
- Editable fields saved to MongoDB
- Used by invoice generator

### 🤖 Chatbot

- Floating Gemini-powered chatbot
- Helps answer business-related queries or assist with operations

### 🧪 Demo Mode

- Fully functional safe demo experience
- Uses:
  - `DEMO_INVOICES`
  - `DEMO_INVENTORY`
  - `DEMO_USER_ID`

---

## 3. Tech Stack

### Frontend

- React + TypeScript
- Vite
- TailwindCSS
- Recharts
- Framer Motion
- Lucide Icons

### Backend

- Node.js + Express
- MongoDB + Mongoose

### AI Services

- Google Gemini API (`@google/generative-ai` or `@google/genai`)
- AI Extraction pipeline
- AI invoice drafting

### Utilities

- Custom PDF generator
- Regex-based invoice extractor

---

## 4. Project Structure

```text
BizGenie-AI/
├── App.tsx
├── index.tsx
├── types.ts
├── components/
│   ├── Auth.tsx
│   ├── Dashboard.tsx
│   ├── Inventory.tsx
│   ├── InvoicesList.tsx
│   ├── InvoiceUpload.tsx
│   ├── InvoiceGenerator.tsx
│   ├── Profile.tsx
│   ├── Settings.tsx
│   ├── Chatbot.tsx
│   ├── DocumentViewer.tsx
│   └── PrintSafeInvoice.tsx
├── services/
│   ├── geminiService.ts
│   └── regexService.ts
├── utils/
│   └── pdfGenerator.ts
└── server/
    ├── server.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── invoiceRoutes.js
    │   ├── inventoryRoutes.js
    │   ├── dashboardRoutes.js
    │   ├── apiRoutes.js
    │   └── demoRoutes.js
    ├── controllers/
    │   ├── authController.js
    │   ├── invoiceController.js
    │   ├── inventoryController.js
    │   └── dashboardController.js
    ├── models/
    │   ├── User.js
    │   ├── Invoice.js
    │   ├── Inventory.js
    │   └── InventoryActivity.js
    └── utils/
        └── demoData.js
```

---

## 5. Installation & Setup

### Prerequisites

- Node.js (LTS recommended)
- npm or yarn
- MongoDB (Local or Atlas)
- Gemini API Key (optional but enhances features)

### Clone the Repository

```bash
git clone <YOUR_REPO_URL>
cd BizGenie-AI
```

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create a `.env` in the project root:

```env
# Backend
PORT=5000
MONGO_URI=your_mongo_uri_here
API_KEY=your_gemini_api_key_here

# Frontend
VITE_API_KEY=your_gemini_api_key_here
```

---

## 6. Running the App

### Start Backend

```bash
npm run server
```

### Start Frontend

```bash
npm run dev
```

### Run Both Together (if configured)

```bash
npm run dev:full
```

---

## 7. Usage Guide

### 🔐 Login / Signup

- New users: register using email + password
- Returning users: login
- Or use the Demo User to explore without signing up

### 🧾 Upload Invoice

1. Go to **Invoice Upload**
2. Upload PDF
3. Choose:
   - AI Extraction (if Gemini available)
   - Regex Extraction (offline mode)
4. Review extracted fields
5. Click **Save All Processed** (bulk save)

### 📚 Manage Invoices

- View invoice list
- Download as JSON / CSV
- Delete invoice
- See all synced line-items

### 📦 Inventory Hub

- Add/edit/delete inventory items
- Sync from invoices
- View stock levels & activity logs

### 📊 Dashboard

Shows:

- Revenue
- Monthly trends
- Inventory analytics
- Popular products
- Recent activity
- Health/errors

### 🧾 Generate Invoice

- Auto-fill using business profile
- Add items
- Generate AI draft
- Print or export PDF

---

## 8. API Overview

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/profile/:id`
- `PUT /api/auth/profile/:id`

### Invoices

- `GET /api/invoices`
- `POST /api/invoices`
- `POST /api/invoices/save`
- `GET /api/invoices/:id/json`
- `GET /api/invoices/:id/csv`
- `DELETE /api/invoices/:id`

### Inventory

- `GET /api/inventory`
- `POST /api/inventory`
- `PUT /api/inventory/:id`
- `DELETE /api/inventory/:id`
- `POST /api/inventory/sync`
- `GET /api/inventory/activity`
- `GET /api/inventory/stats`

### Dashboard

- `/summary`
- `/monthly`
- `/recent`
- `/errors`
- `/quick-stats`
- `/popular-products`

---

## 9. Demo Mode

BizGenie-AI includes a fully sandboxed demo experience using:

- `DEMO_INVOICES`
- `DEMO_INVENTORY`
- `DEMO_USER_ID`

Users can explore the dashboard, inventory hub, and invoice processing safely.

---

## 10. License

Free for personal & academic use.  
Contact the owner for commercial licensing.

**Made with ❤️ for Indian MSMEs**