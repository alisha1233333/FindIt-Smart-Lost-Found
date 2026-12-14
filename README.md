# FindIt – Smart Lost & Found System

A web-based lost & found system for **Khwaja Fareed University of Engineering & IT (KFUEIT), Rahim Yar Khan**.
Students report lost or found items with a photo, and the system suggests the closest matches with a percentage score. An administrator approves every report before it becomes public.

**Semester Project – BSIT-6A – 2026**

---

## Author

| | |
|---|---|
| **Name** | Aleesha Akram |
| **Roll No** | INFT242101029 |
| **Group member** | Sana Solangi (INFT242101023) |
| **Program** | BSIT-6A, Department of Information Technology |
| **University** | KFUEIT, Rahim Yar Khan |
| **Supervisor** | Mr. Huzaifa Maqbool |
| **GitHub** | https://github.com/alisha1233333 |
| **LinkedIn** | www.linkedin.com/in/alishba-akram-25783b443 |
**Signature:** *Aleesha Akram*  |  alisha |
---

Detailed documentation: [docs/FEATURES.md](docs/FEATURES.md) and [docs/FindIt-Project-Documentation.pdf](docs/FindIt-Project-Documentation.pdf)

## Table of Contents
1. [Problem Statement](#problem-statement)
2. [Features](#features)
3. [Technologies](#technologies)
4. [Project Structure](#project-structure)
5. [Installation & Setup Guide](#installation--setup-guide)
6. [How to Use](#how-to-use)
7. [How the Matching Works](#how-the-matching-works)
8. [Admin Approval Panel](#admin-approval-panel)
9. [Security Notes](#security-notes)
10. [Limitations](#limitations)
11. [Future Work](#future-work)

## Problem Statement
Students often lose wallets, keys, ID cards and phones on campus. There is no single searchable place to report or find them; people depend on WhatsApp groups, notice boards or repeated visits to the security office. FindIt provides one website for all lost and found reports, with photo-based matching.

## Features
- Splash page and Home page with university branding, "How it works" and recently found items.
- **Report Lost Item** – name, category, description, location, contact and photo. The top 3 matches are shown with a match percentage and a **Best Match** label.
- **Report Found Item** – submit a found item with photo and location.
- **Browse** – search box, Found/Lost filter and category filters (Wallet, Keys, ID Card, Phone, Bottle, Other).
- **Admin approval** – every new report is *Pending* until the admin approves it. Only approved reports appear in Browse and in matching.
- **Admin panel** – password login, counters (Total / Pending / Approved / Rejected), tabs, and Approve / Reject / Delete buttons.
- About, FAQ and Contact pages.
- Responsive design (mobile, tablet, laptop) with a hamburger menu.
- **Works offline** – fonts, logo and sample photos are included in the files.
- "Load demo item" button for quick demonstrations.

## Technologies
HTML5, CSS3, JavaScript (vanilla), Canvas API, browser `localStorage`. No framework, no backend and no database server are required.

## Project Structure
```
FindIt/
├── index.html      # All pages (Splash, Home, Lost, Found, Browse, About, Admin)
├── style.css       # Design and theme colours (CSS variables in :root)
├── admin.css       # Admin panel styles
├── fonts.css       # Offline fonts (embedded)
├── script.js       # Routing, forms, AI matching, admin logic
├── images.js       # Sample item photos (embedded, used by the site)
├── logo.png        # KFUEIT logo
├── run.bat         # Windows: start a small local server (no install needed)
├── serve.ps1       # Script used by run.bat
├── images/         # The same sample photos as normal image files (for reports/slides)
├── docs/
│   ├── FindIt-Project-Documentation.pdf   # Full project documentation
│   └── FEATURES.md                        # Detailed features, workflows and algorithm
├── LICENSE
└── README.md
```

## Installation & Setup Guide

### Requirements
- Google Chrome or Microsoft Edge (latest version)
- Nothing else. No Node.js, no database, no internet connection.

### Option 1 – Simplest (any computer)
1. Click **Code → Download ZIP** on GitHub, then **extract** the ZIP.
   (Or: `git clone https://github.com/alisha1233333/FindIt-Smart-Lost-Found.git`)
2. Open the extracted `FindIt` folder.
3. Double-click **`index.html`**.

### Option 2 – Windows local server
Double-click **`run.bat`**. A window opens and the site starts at `http://localhost:8080/index.html`. Keep the window open while using the site; close it to stop.

### Option 3 – VS Code
Open the folder in VS Code, install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

### Option 4 – Python
```bash
cd FindIt
python -m http.server 8080
```
Then open `http://localhost:8080/index.html`.

> Keep all files together in one folder. Copying only `index.html` will break the styles, fonts and logo.

### Admin password
The admin password is set in `script.js` on the line starting with `const ADMIN_PASS`. **Change it before using the project.**

## How to Use
1. Open the site and click **Get Started**.
2. **Lost something?** Open *Report Lost*, fill in the form (or press **Load demo item**) and click **Find Matches**.
3. **Found something?** Open *Report Found* and submit the item. It goes to the admin as *Pending*.
4. **Admin:** open the *Admin* link in the footer (or `index.html#admin`), log in, and Approve or Reject pending reports.
5. Approved reports now appear in **Browse** and are used for matching.

## How the Matching Works
The final score is a weighted sum of three parts:

| Part | Weight | Method |
|---|---|---|
| Photo colours | 55% | The centre of the photo is reduced to 24×24 pixels and a 64-bin RGB colour histogram is built. Two photos are compared by histogram intersection. |
| Category | 25% | 1 if both items have the same category, otherwise 0. |
| Text | 20% | Overlap of keywords between the name/description of the two items. |

The 3 highest-scoring approved found items are shown. A top score of 50% or more is labelled **Best Match**.
This is classical colour-feature matching, **not** deep learning.

## Admin Approval Panel
- Login with password.
- Counters: Total, Pending, Approved, Rejected.
- Tabs: Pending, Approved, Rejected, All.
- Each report shows photo, type, details, location, contact and time with **Approve / Reject / Delete** buttons.

## Security Notes
- Admin approval keeps fake or spam reports out of the public list.
- User text is escaped before it is shown on the page (protection against XSS).
- Photos are processed in the browser only; nothing is sent to any server.

## Limitations
- Matching is colour-based, so two items of similar colour may be confused.
- Data is saved in the browser (`localStorage`) of the same computer. There is no central database, so different computers do not share data.
- The admin password is checked inside the browser (`script.js`). Anyone who can read the code can see it, so this is suitable for a demonstration only, not for public deployment.
- No student login, notifications or ownership verification.
- Home page statistics are demo numbers.

## Future Work
- Server-side backend with a real database (Node.js + SQLite/MySQL or Firebase)
- Secure server-side admin login with password hashing, and student login with university email
- Deep-learning image matching (e.g. MobileNet / TensorFlow.js)
- Email/SMS notification when a match is found
- Mobile application

## License
MIT License – see [LICENSE](LICENSE).
© 2026 Aleesha Akram
