<p align="center">
  <img src="assets/banner.png" alt="Discord Account Manager Banner" width="70%">
</p>

<p align="center">
  Discord Account Manager is a modern browser extension that allows you to quickly switch between multiple Discord accounts, organize your accounts with folders, inspect Discord profile badges, and manage tokens securely in local storage.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/daibnnodfmdiodinihdmelconnbfgefo"><img src="https://img.shields.io/chrome-web-store/users/daibnnodfmdiodinihdmelconnbfgefo?label=users&color=5865F2" alt="Chrome Web Store Users"></a>
  <a href="https://chromewebstore.google.com/detail/daibnnodfmdiodinihdmelconnbfgefo"><img src="https://img.shields.io/chrome-web-store/rating/daibnnodfmdiodinihdmelconnbfgefo?label=rating&color=f0b232" alt="Chrome Web Store Rating"></a>
  <a href="https://chromewebstore.google.com/detail/daibnnodfmdiodinihdmelconnbfgefo"><img src="https://img.shields.io/chrome-web-store/v/daibnnodfmdiodinihdmelconnbfgefo?label=chrome%20web%20store&color=blue" alt="Chrome Web Store Version"></a>
  <a href="https://github.com/lawerth/Discord-Account-Manager/stargazers"><img src="https://img.shields.io/github/stars/lawerth/Discord-Account-Manager?color=yellow" alt="GitHub Stars"></a>
  <img src="https://img.shields.io/github/manifest-json/v/lawerth/Discord-Account-Manager?label=version&color=blue" alt="Version">
  <img src="https://img.shields.io/badge/manifest-v3-orange.svg" alt="Manifest">
  <img src="https://img.shields.io/badge/firefox-140%2B%20%7C%20android%20142%2B-FF7139?logo=firefox&logoColor=white" alt="Firefox Support">
  <img src="https://img.shields.io/github/license/lawerth/Discord-Account-Manager?color=green" alt="License">
</p>

---

# ✨ Features

- **🚀 Multi-Account Switching:** Save multiple Discord accounts with live avatars, presence indicators, and one-click switching.
- **📁 Color-Coded Folders & Drag-and-Drop:** Organize accounts into collapsible colored folders and reorder accounts or folders seamlessly.
- **🔍 Instant Search:** Filter accounts and folders by display name, username, or folder name in real time.
- **🏅 Profile Badges:** View visible and hidden profile badges with a Discord-style hover card, two-column Badges panel, progress bars, tier milestone grids.
- **👤 Rich Account Details:** Inspect profile banner and avatar, User ID, token, creation date, email/verification, phone, 2FA status, Nitro tier, and folder assignment.
- **⚡ Auto Extract & Multiple Add Modes:** Extract the active Discord tab token in one click, paste single or bulk `.txt` tokens, or sign in via `discord.com/login` without disturbing existing sessions.
- **🩺 Health Checks & Backups:** Bulk validate saved tokens with health summaries and export or restore full JSON backups.
- **🎨 9 Themes & 13 Languages:** Switch between `Discord Dark`, `AMOLED`, `Light`, `Midnight Blurple`, `Retro Storm`, `Neon Nights`, `Sunset`, `Mint Apple`, and `Hanami` across 13 localized UI languages.
- **🛡️ Local-Only Privacy:** Tokens are stored exclusively in browser local storage and never transmitted to external third-party servers.
- **🌐 Cross-Browser & Mobile Support:** Works on Chromium browsers (Chrome, Edge, Brave) as well as Firefox (Desktop & Android).

---

# 📸 Screenshots

<table>
  <tr>
    <td align="center"><b>Account List</b><br><img src="assets/screenshot-1.png" alt="Account List &amp; Badge Hover Preview" width="100%"></td>
    <td align="center"><b>Badges Panel</b><br><img src="assets/screenshot-2.png" alt="Discord-Style Badges Panel" width="100%"></td>
  </tr>
  <tr>
    <td align="center"><b>Account Details Modal</b><br><img src="assets/screenshot-3.png" alt="Account Details Modal" width="100%"></td>
    <td align="center"><b>Settings</b><br><img src="assets/screenshot-4.png" alt="Settings &amp; Visible Badges Control" width="100%"></td>
  </tr>
</table>

---

# 🛠️ Installation

### Chrome Web Store
1. [Click here](https://chromewebstore.google.com/detail/daibnnodfmdiodinihdmelconnbfgefo) to open the application page.
2. Install the application in your browser by clicking the **Add to Chrome** button.

# 🛠️ Manual Installation

### Chromium (Chrome, Edge, Brave)
1. Download this repository to your local storage: [Discord Account Manager](https://github.com/lawerth/Discord-Account-Manager/archive/refs/heads/main.zip)
2. Open your browser and navigate to the extensions page: `chrome://extensions`
3. Enable **Developer Mode** in the top right corner.
4. Click the **Load unpacked** button.
5. Select the main project folder you downloaded.

### Firefox
1. Download or clone this repository and run `node scripts/build.mjs firefox` to generate `builds/<version>-firefox.zip`.
2. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on...** and select the generated `builds/<version>-firefox.zip` archive.

---

# ⚠️ Security Warning

This extension is open-source and designed for your security. However, **your Discord Token is just like your password.** Please do not share your tokens with anyone. The extension stores your data only in your local browser and does not perform any external data transfer.

---

# 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for more information.
