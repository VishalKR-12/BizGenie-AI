# BizGenie-AI 🧞‍♂️

**AI-powered MSME business automation platform** with **real-data mode** that helps small business owners manage invoices, inventory, and get actionable AI-driven business insights. Built with React, Express, MongoDB, and Google Gemini 2.5 Flash.

![Status](https://img.shields.io/badge/Status-Production--Ready-success) ![Stack](https://img.shields.io/badge/Stack-React%20%2B%20Express%20%2B%20MongoDB%20%2B%20Gemini-blue) ![License](https://img.shields.io/badge/License-MIT-green) ![Mode](https://img.shields.io/badge/Mode-Real--Data-orange)

## 🎯 What's Inside

✨ **Authentication**: Simplified email/password login with demo account support  
📄 **Invoice Processing**: Dual extraction engines (Gemini AI + Regex fallback), supports images/PDFs/text, **saves to MongoDB**  
📦 **Inventory Management**: **Real-time database sync**, auto-sync invoices to stock levels, inline editing, filters (In/Low/Out)  
📊 **Executive Dashboard**: **Real analytics from user data**, Recharts visualizations, revenue tracking, expense breakdown  
✍️ **Invoice Generator**: Natural language to JSON conversion, prompt-driven draft creation  
💬 **AI Chatbot**: Embedded Gemini session with business context awareness  
🔍 **Business Insights**: AI-generated strategic recommendations, tax validation, calculation audits  
🎨 **Dark/Light Theme**: System preference detection, persistent localStorage storage  
🎭 **Demo Mode**: Pre-populated realistic data for testing/demos (isolated from real users)  

## 💻 Tech Stack

**Frontend**
- React 19, TypeScript 5.8, Tailwind CSS (CDN)
- Vite 6 (build tool), Framer Motion (animations), Recharts (charts)
- Lucide React (icons), html2canvas + jsPDF (PDF export)

**Backend**
- Express.js, CORS middleware, JSON body parsing (10MB limit)
- **MongoDB + Mongoose** (real-time data persistence)
- bcryptjs (password hashing)
- **RESTful API** with full CRUD operations

**AI/ML**
- Google Gemini 2.5 Flash (`@google/genai`)
- Strict JSON schema validation
- Regex-based fallback extraction engine
- Tesseract.js (OCR support)

**Data Architecture**
- **Multi-user isolation** via `userId`
- **Demo data system** with `isDemo` flag
- **Real-time analytics** calculated from user invoices
- **Automatic inventory sync** from invoice line items

## 📂 Project Structure

```
bizgenie-ai/
├── components/              # React UI modules
│   ├── Auth.tsx            # Login/Signup flows
│   ├── Dashboard.tsx       # Main stats & visualizations
│   ├── InvoiceUpload.tsx   # File upload & extraction
│   ├── Inventory.tsx       # Stock management
│   ├── Insights.tsx        # AI business recommendations
│   ├── InvoiceGenerator.tsx # Prompt-to-invoice
│   ├── Chatbot.tsx         # Gemini chat session
│   ├── Profile.tsx         # Vendor profile setup
│   ├── Settings.tsx        # Settings & preferences
│   ├── Layout.tsx          # Navigation shell
│   └── ...
├── server/                 # Express backend
│   ├── routes/
│   │   ├── apiRoutes.js    # Gemini endpoint
│   │   └── authRoutes.js   # Auth endpoints
│   ├── controllers/
│   │   ├── geminiController.js
│   │   └── authController.js
│   └── models/
│       └── User.js         # Mongoose user schema
├── services/               # Frontend utilities
│   ├── geminiService.ts    # Gemini client wrapper
│   └── regexService.ts     # Regex fallback extraction
├── utils/
│   └── pdfGenerator.ts     # PDF export utility
├── types.ts                # TypeScript interfaces
├── constants.ts            # System prompts & schemas
├── App.tsx                 # Main app router & state
├── index.tsx               # React entry point
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript config
├── package.json            # Dependencies
└── .env                    # Environment variables
```

## 📋 Prerequisites

- **Node.js 18+** (LTS recommended)
- **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)
- **MongoDB** (**REQUIRED** - local instance or MongoDB Atlas)
- **npm** or **yarn** for package management

**Important**: MongoDB is now **required** for the application to function properly. The app runs in real-data mode and persists all invoices and inventory to the database.

## 🚀 Getting Started

### Step 1: Clone & Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd bizgenie-ai

