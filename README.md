# MeritSphere — Scholarship Discovery & Application Support System

[![Software Engineering](https://img.shields.io/badge/Architecture-Clean%20Layered-blue.svg)]()
[![Stack](https://img.shields.io/badge/Stack-React%20%2B%20TypeScript%20%2B%20Express%20%2B%20Prisma-indigo.svg)]()
[![Tests](https://img.shields.io/badge/Tests-Vitest%20Passed-emerald.svg)]()
[![Database](https://img.shields.io/badge/Database-SQLite%20(Prisma%20ORM)-amber.svg)]()

> **MeritSphere** is an end-to-end scholarship discovery, personalized matching, eligibility checking, application preparation, document management, and deadline tracking system built strictly according to academic Software Engineering principles.

---

## 1. Project Aim & Vision

Traditional scholarship hunting forces students to juggle scattered websites, disparate eligibility criteria, isolated document folders, and forgotten deadlines. 

**MeritSphere unites the complete student application lifecycle under one roof:**
1. **Universal Discovery**: Open public exploration without forced registration, multi-facet filtering (degree, country, university, field, CGPA), and side-by-side comparison matrix.
2. **Personalized Compatibility Engine**: Multi-factor scoring ($0$–$100\%$) correlating student CGPA, field of study, destination preferences, and language proficiency, paired with plain-English rationales.
3. **Automated Eligibility Checker**: Real-time evaluation against program prerequisites, clearly categorizing results into `Eligible`, `Partially Eligible`, or `Not Eligible`.
4. **Application Readiness System & Checklist**: An intelligent meter verifying profile completion, required document presence in the vault, and deadline safety margins before application submission.
5. **Secure Academic Document Vault**: Upload credentials (transcripts, CVs, SOPs, recommendation letters, test scorecards) once, and reuse them across unlimited applications.
6. **Smart Urgency & Deadline Timeline**: Live countdowns and color-coded alerts ($\le 7$ days Critical, $\le 14$ days Warning) with calendar views.
7. **Multi-Role Governance**: Dedicated, secured portals for **Students**, **Scholarship Providers** (posting opportunities & managing review pipelines), and **Administrators** (analytics, accreditation verification, and security audit logs).

---

## 2. Professional Technology Stack

| Layer | Technology | Rationale & Software Engineering Benefits |
|---|---|---|
| **Frontend Framework** | **React 18 + TypeScript + Vite** | Blazing-fast development, strict compile-time type safety, modular component architecture, and responsive state management. |
| **Styling & UI** | **Tailwind CSS + Lucide Icons** | Design system with consistent tokens, glassmorphic panels, accessible controls, and responsive layouts. |
| **Routing** | **React Router DOM (v6)** | Multi-page client-side routing with role-based route guards (`STUDENT`, `PROVIDER`, `ADMIN`). |
| **Backend & REST API** | **Node.js + Express.js + TypeScript** | Layered architecture (*Controllers, Services, Middlewares, Routes, Data Layer*) conforming directly to the high-level system architecture. |
| **Database & ORM** | **Prisma ORM with SQLite** | Zero-configuration local database requiring no standalone server installation, with strict relational schema matching the ER diagram, automatic migrations, foreign key cascades, and full PostgreSQL compatibility. |
| **Security & Auth** | **JWT (JSON Web Tokens) + BcryptJS** | Stateless authentication with Role-Based Access Control (RBAC), password hashing, and login-attempt tracking. |
| **File Management** | **Document Vault Engine** | Secure local storage with MIME verification, document categorization, and credential expiration tracking. |
| **Testing** | **Vitest** | Automated unit tests verifying matching algorithms, eligibility rules, and readiness calculations. |

---

## 3. High-Level System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                              │
│   • Visitor Public Catalog & Compare     • Student Personal Dashboard  │
│   • Provider Opportunity Manager         • Administrator Command Center│
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTPS (REST API / JSON)
┌───────────────────────────────────▼────────────────────────────────────┐
│                           APPLICATION LAYER                            │
│   • Auth & RBAC (JWT/Bcrypt)             • Matching Service (0-100%)   │
│   • Eligibility Engine                   • Application Readiness Meter │
│   • Deadline & Urgency Parser            • Milestone Badges Engine     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Prisma ORM (Type-Safe Queries)
┌───────────────────────────────────▼────────────────────────────────────┐
│                              DATA LAYER                                │
│   • Users & Profiles (Student/Provider)  • Scholarships & Universities │
│   • 9-Stage Applications                 • Reusable Document Vault     │
│   • Notifications & Audit Logs           • Badges & Success Stories    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Pre-Seeded Evaluation Accounts (1-Click Demo)

The system includes pre-seeded demo accounts with comprehensive realistic data. You can log in using the **"Demo Switch"** button on the navigation bar, the quick buttons on `/login`, or by entering the credentials:

| Role | Email | Password | Persona & Pre-Seeded Data |
|---|---|---|---|
| **Student** | `student@meritsphere.edu` | `password123` | **Alex Rivera** (CGPA: 3.82, CS, IELTS: 7.5, 4 vault documents, 3 active applications in Interview/Review, 4 badges unlocked) |
| **Scholarship Provider** | `provider@daad.de` | `password123` | **German Academic Exchange Service (DAAD)** (Accredited provider, 3 published scholarships, candidate review pipeline) |
| **Administrator** | `admin@meritsphere.edu` | `password123` | **Platform Director** (Full telemetry analytics, provider accreditation verifier, live security audit trail) |

---

## 5. Quick Start Guide

### Prerequisites
- Node.js (v18+ or v20+ or v24+)
- npm (v9+)

### Installation & Launch

Run the following commands in the `MeritSphere` directory:

```bash
# 1. Install root, server, and client dependencies
npm run install:all

# 2. Setup SQLite database with Prisma migrations & seed demo dataset
npm run setup:db

# 3. Launch both backend API and frontend client concurrently
npm run dev
```

The system will start:
- **Frontend Web App**: `http://localhost:5173`
- **Backend REST API**: `http://localhost:5000`
- **API Health Check**: `http://localhost:5000/api/health`

---

## 6. Running Automated Tests

To execute the unit and algorithmic test suites:

```bash
cd server
npm test
```

Test coverage includes:
- `matching.test.ts`: Personalized score computation, degree/GPA weighting, and rationale explanation generation.
- `eligibility.test.ts`: Prerequisite rules verification, cut-offs, and `Eligible`/`Partially Eligible`/`Not Eligible` classification.
- `readiness.test.ts`: Readiness score percentage, missing document detection, and checklist generation.

---

## 7. Key Features & Workflows

### 1. Public Explorer & Side-by-Side Comparison
- Explore scholarships without logging in.
- Filter by country, university, degree level, field, funding type, and GPA.
- Select up to 4 scholarships to generate a side-by-side comparison matrix.

### 2. Personalized Student Portal
- **Dashboard**: Track applications across 9 stages (`Saved`, `Preparing`, `Documents Ready`, `Applied`, `Under Review`, `Shortlisted`, `Interview`, `Selected`, `Rejected`).
- **Readiness Meter**: Real-time progress ring checking profile completeness, eligibility, and required document uploads.
- **7-Step Preparation Roadmap**: Interactive step-by-step guidance from profile completion to application submission.
- **Document Vault**: Upload transcripts, CVs, SOPs, and language scorecards with expiration alerts and document reuse.

### 3. Scholarship Provider Portal
- Post and update scholarship programs with custom eligibility criteria and deadlines.
- Review incoming candidate dossiers with attached documents and applicant CGPA.
- Make status decisions (`Under Review`, `Shortlisted`, `Interview`, `Selected`, `Rejected`) with interview feedback.

### 4. Administrator Command Center
- System analytics: Application conversion funnels, top countries, and popular fields.
- Provider accreditation verification toggles.
- Real-time security and administrative audit trail logging all system events with timestamps and IP addresses.
