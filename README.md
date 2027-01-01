# GenomeAI — AI-Powered Genomics Intelligence & Anomaly Detection Platform

**GenomeAI** is a full-stack genomics research and anomaly detection platform combining **Next.js 16**, **React 19**, **Three.js / React Three Fiber**, **FastAPI**, **Apache Spark (PySpark)**, **Scikit-learn**, and **Prisma** with role-based access control (RBAC) and multi-language support.

- **Live Production URL**: https://genomeai-genomics.vercel.app
- **Repositories**:
  - https://github.com/ppuni8298-cloud/Genomics-Anomaly-Detection
  - https://github.com/premkumar2707/genomeai-genomics-platform

---

## Core Capabilities

### 1. Interactive 3D Molecular & Landing Experience
- **Interactive 3D DNA Double Helix** (`Three.js` / `@react-three/fiber` / `@react-three/drei`): Clickable `A / T / G / C` nucleotides with a live **Nucleotide Region Inspector** (`Base Pair`, `Strand`, `Locus Coordinates`, `Hydrogen Bonds`, `Molar Mass`), smooth mouse/touch orbit rotation, and scroll zoom.
- **Live Sequence Inspector** (`src/components/sections/HeroSection.tsx`):
  - Client-side **FASTA / `.fa` / `.fna` / `.txt`** file ingestion, **Randomize**, **Copy FASTA**, and **Export CSV** report download.
  - Real-time **GC Content (%)**, **Melting Temperature ($T_m$)**, **CpG Island Ratio**, **Shannon Entropy (`0.00–2.00 bits`)**, and **A / T / G / C** composition bars.
  - **3'→5' Reverse Complement**, **mRNA Transcription (`T → U`)**, **5'→3' Codon → Amino Acid Translation**, and **Restriction Enzyme / Motif Scanner** (`EcoRI`, `BamHI`, `HindIII`, `NotI`, `CpG Island`, `TATA Box`).
- **Real-Time Anomaly Radar** (`src/components/sections/GenomicPulseSection.tsx`): Interactive 12-chromosome (`CHR_01`–`CHR_12`) GC-skew waveform with **Inject Synthetic Anomaly** simulation and Spark cluster telemetry cards.
- **Branded Orbital DNA Loader** (`src/components/ui/DnaLoader.tsx`): Double-helix loading transitions across app routes, Demo sign-in, and AI Lab execution.

### 2. Multi-Model AI Anomaly Laboratory (`/dashboard/ai-lab`)
- Powered by `backend/app/genomics/anomaly_model.py` (`27`-dimensional genomic feature matrix: nucleotide proportions, GC/AT content, GC skew, homopolymer max runs, and 16 dinucleotide k-mers).
- Supports **5 unsupervised models** side-by-side:
  - **Isolation Forest**
  - **Local Outlier Factor (LOF)**
  - **One-Class SVM**
  - **DBSCAN Clustering**
  - **Ensemble (IF + LOF + SVM)**
- Outputs **PCA 2D embeddings**, z-score feature attributions, latency metrics, and 1-click **Save Experiment** persistence via `/api/experiments`.

### 3. Research & Governance Modules
- **Chromosome Explorer** (`/dashboard/chromosome`): Zoom (`1x`–`4x`), pan coordinate slider, GC-content & anomaly marker tracks, and clickable locus inspection.
- **AI Research Copilot** (`/dashboard/copilot`, `POST /api/copilot`): Retrieval-grounded assistant summarizing actual Prisma experiments, bookmarks, audit logs, FastAPI backend stats, and inline DNA sequences.
- **Experiments & Audit Console** (`/dashboard/experiments`): Manage saved ML experiments (`/api/experiments`), anomaly bookmarks (`/api/bookmarks`), and security audit logs (`/api/audit-logs`).
- **Enterprise Admin Console** (`/dashboard/admin`, `/api/admin`): Strictly gated to `role === "admin"` (`403 Forbidden` for standard researchers), supporting user role management (`admin` ↔ `researcher`), platform totals, and global audit stream.
- **Fast Navigation & Accessibility**: `⌘K` / `Ctrl+K` **Quick Command Palette**, light/dark theme switcher, and `prefers-reduced-motion` support.

### 4. Authentication, RBAC & 5-Language i18n
- **One-Click Demo Access** (`POST /api/auth/demo`): Separate **Demo User** (`demo@genomeai.dev`, role `researcher`) and **Demo Admin** (`admin@genomeai.dev`, role `admin`) logins in the navbar and `/login`, backed by `HS256` JWT `HTTP-only` session cookies.
- **5 Languages** (`src/context/LanguageContext.tsx`): Instant UI switching between **English (`EN`)**, **ಕನ್ನಡ (`KN`)**, **हिन्दी (`HI`)**, **தமிழ் (`TA`)**, and **తెలుగు (`TE`)** in both the landing navbar and dashboard header.

---

## Architecture Overview

```
Next.js 16 (App Router + Tailwind CSS v4 + Three.js + Framer Motion)
  ├── Prisma ORM (User, Session, Experiment, AnomalyBookmark, AuditLog)
  ├── Next.js API Routes (/api/auth/*, /api/experiments, /api/bookmarks, /api/copilot, /api/admin)
  └── Authenticated Proxy (/api/proxy/[...path] -> Bearer JWT)
        │
        ▼
FastAPI + PySpark + Scikit-learn Backend (backend/)
  ├── /api/datasets/* & /api/analysis/* (Distributed windowing & Isolation Forest)
  ├── /api/lab/compare-models (Multi-model comparison & PCA 2D projection)
  └── /api/jobs/* (ThreadPoolExecutor background job orchestration)
```

---

## Local Development Setup

### Prerequisites
- **Node.js** 18+
- **Python** 3.10+ & **JDK 11/17** (optional, required only for running the FastAPI + PySpark compute backend)

### 1. Frontend & Database
```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run dev
```
Open **http://localhost:3000** and use **Demo User** or **Demo Admin** in the top bar for instant access.

### 2. FastAPI + PySpark Compute Backend (Optional)
```bash
cd backend
pip install -r requirements.txt
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Swagger API docs are available at **http://localhost:8000/docs**.

---

## Verification & Deployment

```bash
# Lint & Typecheck
npx eslint src --quiet
npx tsc --noEmit

# Production Build
npm run build

# Deploy to Vercel
npx vercel --prod --yes
```

> **Production Database Note**: Local development uses SQLite (`prisma/dev.db`). For persistent multi-user storage on serverless platforms like Vercel, configure a hosted PostgreSQL `DATABASE_URL` and `AUTH_SECRET` in your environment variables (see [DEPLOYMENT.md](DEPLOYMENT.md)).

---

## Scientific Responsibility Disclaimer

GenomeAI is an exploratory statistical genomics research platform. Anomaly scores reflect unsupervised outlier isolation depth and compositional divergence under configured model parameters; they do **not** constitute confirmed biological mutations, clinical findings, or medical diagnoses.
