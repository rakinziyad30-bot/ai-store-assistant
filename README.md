# AI Store Assistant

An independent, full-stack **AI-powered e-commerce store assistant** built with **React 19, Vite, TypeScript, Express, MySQL 8, Model Context Protocol (MCP)**, and **TensorPass AI Connect**.

- **Live Demo:** https://ai-store-assistant-mocha.vercel.app/
- **Repository:** https://github.com/rakinziyad30-bot/ai-store-assistant

---

## Project Overview

Traditional AI shopping assistants require the website owner to hold an AI provider API key, proxy every prompt through their backend, and pay per-token inference costs for every visitor.

**AI Store Assistant** demonstrates a visitor-owned AI architecture using **TensorPass AI Connect** (`@tensorpass/aiconnect` & `@tensorpass/aiconnect-react`):
- **Zero Server-Side AI Keys:** Visitors connect their own AI account (ChatGPT, Claude, Gemini, Grok, or OpenRouter) through the **AI Wallet** browser extension or TensorPass mobile app. The site holds no AI provider credentials and pays zero inference costs.
- **Grounded in Live Store Data via MCP:** The Express backend exposes a **Model Context Protocol (MCP)** server at `POST /api/mcp` backed by **MySQL 8**. When a customer asks a question, their AI model discovers and invokes store tools to retrieve real catalog, pricing, stock, and policy data.

---

## Features

- **Store Dashboard:** Live inventory metrics from MySQL (total products, categories, available stock, low-stock, and out-of-stock counts) and recent products.
- **Product Catalog:** Paginated product grid with real-time search, category filtering, price range filtering (`min_price`, `max_price`), in-stock filtering, sorting (`newest`, `price_asc`, `price_desc`, `name_asc`), and image fallbacks.
- **Product Details:** Full product view (image, SKU, price, stock availability, description) and same-category **Related Products**.
- **Context-Aware AI Shopping Assistant:** Powered by `useAiChat`, `McpToolSource`, and `ConnectButton` from `@tensorpass/aiconnect-react`, featuring streaming responses, tool-call indicators, stop/clear controls, suggested prompts, and product context passing from Product Details.
- **Store Settings & Knowledge:** Store profile, contact information, shipping/return/warranty policies, and FAQs.

> **Note:** Live AI conversations require a **TensorPass Site Key** (`VITE_TENSORPASS_SITE_KEY`) and the **AI Wallet** browser extension.

---

## Architecture

```mermaid
flowchart TD
    U[Customer] --> FE[React Frontend]
    FE --> TP[TensorPass AI Connect]
    TP --> AI[Visitor's Connected AI Model]
    AI --> MCPC[MCP Tool Source]
    MCPC --> BE[Express Backend]
    BE --> MCPS[MCP Server /api/mcp]
    MCPS --> DB[(MySQL 8 Database)]
```

- **Frontend (`frontend/`):** Renders the Store Dashboard, Catalog, Product Details, Settings, and AI Assistant (`AiConnectProvider`, `useAiChat`, `McpToolSource`, `ConnectButton`).
- **Backend (`backend/`):** Serves REST endpoints (`/api/*`) and the stateless `StreamableHTTPServerTransport` MCP server (`/api/mcp`).
- **Database (`database/`):** MySQL 8 storing `categories`, `products`, `store_settings`, `store_policies`, and `faqs`.

---

## Tech Stack

- **Frontend:** React (`^19.0.0`), Vite (`^6.1.0`), TypeScript (`^5.7.3`), Tailwind CSS (`^4.0.6`), React Router DOM (`^7.1.5`), Lucide React (`^0.475.0`), `@tensorpass/aiconnect` (`^0.1.30`), `@tensorpass/aiconnect-react` (`^0.1.30`)
- **Backend:** Node.js, Express (`^4.21.2`), TypeScript (`^5.7.3`), `mysql2` (`^3.12.0`), Zod (`^3.24.2`), CORS (`^2.8.5`), dotenv (`^16.4.7`), `@modelcontextprotocol/sdk` (`^1.32.3`)
- **Database:** MySQL 8

---

## Project Structure

```text
ai-store-assistant/
├── backend/
│   ├── src/
│   │   ├── config/          # Zod-validated environment configuration
│   │   ├── controllers/     # REST API controllers
│   │   ├── db/              # MySQL connection pool
│   │   ├── mcp/             # MCP server handler (/api/mcp) & 6 store tools
│   │   ├── middleware/      # Centralized error & 404 handlers
│   │   ├── routes/          # Express API routes
│   │   ├── services/        # MySQL query services
│   │   └── index.ts         # Express app entry point
│   ├── .env.example
│   └── package.json
├── database/
│   ├── schema.sql           # MySQL schema (5 tables)
│   └── seed.sql             # Sample categories, 12 products, policies, FAQs
├── docs/
│   └── PHASE_5_QA_REPORT.md # QA & testing report
├── frontend/
│   ├── src/
│   │   ├── layouts/         # Responsive SaaS sidebar layout
│   │   ├── pages/           # Dashboard, Catalog, ProductDetail, Assistant, Settings
│   │   ├── services/        # Typed REST API client
│   │   ├── types/           # TypeScript interfaces
│   │   ├── App.tsx          # Router configuration
│   │   └── main.tsx         # AiConnectProvider setup
│   ├── .env.example
│   ├── vercel.json          # SPA fallback rewrite for React Router
│   └── package.json
├── .gitignore
├── package.json             # Root dev/build/db scripts
└── README.md
```