# Install all dependencies
npm install
```

### Step 2: Set Up Environment Variables

Create a `.env` file in the project root:

```env
# Server
PORT=5000
CLIENT_URL=http://localhost:5173

# Database (REQUIRED for real-data mode)
MONGO_URI=mongodb://localhost:27017/bizgenie

# AI/Gemini
API_KEY=your_google_gemini_api_key
VITE_API_KEY=your_google_gemini_api_key
```

**Obtaining API_KEY:**
1. Visit [Google AI Studio](https://aistudio.google.com/)
2. Click "Get API Key"
3. Create a new API key
4. Copy and paste into `.env`

### Step 3: Start MongoDB

**Option A: Local MongoDB**
```bash
# Start MongoDB service
mongod
```

**Option B: MongoDB Atlas**
- Use your MongoDB Atlas connection string in `.env`
- Format: `MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/bizgenie`

### Step 4: Run Development Servers

**Option A: Run Both Servers Together** (Recommended)
```bash
npm run dev:full
```
This runs:
- Frontend: http://localhost:5173 (Vite with hot reload)
- Backend: http://localhost:5000 (Express API + MongoDB)

**Option B: Run Separately**
```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
node server.js
```

### Step 5: Verify Installation

- Frontend: Open http://localhost:5173 in your browser
- Backend: Check http://localhost:5000 for health status
- MongoDB: Verify connection in server console logs
- API Health: `curl http://localhost:5000/`

## 🏗️ Build for Production

```bash
# Build frontend
npm run build

# Preview build
npm run preview
```

Output: `dist/` folder ready for static hosting (Vercel, Netlify, etc.)

## 🔄 Data Loading Rules

**CRITICAL: The system follows strict data display rules based on user type:**

### 1️⃣ **Demo User** (`demo@gmail.com`)
- ✅ **Loads**: Pre-populated demo data from database
- ✅ **Shows**: Demo invoices, analytics, inventory, charts
- ✅ **Tagged**: All data marked with `isDemo: true`
- ✅ **Purpose**: Testing, demonstrations, investor presentations

### 2️⃣ **New Real User** (No Uploaded Invoices)
- ❌ **Loads**: NOTHING
- ❌ **Shows**: Empty state with "No data available" message
- ❌ **Charts**: Completely hidden (no empty charts, no zero-axis)
- ✅ **CTA**: "Upload your first invoice" button
- 🚫 **NEVER** shows demo/backup data

### 3️⃣ **Returning Real User** (Has Invoices)
- ✅ **Loads**: Real saved data from MongoDB
- ✅ **Shows**: Actual analytics, charts, invoices
- ✅ **Updates**: Real-time as new invoices are uploaded
- 🚫 **NEVER** mixed with demo data

**Rule Enforcement:**
```javascript
if (userId === 'demo_user_001') {
  // Load demo data
} else if (userInvoices.length === 0) {
  // Show empty state - NO DATA
} else {
  // Load real user data
}
```

### Authentication Flow
1. User signs up with email, name, and password
2. **Demo Account**: Login with `demo@gmail.com` / `demo123` for instant access
3. System auto-seeds demo data on first demo login (3 invoices, 8 inventory items)
4. Frontend stores auth state, redirects to profile setup
5. User completes vendor profile (name, GSTIN, address, phone, email, logo)
6. Profile saved to localStorage for persistence

### Invoice Processing Flow
1. User uploads invoice (image, PDF, or text file)
2. **If Text File**: Regex fallback engine extracts data instantly (offline-capable)
3. **If Image/PDF**: Sent to Gemini with structured schema
4. Extracted JSON includes supplier, customer, items, taxes, insights
5. **Auto-saved to MongoDB** with userId for data isolation
6. Invoice immediately appears in Dashboard analytics
7. Optional: Export as JSON/CSV for external use

### Inventory Sync Flow
1. **Real inventory fetched from MongoDB** (not AI-generated)
2. User can manually add/edit inventory items
3. Inventory auto-syncs from invoice line items via `/api/inventory/sync`
4. Items updated with quantities (increase for purchases, decrease for sales)
5. System auto-calculates stock status: In Stock / Low Stock / Out of Stock
6. All changes persist to database in real-time

### Dashboard Analytics Flow
1. **Real analytics calculated from user's actual invoices** via `/api/invoices/analytics`
2. Backend aggregates: total invoices, monthly revenue, top items, pending payments
3. Recharts renders visualizations from real data
4. Inventory alerts generated from actual stock levels
5. **Real-time updates** when new invoices are uploaded and saved

