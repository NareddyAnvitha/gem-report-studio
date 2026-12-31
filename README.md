# Gem & Jewellery Report Studio

A local-first **Diamond, Gemstone & Jewellery Report Generation System** built with React, TypeScript, Vite, Tailwind CSS, IndexedDB (Dexie), and Electron. Designed to run offline both in **Google Chrome** and as a **Windows Desktop Application**.

## Features

- **Three Certificate Categories:**
  - **Diamond Report (`DIA-`):** Predefined diamond grading fields (`Carat Wt`, `Clarity`, `Colour`, `Cut` sub-fields `AV-Table%`, `AV-Pav%`, `AV-Crown`, `AV-Girdle`, `Sym'ry/Finish`, `Dim's(mm)`, `Fluorescence`, `Comments`), specimen image upload, and 2 uploadable cutting diagram slots.
  - **Gemstone Report (`GEM-`):** `GEM REPORT` layout with `Shape`, `Cut`, `Carat Wt`, `Dim's`, `Transparency`, `Color`, `Fluorescence`, and `Comments`.
  - **Jewellery Report (`JWL-`):** `JEWELLERY CERTIFICATE` layout for mounted jewellery and diamonds.
- **2-Sided Certificate Preview & PDF Export:**
  - **Side 1:** Certificate front matching the lab card layout, with auto-populated `DD-MM-YYYY` date and `JetBrains Mono` certification numbers (with an optional `Edit / Use Auto` manual override).
  - **Side 2:** Category-specific **Terms and Conditions** backside (numbered `1–10` for Gemstone; GIA Clarity/Color grading chart + Terms for Diamond & Jewellery).
  - **Download PDF:** Exports a 2-page PDF (`<CertificationNumber>.pdf`) preserving high-resolution specimen and cutting images.
- **Typography & Branding:**
  - Customizable font family, size, bold, italic, and alignment for Header and Identification fields using locally bundled fonts (`Inter`, `JetBrains Mono`, `Playfair Display`, `Merriweather`).
  - Auto-saved Header/Footer branding fields and optional **Security Hologram** PNG/JPG upload.
- **Daily Report Dashboard & History:**
  - Real-time daily counts (`Total Reports Today`, `Diamond`, `Gemstone`, `Jewellery`) persisted offline in IndexedDB.
  - Searchable **History** drawer to reopen previously generated certificates.

## Getting Started

### Prerequisites
- Node.js (v20+ recommended) and npm

### Install Dependencies
```bash
npm install
```

### Run in Google Chrome (Development)
```bash
npm run dev
```
Open `http://localhost:5173` in Google Chrome.

### Production Web Build
```bash
npm run build
```

### Run / Build Windows Desktop App (Electron)
- Launch the built app in Electron:
  ```bash
  npm run electron:start
  ```
- Package a portable Windows `.exe` into `release/`:
  ```bash
  npm run electron:build
  ```

## Project Structure

```text
├── electron/
│   └── main.cjs                         # Electron main process
├── src/
│   ├── components/
│   │   ├── CertificateBackPreview.tsx   # Side 2 (Terms & Conditions)
│   │   ├── CertificatePreview.tsx       # Side 1 (Diamond / Gemstone / Jewellery)
│   │   ├── DailyDashboardBar.tsx        # Daily activity summary bar
│   │   ├── HistoryDrawer.tsx            # Saved certificates search drawer
│   │   └── TypographyControls.tsx       # Font, size, style & alignment toolbar
│   ├── db/
│   │   └── reportDb.ts                  # Dexie IndexedDB schema & queries
│   ├── types/
│   │   └── report.ts                    # TypeScript models & category metadata
│   ├── utils/
│   │   ├── dateAndId.ts                 # Date formatting & certificate numbering
│   │   └── pdfExport.ts                 # 2-page PDF generation (html-to-image + jsPDF)
│   ├── App.tsx                          # Main editor & live preview workspace
│   └── index.css                        # Tailwind CSS & local font imports
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
