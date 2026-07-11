# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
#   K i s a n _ M i t r a  

## 🎙️ Offline Voice Assistant (Hero Feature)

KisanMitra features a fully offline-capable voice assistant integrated using `vosk-browser` (WebAssembly-based Speech-to-Text) and standard browser `window.speechSynthesis` (Text-to-Speech).

### Setup and Model Files
The Vosk speech recognition model runs client-side inside a Web Worker.
The small English model (~40MB) must be unzipped and placed in:
`frontend/public/models/vosk-model-small-en-us/`
And verified to have `am/final.mdl` at:
`frontend/public/models/vosk-model-small-en-us/am/final.mdl`

Additionally, a packaged `.tar.gz` model is placed in the public folder at:
`frontend/public/models/vosk-model-small-en-us.tar.gz`
for loading inside the browser Web Worker.

### ⚠️ Known Limitations
- **Vosk model size:** The model archive is ~40MB and takes 5–10 seconds to download and initialize on the first visit (a grey loading indicator is shown). Once cached in the browser's persistent IndexedDB storage, subsequent loads are instantaneous.
- **Voice recognition accuracy:** Highly dependent on microphone quality, browser type, and environmental background noise.
- **Language support:** The voice recognition is currently limited to English. Hindi and Kannada recognition require downloading and packaging separate Vosk language models.
- **TTS voice quality:** Depends on the OS-level voices installed on the user's local machine/browser.
- **Backend dependency:** Real-time data fetching (prices, soil defaults, crop recommendations, weather) requires the local KisanMitra Flask backend to be running at `http://localhost:5000`.