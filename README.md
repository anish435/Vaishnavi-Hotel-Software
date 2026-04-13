# 🏨 Vaishnavi Hotel Manager

> An elite, lightning-fast, local-first Hotel Management System built for the modern front desk.

Vaishnavi Hotel Manager is a highly responsive web application architected to simplify, standardize, and fully automate complex daily hotel operations. Built purely with **Next.js 16, TypeScript, Tailwind CSS, and Firebase**, it actively merges enterprise-grade data synchronization with the uncompromised speed of a specialized desktop application.

![Vaishnavi Manager UI](https://img.shields.io/badge/UI-Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css)
![State Management](https://img.shields.io/badge/State-Zustand_Persist-orange?style=for-the-badge&logo=react)
![Database](https://img.shields.io/badge/Database-Firebase_Firestore-FFCA28?style=for-the-badge&logo=firebase)
![API Route](https://img.shields.io/badge/API-Next.js_Routes-black?style=for-the-badge&logo=next.js)

---

## 🔥 The Logic Behind The System

Unlike most heavy, cloud-reliant management dashboards, this application is engineered around a **Local-First caching strategy**. The moment the application loads, interactions become instant. 

### 1. 🧠 Intelligent Front-Desk identity
The Check-In flow features a dynamic Identity Engine that dramatically reduces human error and cuts down physical typing times for front-desk operators:
- **Instant Autofill**: If a repeat guest calls in or hands over an ID, simply inputting their Phone Number or ID (Aadhaar/Passport) triggers a system-wide lookup. A confirmation modal appears, instantly auto-populating their Name, Address, City, Company, and preferences.
- **Automated GST Scraping**: Integrated backend APIs reach out to authenticated GST endpoints (`sheet.gstincheck.co.in`) to securely fetch and lock legitimate Trade Names and Principal Addresses directly from a guest's GSTIN.
- **Nationality Toggles**: Smoothly handles dynamic verification requirements, swapping between Aadhaar/PAN fields for Indian Nationals, and strictly locked Passport/Visa fields for Foreign Nationals.

### 2. 💸 Advanced Billing & Duration Engine
We stripped away manual calendar math by building a highly specialized timing and rate engine perfectly suited for harsh hotel turnover times:
- **The 1-Hour Grace Period**: Checkout durations aren't loosely calculated by calendar days; they rely on strict `date-fns` minute-by-minute calculations mapping 24-hour stay blocks. If a guest overstays a stringent 60-minute grace window past their checkout limit, the system gracefully forces a full additional day onto their base rent.
- **Physical Capacity Matrices**: Built-in logic computes absolute physical constraints. If a single-capacity room receives a check-in parameters of 2 or more individuals, it automatically isolates the overflow count and silently injects extra-guest pricing flat fees directly into the final receipt.

### 3. 🔔 Proactive Alarm & Snooze Architecture
The application actively combats missed checkouts using a globally injected `CheckoutReminders` background daemon:
- The system constantly iterates over memory to find active stays overlapping a 1.5-hour imminent expiration window. 
- If detected, an aggressive alert mounts over the UI. 
- Operators can choose to immediately **Extend** the physical stay (which re-calculates the final bill into the future), or **Snooze** the reminder entirely, pushing it to local persistent memory so it doesn't bother the operator until a specified fallback time.

### 4. ⚡ Local-First Synchronization
Using Zustand configured with custom Local Storage persistence engines (`hms-storage-v4`), checking a guest in takes absolutely 0 milliseconds of network loading capability on the User Interface.
Under the hood, background asynchronous threads handle Firebase integration—quietly closing out active documents, mutating Firestore room statuses to `OCCUPIED` or `AVAILABLE`, and pushing financial data heavily abstracted away from the user.

### 5. 📊 Data-Driven Analytics & Cryptographic History
The system boasts a massive **Immutable Ledger** mapping out every single checkout record ever performed globally.
- **History Module**: Capable of slicing via Room, Date, Name, Payment Mode or Outstanding Balance in real-time.
- **Analytics Dashboard**: Aggregates metadata into stunning Recharts graphical areas, breaking down Revenue metrics, Corporate Client densities, and localized Payment distributions for instantaneous visualization.
- **Summary Reports**: A beautifully structured, black-and-white, print-ready CSS engine specifically built for A4 daily closure exports required by hotel auditors.

### 6. 🔒 Enterprise Security & Graphical Welcome
Equipped with strict zero-trust **Firebase Authentication**, the application entirely locks out unauthorized personnel via both Google Account and Manual Credential validation methods. It additionally features a stunning, performance-optimized Three.js generative Aurora Shader running silently at 60fps purely for operator aesthetic comfort on the main access screen.

---

## 🚀 Getting Started

**1. Clone & Install**
```bash
git clone https://github.com/yourusername/vaishnavi-hotel-manager.git
cd vaishnavi-hotel-manager
npm install
```

**2. Setup Environment Variables**
Configure your `.env.local` to securely hook up your Firebase Firestore and Auth projects.
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
# ...
```

**3. Run the Turbopack Engine**
```bash
npm run dev
```

---
*Architected and engineered for zero-friction front-desk management.*
