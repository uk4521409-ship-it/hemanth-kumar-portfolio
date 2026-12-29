# Hemanth Kumar — Developer Portfolio (Firebase Powered)

A modern, dark-navy and electric-blue developer portfolio built with **React**, **Vite**, **Tailwind CSS**, **Lucide React**, and **Firebase** (**Authentication**, **Cloud Firestore**, and **Storage**).

Manage every portfolio project from a secure **Admin Dashboard** — add, edit, publish/unpublish, delete, and upload screenshots with **zero code changes or redeployments**.

---

## Features

- **Dynamic Cloud Projects:** Real-time Firestore sync (`onSnapshot`) fetches published projects automatically and sorts by latest completion date.
- **Individual Project Details Page (`/projects/:id`):** Full project overview, problem statement, key features, technology stack, role, status, completion date, screenshot, GitHub & Live Demo links, and related projects.
- **Secure Admin Dashboard (`/admin`):**
  - Firebase Email/Password login restricted to the authorized admin UID
  - Add, edit, and delete projects (with confirmation modal)
  - One-click Publish / Unpublish toggle
  - Image upload to Firebase Storage with progress bar, preview, validation, and automatic cleanup on replace/delete
  - Search, status filters, live stats, and optional one-click starter data import
- **Production Security:** Locked-down `firestore.rules` (with schema validation) and `storage.rules` (image MIME & 5 MB limit) — no unrestricted public writes.
- **Polished UX:** Loading skeletons, error handling, empty states, form validation, toast notifications, and responsive dark-navy UI with electric-blue accents.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, React Router 6, Tailwind CSS 3, Lucide React
- **Backend / Cloud:** Firebase Authentication, Cloud Firestore, Firebase Storage
- **Hosting:** Vercel (`vercel.json` included with SPA rewrites & security headers)

---

## Project Structure

```text
hemanth-kumar-portfolio/
├── docs/
│   ├── FIREBASE_SETUP.md        # Complete Firebase, rules, admin & Vercel guide
│   └── sample-projects.json     # Optional starter Firestore documents
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── ImageUploader.jsx
│   │   │   ├── ProjectFormModal.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── layout/
│   │   │   ├── Footer.jsx
│   │   │   └── Navbar.jsx
│   │   ├── portfolio/
│   │   │   ├── ProjectCard.jsx
│   │   │   └── ProjectSkeleton.jsx
│   │   └── ui/
│   │       ├── EmptyState.jsx
│   │       ├── FirebaseSetupNotice.jsx
│   │       ├── StatusBadge.jsx
│   │       └── ToastContainer.jsx
│   ├── config/
│   │   ├── firebase.js          # Env-driven Firebase initialization & admin check
│   │   └── siteConfig.js        # Profile, skills, social & contact metadata
│   ├── context/
│   │   ├── AuthContext.jsx      # Firebase Auth state & authorization guard
│   │   └── ToastContext.jsx     # Toast notification provider
│   ├── pages/
│   │   ├── AdminDashboardPage.jsx
│   │   ├── AdminLoginPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── NotFoundPage.jsx
│   │   └── ProjectDetailsPage.jsx
│   ├── services/
│   │   └── projectService.js    # Firestore CRUD, real-time sync & Storage uploads
│   ├── utils/
│   │   └── validators.js        # Form & URL validation + date/slug helpers
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── firebase.json
├── firestore.indexes.json
├── firestore.rules
├── storage.rules
├── vercel.json
└── package.json
```

---

## Quick Start

```bash
npm install
cp .env.example .env   # fill in your Firebase web config & VITE_ADMIN_UID
npm run dev
```

For full instructions on **Firebase setup**, **Firestore database structure**, **Security Rules**, **Admin login setup**, and **Vercel deployment**, see **[docs/FIREBASE_SETUP.md](./docs/FIREBASE_SETUP.md)**.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
