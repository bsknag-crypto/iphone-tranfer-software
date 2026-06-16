# iPhone Transfer - High Performance Desktop Utility

iPhone Transfer is a lightweight Windows utility designed for high-speed, local photo and video transfers between an iPhone and a Windows PC over USB. 

Crafted with a modern, dark user interface inspired by 3uTools, this application features a dual-mode engine:
1. **In-Browser Sandbox Simulator**: A complete, rich, highly-interactive environment for testing connections, multi-file imports, outbound folder creation schemes, transfer queues, and system preferences inside standard browser preview container sessions.
2. **Native Electron Client**: A fully written, production-wired desktop codebase employing Electron IPC bridging for native directory mapping, file-creation hierarchies, and hardware details query routines over USB.

---

## 📂 Project Structure

```
iphone-transfer/
│
├── package.json                 # Custom Electron and React dependency manifest
├── electron/                    # Electron Native Window Wrapper
│   ├── main.js                  # Main Application logic & Native Filesystem IPC Core
│   └── preload.js               # IPC Context Bridge security definitions
│
├── src/                         # React Frontend Interface
│   ├── App.tsx                  # Master application orchestrator & Transfer interval loop
│   ├── main.tsx                 # React DOM mount point
│   ├── index.css                # Global styles, fonts, scrollbars & title bar drag configurations
│   ├── types.ts                 # Shared Type Definitions
│   │
│   ├── components/
│   │   ├── Header.tsx           # Window titlebar chrome, connection indicator & USB toggle
│   │   └── Sidebar.tsx          # 3uTools side menu navigator with badge statuses
│   │
│   ├── pages/
│   │   ├── DevicePage.tsx       # Battery health radial metrics, storage bar charts, specs table
│   │   ├── PhotosPage.tsx       # Photo gallery grid/list views with multi-checkbox filters
│   │   ├── VideosPage.tsx       # Video gallery grid with duration stamp overlays and playbacks
│   │   ├── TransferPage.tsx     # Sequential queue scheduler showing active MB/s speed lines
│   │   └── SettingsPage.tsx     # Storage directories path-picker, custom timestamp subfolders
│   │
│   └── services/
│       ├── mediaStore.ts        # Mock camera DCIM directory files (HEIC, JPG, PNG, MP4, MOV)
│       └── electronService.ts   # Dual-mode layer (seamless browser vs native electron bridge)
```

---

## ⚡ Setup & Local Running Instructions

Follow these instructions to download, mount, and compile this application locally as a native Windows workspace application:

### Prerequisites
- Install **[Node.js](https://nodejs.org/)** (v18 or higher recommended).
- (Optional) Install **Apple Mobile Device Support** or **iTunes** on Windows. This configures the underlying Apple USB driver services.
- (Optional) Install **libimobiledevice** binaries inside your system environment PATH to support real, automated USB plug scan detection routines (the app falls back gracefully to a fully featured click-simulator layout if CLI tools are missing).

### Steps to Run
1. **Export Code**: Click the "Settings" gear icon in the Google AI Studio UI, choose **"Export as ZIP"**, and extract the contents to your development directory.
2. **Install Node Packages**:
   Open your termincal/cmd in the project root directory and install dependencies:
   ```bash
   npm install
   ```
3. **Run Dev Environment**:
   Run the following single script to boot both the hot-reloading Vite server and the Electron shell container simultaneously:
   ```bash
   npm run electron:dev
   ```
4. **Compile Native Windows Installer (.exe)**:
   Pack your application into a distributable installer using `electron-builder`:
   ```bash
   npm run electron:build
   ```
   The compiled `.exe` files and installers will wrap cleanly inside the newly created `/dist-electron` folder directory.

---

## 🚀 Key Features Implemented

*   **USB Connection Toggle**: Since physical USB ports are unreachable inside sandbox environments, we integrated a high-contrast pairing badge in the App Header. Single-clicking the badge triggers full mock pairing state transitions, unlocking photo galleries instantly!
*   **Sequential Transfer Scheduler**: Added a state-of-the-art interval processor which acts as a multi-threaded background copy planner. It processes files sequentially, simulates fluctuating upload and download bandwidth counts (e.g., `45 MB/s`), handles failures, and auto-initiates next operations.
*   **Automatic Subfolder Hierarchies**: Supports writing imports automatically into nested nested directory tracks based on files captured timestamp: `importPath/YYYY/MM/DD/file_name.JPG`.
*   **Multi-Checkbox Selection**: Grid Comfort, Grid Compact, and Detail List spreadsheet layouts supporting instant universal Select-All, Deselect-All, and batch download triggers.