### Invoice Generator Flow
1. User enters natural language description (e.g., "Bill 10 items at 100 each with 18% tax")
2. Gemini parses prompt and extracts: client, items, quantities, rates, tax
3. Returns structured JSON invoice draft
4. User can edit, then generate PDF or print

### Chatbot Flow
1. User opens embedded chatbot in any module
2. Maintains conversation history within session
3. Can ask about invoices, inventory, dashboard, or general business advice
4. Gemini responds with context-aware answers using BizGenie system prompt

## 🔌 API Endpoints

### AI & Content Generation
```
POST /api/generate
Body: { prompt: string, base64Image?: string, mimeType?: string }
Response: { invoice_meta, supplier, customer, items, tax_summary, insights }
```

### Authentication
```
POST /api/auth/login
Body: { email: string, password: string }
Response: { _id: string, name: string, email: string, role: string }

POST /api/auth/signup
Body: { name: string, email: string, password: string }
Response: { _id: string, name: string, email: string, role: string }
```

### Invoice Management
```
GET /api/invoices?userId=<userId>
Response: Array of user's invoices

GET /api/invoices/analytics?userId=<userId>
Response: { dashboard_stats: {...} }

GET /api/invoices/:id
Response: Single invoice object

POST /api/invoices
Body: { userId, invoiceData, isDemo }
Response: Created invoice

PUT /api/invoices/:id
Body: Updated invoice fields
Response: Updated invoice

DELETE /api/invoices/:id
Response: { message: "Invoice deleted" }
```

### Inventory Management
```
GET /api/inventory?userId=<userId>
Response: Array of inventory items

POST /api/inventory
Body: { userId, items: [...], isDemo }
Response: Created items

PUT /api/inventory/:id
Body: Updated item fields
Response: Updated item

DELETE /api/inventory/:id
Response: { message: "Item deleted" }

POST /api/inventory/sync
Body: { userId, invoiceIds: [...] }
Response: { updatedItems: [...] }

PUT /api/inventory/bulk
Body: { userId, items: [...] }
Response: Updated items
```

### Demo Data Management
```
POST /api/demo/seed
Body: { userId }
Response: { seeded: true, invoiceCount, inventoryCount }

DELETE /api/demo/clear
Body: { userId }
Response: { deletedInvoices, deletedInventory }

POST /api/demo/reset
Body: { userId }
Response: { invoiceCount, inventoryCount }
```

### AI Content Generation
```
POST /api/generate
Body: { prompt, base64Image?, mimeType? }
Response: Gemini-generated JSON
```

### Health Check
```
GET /
Response: { status: "active", message: "BizGenie-AI Backend Running" }
```

## 🛠️ Advanced Features

### Dual Extraction Engines

**Gemini AI Engine (Primary)**
- Processes images, PDFs, and complex documents
- Uses strict JSON schema for structured output
- Extracts: supplier, customer, line items, taxes, business insights
- Confidence scoring and source quality assessment
- Handles multi-language documents

**Regex Fallback Engine (Offline)**
- Activates for `.txt` files or when API is unreachable
- Deterministic pattern matching (no AI dependency)
- Extracts: GSTIN, Invoice No, Date, Total Amount, Phone
- Fast client-side processing
- Includes confidence scoring based on pattern matches

**When to Use Each:**
- Use Gemini for: Professional invoices, images, PDFs, complex documents
- Use Regex for: Text dumps, offline mode, quick local processing

### Theme System
- Auto-detects system preference (light/dark mode)
- Manual toggle in settings
- Persistent storage in localStorage
- Tailwind `dark:` prefix for styling

### PDF Export & Printing
- Uses `html2canvas` to capture invoice DOM
- `jsPDF` generates printable PDFs
- Supports batch export
- Invoice template matches GST compliance format

---

## ⚠️ Known Limitations & Future Work

| Feature | Status | Notes |
|---------|--------|-------|
| ~~MongoDB Persistence~~ | ✅ **COMPLETE** | Real-time data persistence implemented |
| ~~Real Data Mode~~ | ✅ **COMPLETE** | All components use database data |
| ~~Demo Account~~ | ✅ **COMPLETE** | Isolated demo data with auto-seeding |
| OAuth Integration | Removed | Simplified authentication (no OAuth needed) |
| Role-Based Access | Limited | No multi-user roles or admin features |
| API Key Security | ⚠️ Frontend | Move to backend-only for production |
| Rate Limiting | Missing | Add on production deployment |
| Input Validation | Basic | Enhance for security |
| WebSocket Updates | Not Implemented | Real-time dashboard updates via polling |

