# 📐 DraftSmith AI — AI-Assisted CAD Prompt Generator

Describe a mechanical part in plain English and get a complete, CAD-ready specification — dimensions, material recommendations, GD&T tolerances, surface finishes, and step-by-step modeling instructions for SolidWorks, Fusion 360, or AutoCAD — powered by Claude.

---

## 🚀 Features

- **Plain-English Input** — Describe any mechanical part in natural language
- **9 Part Categories** — Shafts, brackets, gears, housings, flanges, pulleys, and more
- **7 Manufacturing Processes** — CNC Machining, 3D Printing (FDM/SLA), Sheet Metal, Injection Molding, Casting
- **Material Recommendation Engine** — Primary material + 2 alternatives with tradeoffs
- **Full Dimension Table** — Feature, value, unit, and tolerance for every key dimension
- **GD&T Callouts** — Flatness, position, concentricity, parallelism, etc. with datums
- **Surface Finish Recommendations** — Per-feature finish specs (e.g. Ra 1.6 µm)
- **Step-by-Step CAD Modeling Instructions** — 8-14 sequential, numbered steps to rebuild the part feature-by-feature
- **Manufacturing & DFM Notes** — Process-specific cautions and design-for-manufacturing tips
- **Example Part Loader** — Pre-filled NEMA 17 motor bracket example
- **Export Full Spec** — Download as a Markdown file with tables

---

## 🛠️ Tech Stack

- React 18 + Vite
- Claude claude-sonnet-4-20250514 API (structured JSON output)
- Lucide React icons
- CSS Modules — blueprint/drafting-table visual theme

---

## ⚙️ Setup

```bash
git clone https://github.com/YOUR_USERNAME/draftsmith-ai.git
cd draftsmith-ai
npm install
npm run dev
```

Open `http://localhost:5173`

---

## 🌐 Deploy

**Vercel (recommended):**
1. Push to GitHub
2. Import at vercel.com → Deploy (no env vars needed)

**Netlify:**
```bash
npm run build
# Drop /dist folder at netlify.com/drop
```

---

## 📖 How to Use

1. Enter your Claude API key (stored in browser localStorage)
2. Describe your part in plain English — mention key features, approximate sizes, holes, bores, and how it connects to other parts
3. Select **Part Category**, **Manufacturing Process**, and optionally a **Material Preference**
4. Click **Generate CAD Spec**
5. Browse the 5 result tabs:
   - **Dimensions** — full dimension table
   - **Material & Tolerances** — recommended material, alternatives, surface finishes
   - **GD&T Callouts** — geometric tolerancing symbols and values
   - **CAD Modeling Steps** — numbered feature-by-feature instructions
   - **Manufacturing Notes** — DFM tips for your chosen process
6. **Export** the full spec as Markdown

---

## How It Works

The app sends your part description, category, process, and material preference to Claude with a system prompt requesting structured JSON output. The response includes dimensions, materials, GD&T data, and CAD steps, which are parsed and rendered into interactive tabs. Students can use the exported spec directly as a reference while building the part in their CAD tool of choice.

---

## 📁 Project Structure

```
draftsmith-ai/
├── index.html
├── vite.config.js
├── package.json
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.module.css
    └── index.css
```

---

## 🎓 Academic Context

Part of a 10-project AI engineering tools series demonstrating practical generative AI applications across engineering disciplines.

**Built with:** Claude API · React · Vite

## 📄 License
MIT — Free for educational use.
