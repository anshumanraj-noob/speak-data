# 🎤 Speak Data — Voice Sales Logger

> **Speak your sales. We handle the rest.**

**Submission for Scaler Hackathon Fest 2026**

Speak Data is an offline-first **Progressive Web App (PWA)** that empowers salespeople and small-business owners to log daily sales **hands-free**, using natural voice input in Hindi+English, Bengali, or English. No internet needed. No data entry forms. Just speak.

---

## 🚀 The Problem

Street vendors, field sales agents, and small-business owners in India lose track of daily sales because:
- Spreadsheets are too slow on mobile
- Typing in a noisy market is hard
- No offline support — internet is unreliable

## 💡 The Solution

**Speak Data** lets you say:
> *"15 inverter stand bika, ₹1,000 each, Nirmal Furniture ko, payment pending"*

…and it instantly logs a structured sales entry — quantity, price, customer, payment status — all from voice.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎤 **Multilingual Voice Entry** | Hindi+English (Hinglish), Bengali, and English supported via Web Speech API |
| 📊 **Live Audio Waveform** | Real-time visual feedback while you speak |
| ✏️ **Voice & Inline Editing** | Tap any cell to edit, or say `"change row 3 price to 1200"` |
| 📴 **100% Offline-First** | Service Worker + LocalStorage — works with zero internet |
| 📤 **Daily Report Export** | One-tap Excel/text report to share with the owner |
| 🧪 **Built-in Simulator** | Test without a mic using the demo text input |
| 📱 **Installable PWA** | Add to Home Screen like a native app |
| 🐳 **Docker Ready** | One command to run anywhere |

---

## 🏗️ Tech Stack

- **Frontend**: Vanilla JS, HTML5, CSS3 (zero dependencies, zero build step)
- **Voice**: Web Speech API (SpeechRecognition)
- **Storage**: LocalStorage + Service Worker Cache
- **Export**: SheetJS (Excel)
- **Container**: Nginx Alpine via Docker

---

## 🧪 Testing & Voice AI Setup

1. Open the app in Chrome (mobile or desktop).
2. You can test immediately using the built-in **Simulator** or **Browser Built-in** speech.
3. For **Groq Whisper AI** voice recognition & smart Hinglish/multilingual parsing:
   - Open **Settings (⚙️)** in the top bar.
   - Under **Speech Engine**, keep `Auto (Whisper if key set, else Browser)` or select `Whisper AI — Groq`.
   - Paste a free Groq API key (from [console.groq.com](https://console.groq.com), starts with `gsk_...`) into **Whisper API Key (Groq / OpenAI)** (for hackathon judges, use the test key provided in the submission notes).
   - Save Settings and tap the **Mic** button to speak (e.g., *"15 inverter stand bika, 1000 each, Nirmal Furniture ko, payment pending"*).

---

## 🐳 Run with Docker

### Option 1: Docker Compose (Recommended)

```bash
git clone https://github.com/YOUR_USERNAME/speak-data.git
cd speak-data
docker compose up --build -d
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

To stop:

```bash
docker compose down
```

### Option 2: Docker CLI

```bash
docker build -t speak-data .
docker run -d -p 8080:80 --name speak-data-app speak-data
```

---

## 📁 Project Structure

```text
speak-data/
├── index.html          # Main PWA entry point
├── manifest.json       # Web App Manifest (PWA metadata)
├── sw.js               # Service Worker for offline caching
├── Dockerfile          # Nginx Alpine container setup
├── docker-compose.yml  # One-command container orchestration
├── css/
│   └── styles.css      # Responsive mobile-first styles
└── js/
    ├── app.js          # App initialization & state management
    ├── parser.js       # Multilingual sales transcript parser
    ├── report.js       # Daily report & Excel export
    ├── speech.js       # Web Speech API & audio waveform
    ├── storage.js      # LocalStorage persistence layer
    └── ui.js           # UI rendering & interactions
```

---

## 🎯 Target Users

- 🛒 Street vendors & market sellers
- 🏭 Field sales agents for distributors
- 🏪 Small kirana / retail store owners
- 📦 Delivery & dispatch teams

---

## 🔮 Future Roadmap

- [ ] WhatsApp report sharing integration
- [ ] Multi-salesperson owner dashboard
- [ ] Cloud sync with Firebase (optional)
- [ ] Support for more Indian languages (Tamil, Telugu, Marathi)
- [ ] AI-powered sales insights

---

## 👥 Team

Built with ❤️ for the **Scaler Hackathon Fest 2026**

---

## 📄 License

MIT License — free to use, modify, and distribute.
