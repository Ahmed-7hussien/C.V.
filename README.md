# Executive Web CV — Ahmed Mohamed Hussein Ali

A zero-dependency, data-driven, ATS-compliant Executive Web CV built with pure **HTML5, CSS3, and modular ES6 JavaScript**.

## Features

- **International CV Standardization (Harvard / Big 4 Finance & ATS)**: Reverse-chronological layout, active/past-tense action verbs, deduplicated experience bullets, and consolidated credentials.
- **Dynamic Experience Calculator**: Automatically computes total active professional years (`20+ Years`) and per-role tenures directly from `YYYY-MM` dates.
- **Interactive Domain Filtering**: Filter roles and highlight competencies by *Financial Reporting*, *External Audit*, *Regulatory & Governance*, or *Accounting Operations*.
- **Expand / Collapse Role Details**: Toggle individual role bullets or switch globally between *Compact View* and *Detailed View*.
- **Light / Dark Theme & Optional Photo Slot**: Toggle Executive Navy/Gold Light & Dark modes, and toggle the optional header photo (`assets/profile.jpg` with automatic `AM` monogram fallback).
- **Smart Contact Card (vCard + Pure-JS QR Code)**: Copy phone/email, download a standard `.vcf` contact card, and render live ISO/IEC 18004 SVG QR codes for either the CV URL or direct vCard contact import.
- **Dual-Mode PDF Export**:
  - **ATS-Compliant PDF (Recommended)**: Single-column monochrome layout with all bullets expanded and UI chrome/photos stripped.
  - **Executive Visual PDF**: Preserves the Navy & Gold header styling for human recruiters.

## Updating CV Data

1. Edit [`data/cv-data.json`](data/cv-data.json) (all text, provisional titles, dates, competencies, and `meta.canonicalUrl` for your hosted CV link).
2. Keep [`data/cv-data.js`](data/cv-data.js) synchronized if you also want double-clicking `index.html` over `file://` to reflect your edits.
3. *(Optional)* Place a headshot at `assets/profile.jpg`, set `"src": "assets/profile.jpg"` in `data/cv-data.json` (and `data/cv-data.js`), and toggle **Show Photo** in the top toolbar (or set `profile.photo.enabledByDefault` to `true`). Without an image file, **Show Photo** displays the executive `AM` monogram badge.

## Previewing Locally

- **Quick open**: Double-click `index.html` in any modern browser.
- **Local HTTP server (PowerShell, no Node.js required)**:
  ```powershell
  .\preview.ps1
  ```
  Then open `http://localhost:8080`.

## Hosting Free Online

Upload the entire folder to **GitHub Pages**, **Netlify Drop**, or **Cloudflare Pages** — no build step is required. Once hosted, set `meta.canonicalUrl` in `data/cv-data.json` (or rely on the live URL automatically) so the Contact QR code points directly to your published Web CV.