---

## 🔒 Security Checklist

**Before Production Deployment:**
- [ ] Change database credentials and use strong passwords
- [ ] Move `API_KEY` to backend environment only (remove from frontend)
- [ ] Set up MongoDB with authentication enabled
- [ ] Enable HTTPS/TLS on all endpoints
- [ ] Implement rate limiting (e.g., express-rate-limit)
- [ ] Add input validation on all API routes
- [ ] Enable CORS only for trusted domains
- [x] Use bcryptjs for password hashing (✅ implemented)
- [ ] Set secure cookie flags (httpOnly, secure, sameSite)
- [ ] Implement API key rotation strategy
- [ ] Add user session management
- [ ] Sanitize all database inputs to prevent injection attacks
- [ ] Add request size limits
- [ ] Implement logging and monitoring

---

## 📚 File Conventions

**TypeScript Files**: `src/services/`, `components/`, `utils/`  
**JavaScript Files**: `server/` (backend), `vite.config.ts`  
**Tailwind CSS**: CDN in `index.html` + inline `dark:` prefixes  
**System Prompts**: `constants.ts` (Gemini instructions)  
**Type Definitions**: `types.ts` (shared interfaces)  

---

## 🐛 Troubleshooting

### Issue: "API_KEY is missing"
**Solution**: 
- Ensure `.env` file exists with `API_KEY=your_key` and `VITE_API_KEY=your_key`
- Restart `npm run dev:full` after updating `.env`
- Check Vite logs for env loading

### Issue: "MongoDB connection failed"
**Solution**:
- **MongoDB is REQUIRED** - start it with `mongod` or use MongoDB Atlas
- Verify `MONGO_URI` in `.env` is correct
- Check MongoDB is running: `mongod --version`
- For Atlas, ensure IP is whitelisted
- Check server console for detailed error messages

### Issue: "Demo data not showing"
**Solution**:
- Login with exact credentials: `demo@gmail.com` / `demo123`
- Check server console for seeding logs
- Manually trigger: `POST http://localhost:5000/api/demo/seed` with `{ "userId": "demo_user_001" }`
- Clear and reseed: `POST http://localhost:5000/api/demo/reset`

### Issue: "CORS error when uploading invoice"
**Solution**:
- Check backend is running on port 5000
- Verify `CLIENT_URL` in `.env` matches frontend origin
- Ensure backend CORS middleware is loaded

### Issue: "PDF export not working"
**Solution**:
- `html2canvas` requires DOM to be stable
- Wait for images to load before exporting
- Check browser console for canvas errors

---

## 📖 Documentation

- [PDF Generation Guide](./docs/PDF_GENERATION_FIXES.md) - Detailed PDF export implementation
- [Invoice Schema](./constants.ts) - Complete invoice JSON structure
- [Type Definitions](./types.ts) - TypeScript interfaces for all data models

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit changes (`git commit -m 'Add feature'`)
4. Push to branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License - Feel free to use this project for commercial and personal purposes.

---

## 🎓 Built For

Google AI Studio Challenge - AI-First MSME Business Automation

**Contact & Support**:
- Issue Tracker: [GitHub Issues](https://github.com/your-repo/issues)
- Email: support@bizgenie.ai

---

## 🎯 Quick Start for Demo

1. **Install & Setup**:
   ```bash
   npm install
   # Create .env with API_KEY and MONGO_URI
   ```

2. **Start MongoDB**:
   ```bash
   mongod
   ```

3. **Run Application**:
   ```bash
   npm run dev:full
   ```

4. **Login**:
   - Open http://localhost:5173
   - Use `demo@gmail.com` / `demo123`
   - Explore pre-populated invoices and inventory!

---

## 📊 Current Implementation Status

✅ **Backend**: MongoDB models, RESTful APIs, multi-user isolation  
✅ **Frontend**: Real-data components, dashboard analytics, invoice upload  
✅ **Demo Mode**: Auto-seeding, isolated data, realistic examples  
✅ **Data Flow**: Upload → Extract → Save → Display → Analytics  
✅ **Persistence**: All data saved to MongoDB in real-time  
✅ **Multi-User**: Complete user isolation via `userId`  

---

**Made with ❤️ for Indian MSMEs**