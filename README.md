# StockScan — Inventory Management App

A mobile-friendly inventory management web app with barcode/QR scanning, owner dashboard, and email notifications. Deployable to GitHub Pages with zero build step.

---

## Quick Start

### Prerequisites
- A [GitHub](https://github.com) account
- [Git](https://git-scm.com/downloads) installed (includes Git Bash on Windows)
- A free [EmailJS](https://www.emailjs.com) account *(for email notifications — optional)*

---

## Deployment to GitHub Pages

Open **Git Bash** (Windows) or your terminal (Mac/Linux) and run these commands:

```bash
# 1. Navigate to the folder containing these files
cd path/to/inventory-app

# 2. Initialize a git repository
git init

# 3. Add all files
git add .

# 4. Make your first commit
git commit -m "Initial deploy"

# 5. Add your GitHub repository as the remote origin
#    Replace YOUR_USERNAME and YOUR_REPO_NAME with your actual GitHub username and repo name
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# 6. Push to GitHub
git branch -M main
git push -u origin main
```

### Enable GitHub Pages

1. Go to your repository on **github.com**
2. Click **Settings** → **Pages** (in the left sidebar)
3. Under **Source**, select **Deploy from a branch**
4. Choose **main** branch and **/ (root)** folder
5. Click **Save**

Your site will be live at:
`https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`

*It may take 1–3 minutes to deploy on first publish.*

---

## Setting Up Email Notifications

Email notifications are sent when items are checked out. This uses [EmailJS](https://www.emailjs.com) — a free client-side email service.

### Step-by-step

1. **Create an account** at [emailjs.com](https://www.emailjs.com) (free tier: 200 emails/month)

2. **Add an Email Service**
   - Dashboard → Email Services → Add New Service
   - Choose Gmail (or any provider)
   - Follow the auth steps
   - Copy your **Service ID** (looks like `service_abc1234`)

3. **Create an Email Template**
   - Dashboard → Email Templates → Create New Template
   - In the template body, use these variables exactly:
     ```
     Item: {{item_name}}
     Barcode: {{barcode}}
     Quantity checked out: {{quantity}}
     Time: {{timestamp}}
     Store: {{store_name}}
     ```
   - Set **To Email** field to: `{{to_email}}`
   - Copy your **Template ID** (looks like `template_xyz5678`)

4. **Get your Public Key**
   - Account → General → Public Key
   - Copy it (looks like `AbCdEfGhIjKlMnOp`)

5. **Enter credentials in the app**
   - Open your deployed site
   - Click **Owner's Page** (enter your PIN)
   - Click **Settings**
   - Fill in: Notification Email, Public Key, Service ID, Template ID
   - Click **Save**, then **Send Test Email** to verify

---

## Features

| Feature | Description |
|---------|-------------|
| 📷 Barcode & QR scanning | Uses device camera via html5-qrcode library |
| 📤 Check Out mode | Decreases stock, logs transaction, sends email |
| 📥 Add / Restock mode | Add new items or restock existing ones |
| ⌨️ Manual entry | Fallback when camera isn't available |
| 🔐 Owner's Page | PIN-protected dashboard with charts and full inventory |
| 📊 Dashboard | Stats, 7-day sales chart, low-stock alerts, transaction history |
| 🟢 Active Sessions | Shows devices currently using the app (same-browser approximation) |
| ⚙️ Settings | Email config, PIN change, color themes, data export |
| 🎨 Themes | 5 presets + custom color picker |
| 📱 Mobile-first | Responsive design optimized for phone use |
| 💾 Offline storage | All data stored in browser localStorage |

---

## File Structure

```
inventory-app/
├── index.html        ← Home page (scanner)
├── owner.html        ← Owner dashboard
├── settings.html     ← Settings page
├── css/
│   └── styles.css    ← All styles
├── js/
│   ├── store.js      ← Data persistence (localStorage)
│   ├── theme.js      ← Color theme management
│   ├── email.js      ← EmailJS integration
│   └── ui.js         ← Shared UI components
└── README.md
```

---

## Customization

All settings are configurable from the **Settings** page (no code editing needed):

- **Store name** — displayed in the header
- **Color theme** — 5 presets or custom colors
- **Low-stock threshold** — default is 5 units
- **PIN** — default 6-digit PIN, changeable any time
- **Email** — notification address and EmailJS credentials

---

## Data & Privacy

- All inventory data is stored in your **browser's localStorage** — it never leaves your device
- No server, no database, no third-party data storage (except emails sent via EmailJS)
- Use the **Export JSON** button in Settings to download a backup
- Clearing browser data or using a different browser will reset the app

---

## Troubleshooting

### Camera won't start
- Make sure you're accessing the site over **https://** (GitHub Pages always uses HTTPS ✓)
- Allow camera permissions when the browser asks
- On iOS, camera scanning works in Safari; Chrome on iOS has camera limitations
- Use manual barcode entry as a fallback

### Site not loading after push
- Wait 2–3 minutes; GitHub Pages can be slow on first deploy
- Make sure `index.html` is at the **root** of the repository (not inside a subfolder)
- Check repository Settings → Pages to confirm it's enabled

### Fonts not loading
- The app uses Google Fonts via CDN; requires internet connection
- If fonts are blocked, the app falls back to system sans-serif fonts gracefully

### Email notifications not sending
- Verify all three EmailJS credentials are saved in Settings
- Check that your EmailJS template uses the exact variable names listed above
- Use the **Send Test Email** button to diagnose
- Check your EmailJS dashboard for quota and error logs
- Free tier is limited to 200 emails/month

### Lost PIN
- If you forget your PIN and can't log in, you can reset it by opening browser DevTools (F12) → Console and running:
  ```javascript
  localStorage.removeItem('inv_settings');
  location.reload();
  ```
  This resets settings to defaults (inventory and transactions are preserved).

---

## Technical Notes

**"Who's Online" Limitation:** The active sessions indicator uses localStorage heartbeats. It accurately tracks multiple tabs in the same browser. Different devices (phones, other computers) will only appear if they share the same browser storage origin, which only occurs within the same browser profile. This is the best achievable without a backend server.

**PIN Security:** The PIN is stored as a hashed value (FNV-32 hash), not plaintext. It provides a UI-level access gate, not cryptographic security — anyone with browser DevTools access could view localStorage. This is appropriate for its intended use case.

**Offline Support:** The app works offline after the first load (CDN libraries are cached by the browser). Barcode scanning and all data operations work without internet. Email notifications require internet connectivity.
