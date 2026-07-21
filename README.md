# Axiom — AI Cloud Architecture Designer & Optimizer (v2)

An interactive, AI-powered cloud architecture design, cost optimization, and IaC generation platform. Build cloud architectures using a search-first service catalog, view real-time pricing calculations, generate Terraform code, and receive deterministic architecture reviews with AI-assisted insights.

> [!NOTE]
> **Dashboard Scope**: The landing dashboard currently showcases the **Home** tab as the active workspace entry point (allowing you to start a new architecture via blank canvas, import, or templates). Other sidebar navigation tabs (Projects, Architectures, Templates, Reviews, Comparisons, Deployments, Cost Explorer, Settings) are placeholder items for future platform capabilities.

---

## What's New in v2

- **Axiom Design System & Rebranding**: Premium, dark-mode design system with Indigo branding, clear cloud provider filtering (AWS, Azure, GCP), and a simplified two-column dashboard page.

- **Eraser-Style Workspace Shell**: Collapsed 56px icon rail (`IconNav`) with category flyout popovers, maximizing canvas viewport space.
- **Mutual Exclusivity State Machine**: Single 360px Context Panel slot dynamically swapping between **Node Inspector** and **AI Assistant** — guaranteed no layout fighting or overlapping panels.
- **Search-First Service Discovery**: Overlay command palette (`Cmd+K` or `/`) with alias matching (`lambda`, `redis`, `postgres`, `alb`, etc.) to instantly add or swap services.
- **Auto-Layout Template Engine**: Pure JSON graph template definitions auto-positioned using a layered DAG algorithm (`autoLayout.ts`) with zero overlapping nodes.
- **Unified Cloud Registry**: Standardized schema across AWS, Azure, and GCP covering 100+ services, configurations, pricing strategies, and cross-cloud alternatives.
- **Provider Adapters & Normalization**: Provider-specific adapters (`aws`, `azure`, `gcp`) with independent caching namespaces and failure isolation.
- **Architecture Review Engine**: Rule-based detection of single-points-of-failure, missing caches, WAF/CDN gaps, and scale evolution projections (1k to 500k+ DAU).
- **Terraform HCL Generator**: Automated syntax-valid Terraform (`.tf`) code generation walking graph nodes and registry resource mappings.
- **Pluggable AI Abstraction**: Clean backend AI abstraction layer (`backend/src/ai/`) supporting OpenAI, Gemini, Claude, or offline fallback engines via single-variable configuration.

---

## Core Features

### Interactive Architecture Canvas
- **Blueprint Grid Canvas**: Dot grid styling with zoom controls (`+`, `-`, fit-view), snap-alignment, and smoothstep edge routing.
- **Icon Rail & Flyout**: 56px icon rail with flyout popovers for Compute, Database, Storage, Serverless, CDN, Load Balancer, Security, Monitoring, and Templates.
- **Command Palette (`Cmd+K`)**: Instant search by service name, provider, category, or alias.
- **Auto-Layout Templates**: 10 pre-built architectures (3-Tier, Microservices, AI SaaS, RAG Stack, Streaming, Healthcare, Serverless API, Event-Driven, Chat, Fintech).
- **History**: Full Undo/Redo tracking with canvas state snapshotting.

### Real Pricing & Calculation Engine
- **Multi-Cloud Support**: AWS, Azure, and GCP pricing normalization.
- **Instant Reactive Calculations**: Field changes in the Node Inspector immediately recompute monthly/hourly cost and architecture health.
- **Cross-Cloud Comparison**: Side-by-side total cost comparison across AWS, Azure, and GCP with equivalent SKU matching.

### Architecture Review & AI Assistant
- **Deterministic Rule Engine**: Identifies HA risks, missing cache/CDN layers, and un-firewalled public entry points.
- **Capacity Evolution Insights**: Projections and recommendations at growth milestones (1k, 50k, 500k+ DAU).
- **Natural-Language Assistant**: Multi-tab AI panel for architecture explanations, quick optimization actions, and natural-language queries.

### Infrastructure as Code (IaC)
- **Terraform Export**: Generates syntactically valid `.tf` code for selected nodes or full architecture graphs using unified registry resource declarations.

---

## Technical Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, TypeScript, Tailwind CSS, Vite, Zustand |
| **Canvas** | React Flow (`@xyflow/react`) |
| **Backend** | Node.js, Express, TypeScript, ES modules |
| **AI Layer** | Pluggable AI abstraction (`OpenAI`, `Gemini`, `Claude`, Offline fallback) |
| **Pricing & Registry** | Provider Adapters + Normalized Cache + Cloud Registry Schema |

