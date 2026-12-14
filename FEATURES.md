# FindIt – Detailed Features & Functionality

Author: **Aleesha Akram** (INFT242101029) · Group member: Sana Solangi (INFT242101023) · BSIT-6A, KFUEIT · Supervisor: Mr. Huzaifa Maqbool

## 1. Pages
| Page | Address | Purpose |
|---|---|---|
| Splash | `#splash` | Start screen with KFUEIT logo, project name and **Get Started** button. Navbar and footer are hidden here. |
| Home | `#home` | Hero section, statistics, "How it works" (Upload → AI Matches → Get it back), recently found items, call-to-action. |
| Report Lost | `#lost` | Form for a lost item; shows the top 3 AI matches on the right. |
| Report Found | `#found` | Form for a found item; item is sent to the admin. |
| Browse | `#browse` | All approved items with search, Found/Lost filter and category filter. |
| About & Contact | `#about` | About text, FAQ, contact form. |
| Admin | `#admin` | Password-protected approval panel (link in the footer). |

The site is a single `index.html`; `script.js` shows one page at a time according to the URL hash (`route()`).

## 2. Item data
Every report is an object saved in the browser (`localStorage`, key `findit`):

| Field | Meaning |
|---|---|
| id | Unique id (`u` + timestamp) |
| type | `lost` or `found` |
| name, desc, loc, contact | Text details entered by the user |
| cat | Category: Wallet, Keys, ID Card, Phone, Bottle, Other |
| img | Photo as a small JPEG data URL (160×160) |
| f | Colour histogram (64 numbers) used for matching |
| date | Display time ("Just now") |
| status | `pending`, `approved` or `rejected` |

The 8 sample found items come from `images.js` (photos) and the `PH` list in `script.js` (names, categories, locations).

## 3. Main workflows

### 3.1 Report a lost item and get matches
1. User fills the form (photo optional). **Load demo item** fills it with a flipped copy of the brown-wallet photo.
2. On **Find Matches** `submit('lost')` saves the report as *pending*.
3. The report is compared with the sample items and all **approved** found items using `score()`.
4. The 3 best results are displayed with a percentage bar. If the best score is 50% or more it is marked **BEST MATCH**, together with the location and collection point.

### 3.2 Report a found item
`submit('found')` saves the item as *pending* and shows a confirmation. It is **not** visible in Browse or matching until the admin approves it.

### 3.3 Admin approval
1. Admin opens `#admin` and enters the password (`ADMIN_PASS` in `script.js`). The login is kept in `sessionStorage` until logout or the tab is closed.
2. Counters show Total / Pending / Approved / Rejected; tabs filter the list.
3. **Approve** → item becomes public. **Reject** → item stays hidden. **Delete** → item removed permanently (with confirmation).

### 3.4 Browse and search
`render()` combines three filters: text search (name, description, location), type (All / Found / Lost) and category chips. Only approved items and the sample items are shown.

## 4. Matching algorithm
```
score = 0.55 × imageSimilarity + 0.20 × textSimilarity + 0.25 × categoryMatch
```
(If either item has no photo: `0.6 × categoryMatch + 0.4 × textSimilarity`.)

- **imageSimilarity** – `feat()` draws the centre of the photo on a 24×24 canvas and counts pixels into a 4×4×4 RGB histogram (64 bins). `imgSim()` compares two histograms by summing the minimum of each bin (histogram intersection, value 0–1).
- **textSimilarity** – `txt()` splits name + description into lowercase words (3+ letters) and returns shared words ÷ the smaller word set.
- **categoryMatch** – 1 if both categories are equal, else 0.

## 5. Important functions in `script.js`
| Function | Role |
|---|---|
| `route()` | Shows the page named in the URL hash, updates navbar highlight |
| `form(t)` | Builds the lost/found form and handles photo upload |
| `thumb(img)` | Crops the photo to a square and shrinks it to 160×160 |
| `feat(img)` | Extracts the colour histogram |
| `score(l, f)` | Final match percentage |
| `demo()` | Fills the form with demo data |
| `submit(t)` | Saves a report; shows matches (lost) or confirmation (found) |
| `render()` | Draws Home, Browse cards and filters |
| `alogin()` / `alogout()` | Admin login / logout |
| `setS(id, status)` / `del(id)` | Approve, reject, delete |
| `adm()` | Draws the admin panel |
| `esc()` | Escapes user text before it is shown (XSS protection) |

## 6. Design
Navy-blue and green theme taken from the KFUEIT logo with gold accents on the splash page; headings use Playfair Display and text uses Poppins (both bundled in `fonts.css`). Colours are CSS variables at the top of `style.css`. The layout is responsive with a hamburger menu below 760 px.

## 7. Offline operation
Fonts (`fonts.css`), logo (`logo.png`) and sample photos (`images.js`) are inside the project, so no internet connection is needed.

## 8. Testing performed
| Test | Expected result | Result |
|---|---|---|
| Open site | Splash page, **Get Started** opens Home | Pass |
| Report Lost → Load demo item → Find Matches | Brown leather wallet is Best Match (91%), then tan wallet (47%) | Pass |
| Report Found → submit | Item pending, not in Browse | Pass |
| Admin login (correct password) → Approve | Item appears in Browse | Pass |
| Browse | 8 sample items shown | Pass |