---

## Local Installation & Setup

### Prerequisites
- **Node.js** v22+ and **npm** v9+
- **MySQL** 8+
- **TensorPass AI Wallet** browser extension (Chrome/Firefox) for live AI conversations

### Steps
1. **Clone the repository:**
   ```bash
   git clone https://github.com/rakinziyad30-bot/ai-store-assistant.git
   cd ai-store-assistant
   ```

2. **Install all dependencies (root, backend, frontend):**
   ```bash
   npm run install:all
   ```

3. **Configure environment variables:**
   - Copy `backend/.env.example` to `backend/.env` and update MySQL credentials if needed.
   - Copy `frontend/.env.example` to `frontend/.env`.
   - Generate a TensorPass Site Key for local development:
     ```bash
     npx @tensorpass/aiconnect site-key localhost
     ```
     Add it to `frontend/.env` as `VITE_TENSORPASS_SITE_KEY=tpk_...`.

4. **Initialize the MySQL database:**
   ```bash
   npm run db:setup
   ```

5. **Start the development servers:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API & MCP: `http://localhost:5000`

---

## Environment Variables

### Backend (`backend/.env.example`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | *(empty)* |
| `DB_NAME` | MySQL database name | `ai_store_assistant` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |

### Frontend (`frontend/.env.example`)
| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Backend REST API base URL (`http://localhost:5000/api`) |
| `VITE_TENSORPASS_SITE_KEY` | Public TensorPass Site Key (`tpk_...`) |

---

## API & MCP Documentation

### REST API Endpoints
- `GET /api/health` — Server and MySQL connection health check
- `GET /api/products` — Paginated products (`page`, `limit`, `search`, `category`, `min_price`, `max_price`, `in_stock`, `sort`)
- `GET /api/products/:id` — Single product details + `relatedProducts`
- `GET /api/categories` — Categories with product counts
- `GET /api/store-info` — Store profile, policies, and inventory statistics
- `GET /api/faqs` — Store FAQs

### MCP Tools (`POST /api/mcp`)
| Tool Name | Purpose | Parameters |
| :--- | :--- | :--- |
| `search_products` | Search catalog by keyword, category, and price range | `query?`, `category?`, `min_price?`, `max_price?`, `limit?` |
| `get_product_details` | Retrieve full details for a product by ID | `product_id` (number) |
| `list_categories` | List all categories with descriptions and product counts | *(none)* |
| `get_store_policies` | Retrieve shipping, return, and warranty policies | *(none)* |
| `get_store_information` | Retrieve store name, tagline, description, and contact info | *(none)* |
| `get_store_faqs` | Retrieve FAQs with optional keyword filtering | `keyword?` |

---

## Screenshots

### Store Dashboard
Live inventory metrics, recent products, and store summary backed by MySQL.

![Store Dashboard](docs/screenshots/dashboard.jpg)

### Product Catalog
Searchable, filterable product grid with category, price range, stock, and sorting controls.

![Product Catalog](docs/screenshots/product-catalog.jpg)

### AI Shopping Assistant
Live conversation powered by TensorPass AI Connect (`Wallet Connected`) invoking the `search_products` MCP tool against MySQL.

![AI Shopping Assistant](docs/screenshots/ai-assistant.png)

### Store Settings & Knowledge
Store profile, contact details, shipping/return/warranty policies, and FAQs.

![Store Settings & Knowledge](docs/screenshots/store-settings.jpg)

---

## Deployment (Railway + Vercel)

### 1. Backend + MySQL (Railway)
1. Create a Railway project with a **MySQL** service and a **Node.js** service rooted at `backend/`.
2. Set build command `npm run build` and start command `npm start`.
3. Configure Railway backend environment variables:
   - `NODE_ENV=production`
   - `PORT` (provided automatically by Railway)
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (from Railway MySQL)
   - `CLIENT_URL=https://ai-store-assistant-mocha.vercel.app`
4. Import `database/schema.sql` and `database/seed.sql` into the Railway MySQL instance.

### 2. Frontend (Vercel)
1. Import the repository in Vercel with **Root Directory** set to `frontend/`.
2. Set Vercel environment variables:
   - `VITE_API_URL=https://<your-railway-backend-domain>/api`
   - `VITE_TENSORPASS_SITE_KEY=tpk_...`
3. Deploy to obtain your public `.vercel.app` URL, then generate a production Site Key:
   ```bash
   npx @tensorpass/aiconnect site-key <your-vercel-domain>.vercel.app
   ```
