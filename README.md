# AI Store Assistant

An independent, full-stack **AI-powered e-commerce store assistant** built with **React 19, Vite, TypeScript, Express, MySQL 8, Model Context Protocol (MCP)**, and **TensorPass AI Connect**.

---

## Project Overview

Traditional AI shopping assistants require the website owner to hold an AI provider API key, proxy every prompt through their backend, and pay per-token inference costs for every visitor.

**AI Store Assistant** demonstrates a different architecture using **TensorPass AI Connect** (`@tensorpass/aiconnect` & `@tensorpass/aiconnect-react`):
- **Visitor-owned inference:** Visitors connect their own AI account (ChatGPT, Claude, Gemini, Grok, or OpenRouter) through the **AI Wallet** browser extension or TensorPass mobile app. The site holds **no AI provider API keys** and pays **zero inference costs**.
- **Grounded in real store data via MCP:** The Express backend exposes a **Model Context Protocol (MCP)** server at `POST /api/mcp` backed by **MySQL 8**. When a customer asks a question, their AI model discovers and invokes store tools (`search_products`, `get_product_details`, `list_categories`, `get_store_policies`, `get_store_information`, `get_store_faqs`) to retrieve real catalog and policy data.

---

## Features

- **Store Dashboard:** Live inventory statistics from MySQL (total products, categories, available stock, low-stock, out-of-stock) and recent products.
- **Product Catalog:** Paginated product grid with real-time search, category filtering, price range filtering (`min_price`, `max_price`), in-stock filtering, sorting (`newest`, `price_asc`, `price_desc`, `name_asc`), and image fallbacks.
- **Product Details:** Full product view (image, SKU, price, stock availability, description) and same-category **Related Products**.
- **Context-Aware AI Shopping Assistant:** Powered by `useAiChat` and `ConnectButton` from `@tensorpass/aiconnect-react`, with streaming responses, tool-call indicators, stop/clear controls, suggested prompts, and product context passing from Product Details.
- **Store Settings & Knowledge:** Store profile, contact information, shipping/return/warranty policies, and FAQs.

> **Note:** Live AI conversations require a **TensorPass Site Key** (`VITE_TENSORPASS_SITE_KEY`) and the **AI Wallet** browser extension.

---

## Architecture

```mermaid
flowchart TD
    A[React 19 + Vite Frontend] -->|Wallet Protocol| B[TensorPass AI Connect / Visitor AI Wallet]
    A -->|REST /api/*| C[Express + TypeScript Backend]
    B -->|MCP JSON-RPC /api/mcp| C
    C -->|mysql2 Parameterized Queries| D[(MySQL 8 Database)]
```

- **Frontend (`frontend/`):** Renders the Store Dashboard, Catalog, Product Details, Settings, and AI Assistant (`AiConnectProvider`, `useAiChat`, `McpToolSource('/api/mcp')`, `ConnectButton`).
- **Backend (`backend/`):** Serves REST endpoints (`/api/*`) and the stateless `StreamableHTTPServerTransport` MCP server (`/api/mcp`).
- **Database (`database/`):** MySQL 8 (`ai_store_assistant`) storing `categories`, `products`, `store_settings`, `store_policies`, and `faqs`.

---

## Tech Stack

- **Frontend:** React 19, Vite 6, TypeScript, Tailwind CSS v4, React Router DOM 7, Lucide React, `@tensorpass/aiconnect`, `@tensorpass/aiconnect-react`
- **Backend:** Node.js, Express 4, TypeScript, `mysql2`, Zod, CORS, dotenv, `@modelcontextprotocol/sdk`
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
│   └── PHASE_5_QA_REPORT.md # Phase 5 QA & testing report
├── frontend/
│   ├── src/
│   │   ├── layouts/         # Responsive SaaS sidebar layout
│   │   ├── pages/           # Dashboard, Catalog, ProductDetail, Assistant, Settings
│   │   ├── services/        # Typed REST API client
│   │   ├── types/           # TypeScript interfaces
│   │   ├── App.tsx          # Router configuration
│   │   └── main.tsx         # AiConnectProvider setup
│   ├── .env.example
│   └── package.json
├── .gitignore
├── package.json             # Root dev/build/db scripts
└── README.md
```

---

## Prerequisites

- **Node.js** v22+ and **npm** v9+
- **MySQL** 8+
- **Git**
- **TensorPass AI Wallet** browser extension (Chrome/Firefox) for live AI conversations

---

## Installation & Setup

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
     Add the generated key to `frontend/.env` as `VITE_TENSORPASS_SITE_KEY=tpk_...`.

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

## MCP Tools (`/api/mcp`)

| Tool Name | Purpose | Parameters |
| :--- | :--- | :--- |
| `search_products` | Search catalog by keyword, category, and price range | `query?`, `category?`, `min_price?`, `max_price?`, `limit?` |
| `get_product_details` | Retrieve full details for a product by ID | `product_id` (number) |
| `list_categories` | List all categories with descriptions and product counts | *(none)* |
| `get_store_policies` | Retrieve shipping, return, and warranty policies | *(none)* |
| `get_store_information` | Retrieve store name, tagline, description, and contact info | *(none)* |
| `get_store_faqs` | Retrieve FAQs with optional keyword filtering | `keyword?` |

---

## Testing

See [PHASE_5_QA_REPORT.md](docs/PHASE_5_QA_REPORT.md) for the full QA report.
- **Verified (PASS):** Backend REST API & edge cases (13/13), MCP initialization + `listTools()` + all 6 `callTool()` executions against MySQL, security scan, and production builds (`tsc` + `vite build`).
- **Not Yet Verified:** Interactive browser UI, responsive viewport layout checks, and live AI conversations (blocked until `VITE_TENSORPASS_SITE_KEY` and **AI Wallet** are configured in a browser).

---

## Screenshots

*Screenshots have not been captured yet because this environment is headless. To capture them locally:*
1. Run `npm run dev` and open `http://localhost:5173` in a desktop browser.
2. Save screenshots to `docs/screenshots/` as `dashboard.png`, `product-catalog.png`, `product-detail.png`, `ai-assistant.png`, and `store-information.png`.

---

## Future Improvements

- Interactive browser E2E and responsive viewport testing (1440×900, 1366×768, 768×1024, 390×844).
- Live TensorPass AI Wallet conversation testing with a configured Site Key.
- Shopping cart and order-drafting MCP tools.
