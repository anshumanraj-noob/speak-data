# BolBahi - Voice Sales Logger

**Speak your sales. We handle the rest.**

BolBahi is an offline-first Progressive Web App (PWA) built for salespeople and small businesses to log daily sales using voice or quick text input in Hindi+English, Bengali, and English, edit entries via touch or voice, and export daily reports.

## Features

- **Voice & Text Sales Entry**: Log items, quantities, prices, customer names, and payment status naturally (Hindi+English, Bengali, English).
- **Live Audio Waveform & Transcript**: Real-time visual feedback while speaking, plus a built-in text simulator for testing without a microphone.
- **Voice & Inline Editing**: Tap any cell to edit or use voice commands like `"change row 3 price to 1,200"`.
- **Offline-First PWA**: Powered by a Service Worker (`sw.js`) and local storage so sales are saved even without internet.
- **Daily Report Export**: Generate and share daily sales reports (with SheetJS Excel support).

## Run with Docker

### Option 1: Docker Compose (Recommended)

```bash
docker compose up --build -d
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

To stop:

```bash
docker compose down
```

### Option 2: Docker CLI

```bash
docker build -t bolbahi .
docker run -d -p 8080:80 --name bolbahi-app bolbahi
```

Then open [http://localhost:8080](http://localhost:8080).

## Project Structure

```text
bolbahi/
├── index.html          # Main PWA entry point
├── manifest.json       # Web App Manifest
├── sw.js               # Service Worker for offline caching
├── css/
│   └── styles.css      # App styles
├── js/
│   ├── app.js          # App initialization & state
│   ├── parser.js       # Multilingual sales transcript parser
│   ├── report.js       # Daily report & Excel export
│   ├── speech.js       # Web Speech API & audio waveform
│   ├── storage.js      # LocalStorage persistence
│   └── ui.js           # UI rendering & interactions
├── Dockerfile          # Nginx Alpine container setup
└── docker-compose.yml  # One-command container orchestration
```