---

## Setup & Running Locally

Requires Node.js 18+.

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment

```bash
cp backend/.env.example backend/.env
# Edit backend/.env if using AI features:
PORT=3001
OPENAI_API_KEY=sk-...
AI_PROVIDER=gemini # optional: 'openai' | 'gemini' | 'nvidia'
GEMINI_API_KEY=your_gemini_api_key
NVIDIA_API_KEY=your_nvidia_api_key
```

### 3. Run Dev Server

```bash
npm run dev
```

- Frontend (Vite proxy): `http://localhost:5173`
- Backend API: `http://localhost:3001`

### 4. Build for Production

```bash
# Build frontend
cd frontend && npm run build

# Build backend
cd backend && npm run build
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| **GET** | `/health` | Server health check |
| **GET** | `/api/providers` | Available cloud providers (AWS, Azure, GCP) |
| **GET** | `/api/providers/:provider/regions` | Region definitions for a provider |
| **GET** | `/api/providers/:provider/services` | Services available for a provider/category |
| **GET** | `/api/service/:id/configurations` | Configuration schema for a service |
| **GET** | `/api/registry` | Full cloud registry index (services & regions) |
| **GET** | `/api/templates` | Backend-served template graph definitions |
| **POST** | `/api/price` | Graph cost calculation + cross-cloud provider comparison |
| **POST** | `/api/pricing/calculate` | Single node pricing calculation with tier/RAM adjustments |
| **POST** | `/api/architecture/review` | Rule-based review scoring, findings, and evolution projections |
| **POST** | `/api/terraform/generate` | Generate HCL Terraform code from architecture graph |
| **POST** | `/api/instruct` | AI instruction handler |
| **POST** | `/api/explain-node` | Explain service rationale and usage |

---

## Directory Structure

```
/
  package.json                  # Root orchestration (install:all, dev)
  refactor.md                   # 22-milestone architectural specification
  README.md                     # Project documentation
  /frontend
    src/
      App.tsx                   # Main app shell (Icon Rail | Canvas | Context Panel)
      graphStore.ts             # Zustand store for canvas nodes, edges, history
      /stores
        useWorkspaceLayout.ts   # Workspace layout state machine (activePanel, selectedNodeId)
      /services
        cloudApi.ts             # Single data-access layer for API calls with mock fallback
      /utils
        autoLayout.ts           # Layered DAG positioning algorithm
      /data
        templates.ts            # Template graph definitions
      /components
        IconNav.tsx             # 56px Eraser-style icon rail
        FlyoutContent.tsx       # Category flyout popover content
        CommandPalette.tsx      # Cmd+K search-first service palette
        NodeInspector.tsx       # Accordion-based node configuration inspector
        AISidebar.tsx           # AI chat & quick action sidebar
        TopNav.tsx              # Workspace header navigation & quick actions
        BottomStatus.tsx        # Full data row status bar (Cost, Health, Warnings, Region)
        CustomNode.tsx          # Custom node component with cost badge & provider icon
        ArchitectureReview.tsx  # Review modal with scores, findings & scale evolution
        ComparisonPanel.tsx     # Cross-cloud comparison modal
        Toolbar.tsx             # Canvas action controls
        EmptyCanvas.tsx         # Blank canvas quick-start prompts
  /backend
    src/
      server.ts                 # Express server & API route setup
      /registry                 # Unified Cloud Registry
        schema.ts               # Registry schema types
        regions.ts              # Provider region definitions
        seed-aws.ts             # AWS service definitions
        seed-azure.ts           # Azure service definitions
        seed-gcp.ts             # GCP service definitions
      /adapters                 # Provider Adapters & Normalization
        normalizer.ts           # Unified pricing normalizer
        cache.ts                # Independent provider pricing cache
        aws.ts                  # AWS pricing adapter
        azure.ts                # Azure pricing adapter
        gcp.ts                  # GCP pricing adapter
      /ai                       # AI Provider Abstraction
        interface.ts            # AI provider interface
        openai.ts               # OpenAI implementation
      /lib
        pricingEngine.ts        # Pricing calculation & cross-cloud comparison
        reviewEngine.ts         # Architecture rule engine & scale evolution
        terraformGenerator.ts   # Terraform HCL code generator
      /routes
        registry.ts             # Registry API routes
        pricing.ts              # Pricing API routes
        review.ts               # Review API routes
        templates.ts            # Templates API route
        terraform.ts            # Terraform generation API route
        instruct.ts             # AI instruction API route
        explain.ts              # Service explanation API route
        price.ts                # Graph pricing legacy API route
```

---

## License

MIT
