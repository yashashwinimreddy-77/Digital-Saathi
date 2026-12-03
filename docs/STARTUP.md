# Digital Saathi - Startup and Operations Guide

Welcome to **Digital Saathi (डिजिटल साथी / ಡಿಜಿಟಲ್ ಸಾಥಿ)**, an elderly-first multilingual digital literacy web application.

---

## 1. Zero-Configuration Demo Mode

Digital Saathi is engineered to run **100% out of the box with NO external dependencies**:
- **No Firebase account required:** Uses the built-in LocalStorage + JSON Seed adapter.
- **No Gemini API key required:** Uses high-quality, pre-verified rule-based responses in Indian languages.
- **No YouTube API key required:** Uses curated safe educational videos and automatically triggers the **Narrated Interactive Slideshow** for lessons pending video curation.

---

## 2. First-Time Setup

In your PowerShell or terminal in the project root:
```powershell
npm run setup
```
This command automatically:
1. Verifies your Node.js and npm versions.
2. Creates your `.env` file from `.env.example` if missing.
3. Installs all root, client, and server dependencies with pinned versions.

---

## 3. Daily Start & Running the App

To run both the server (port 5000) and the client (port 5173) concurrently:
```powershell
npm run dev
```
- **Web App URL:** [http://localhost:5173](http://localhost:5173)
- **API Health Check:** [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 4. One-Click Restart After PC Reboot (`start-digital-saathi.bat`)

Whenever your computer restarts or you want to start everything with a single action:
1. Double-click the file **`start-digital-saathi.bat`** in the project root.
2. The batch script will automatically:
   - Check Node.js and release ports 5173 and 5000 if occupied.
   - Start the backend and frontend dev servers.
   - Wait until `http://localhost:5000/api/health` responds healthy.
   - Automatically open `http://localhost:5173` in your default web browser.

---

## 5. Adding API Keys Later (Optional)

When you are ready to configure live cloud services, edit the `.env` file in the project root:

| Service | Environment Variable | What it unlocks |
| :--- | :--- | :--- |
| **Google Gemini** | `GEMINI_API_KEY` | Real-time conversational Voice Saathi & dynamic SMS scam analyzer via server proxy. |
| **YouTube Data API v3** | `YOUTUBE_API_KEY` | Automated beginner video search with strict safety filters. |
| **Firebase Cloud** | `FIREBASE_PROJECT_ID`<br>`FIREBASE_CLIENT_EMAIL`<br>`FIREBASE_PRIVATE_KEY` | Cloud Firestore sync across devices instead of local storage. |

*Note: Restart `npm run dev` after changing `.env` variables.*

---

## 6. Verification and Health Scripts

| Script | Purpose |
| :--- | :--- |
| `npm run check` | Runs full test suites for client and server, followed by the Vite production build. |
| `npm run test` | Runs unit tests (multilingual dictionary keys, video safety, health endpoint, rule fallbacks). |
| `npm run free-ports` | Immediately frees ports 5173 and 5000 on Windows. |
| `npm run build` | Builds production bundles for client and verifies server build. |

---

## 7. Troubleshooting Table

| Issue / Error | Likely Cause | Exact Solution |
| :--- | :--- | :--- |
| **Port 5173 or 5000 already in use** | A previous Node or background process didn't terminate cleanly. | Run `npm run free-ports` in your terminal, or kill the process in Task Manager. |
| **PowerShell script execution policy error** | PowerShell execution policy is restricted (`PSSecurityException`). | Run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` in PowerShell, or use `npm.cmd run dev`. |
| **`localhost refused to connect`** | Dev servers are not currently running. | Run `npm run dev` or double-click `start-digital-saathi.bat`. |
| **Microphone or Speech Recognition not working** | Browser permissions or browser lacks Web Speech API for that dialect. | Check Chrome/Edge address bar microphone permissions, or use the on-screen large tap-to-choose question buttons. |
| **Blank Screen** | JavaScript runtime error or server proxy misconfiguration. | Open browser console (F12) to inspect errors. Ensure `npm run dev` started both client and server. |
| **npm install fails** | Network timeout or cache conflict. | Run `npm.cmd cache clean --force` and rerun `npm run setup`. |
