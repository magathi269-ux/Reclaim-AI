# Reclaim AI

An installable image privacy and recovery app in English, Tamil and Hindi. Python 3.10+ is the only runtime dependency. No package installation or account required for local features.

## Launch

Extract the archive first. On Windows run Start.cmd. On macOS or Linux use `sh Start.command`. Alternatively open a terminal in this folder and run

```sh
python3 server.py --ask-key --open
```

Press Enter for local mode. For optional AI routing, enter an OpenAI API key at the hidden terminal prompt or set OPENAI_API_KEY in the server environment. Do not put credentials in the repo, browser, chat, or screenshots. API billing is separate. Keep the terminal open for AI use. Stop with Ctrl+C.

Visit http://127.0.0.1:8000/ on the same computer. Use the browser's Install option if available. The service worker caches the interface after first load. This is a progressive web app. Installing on a separate phone requires a trusted HTTPS host. This loopback server is for personal use only. Do not expose it to the internet. A shared AI backend would need authentication, TLS, abuse controls and spending limits.

## Try it safely

1. Open Image scan and try the sample. A sun was added to the second image. Coral marks differences above 24/255 in any RGBA channel at preview resolution (maximum 1000 px). Compression, scale and alignment can affect results. Metadata inspection uses exifr and displays supported tag names. An AI source declaration, when readable, is unverified. Missing tags establish nothing. This app does not verify C2PA signatures or classify deepfakes.
2. In Privacy shield choose an ordinary photo, drag to cover visible details, then download the flattened PNG. Original metadata is discarded. The longest side is capped at 2400 px. Check the downloaded copy before sharing. Never use intimate material here.
3. Ask the assistant “Someone made a fake profile using my photo”. Local matching uses multilingual rules and character trigram similarity. With explicit per-message consent the server requests one of six actions from OpenAI gpt-4.1-mini. The browser presents predefined guidance and opens the selected tool on confirmation. Recognized threats go directly to safety advice. Classification may miss cases. Help & safety is always available.
4. Save checklist progress and open My cases. Delete a case individually or use Settings to erase all cases.

## Data boundaries

Images and reports are processed on device. The server accepts only a short text message for optional AI routing. OpenAI requests disable storage with store=false but provider retention policies may still apply. Avoid identifying details. Browser speech recognition and synthesis may use remote services. Voice availability depends on OS, language packs, microphone permissions and browser support. Copying a draft places it on the system clipboard.

Local case records contain the issue category, timestamp and progress only. Browser storage is unencrypted and visible to anyone with profile access. Avoid saving on shared devices. No automated report submission, takedown, or cross-device synchronization.

## Tests

Run `python3 smoke.py` with Python Playwright and Chromium at /usr/bin/chromium. Uses a mock provider and temporary local port. Tests local and AI routing, safety priority, case persistence, sample comparison, redaction, export and offline language switching. For UI updates bump the cache name in public/sw.js. Third-party licenses for Lucide, Inter and exifr are in LICENSES.txt.

## Safety and privacy update

Get help now opens immediate advice in English, Tamil or Hindi, India emergency and child helpline dial links, and a guided recovery plan. No account, description or photo is needed. Listen only when safe. Speech services may process audio externally. Quick exit or Escape stops audio, removes the interface and requests a blank tab. This cannot erase history, downloads, saved cases, call records, recent apps, clipboard data or messages already sent. Case categories no longer appear on the home page. Use Settings to remove saved cases if safe.

## Optional on-device screening

The full downloadable archive includes public/screen.onnx. In a Git checkout run `python3 install_model.py` once to download the 87 MB weights from Hugging Face. The script verifies the pinned SHA-256 digest. After installation no network outside localhost is required for screening. Keep the Python server running. The PWA does not cache the weights. On low-memory phones use the recovery workflow instead.

In Image scan choose one ordinary close-up face photo, expand Deepfake screening and press Run on this device. Never use intimate images. The app resizes to 224×224 RGB, normalizes to [-1,1] and runs a quantized vision transformer in a dedicated browser worker. The displayed value is the softmax output for class 1. Thresholds of 0.15 and 0.85 are UI heuristics. These scores are not calibrated or independently validated. Lighting, skin tone, devices, crops, compression and new editing techniques may change results. There is no face validator. Never use the score to accuse anyone, dismiss abuse, or decide if someone deserves help.

- Original model [dima806/deepfake_vs_real_image_detection](https://huggingface.co/dima806/deepfake_vs_real_image_detection), Apache 2.0, see MODEL-LICENSE.txt.
- [ONNX Community quantized conversion](https://huggingface.co/onnx-community/deepfake_vs_real_image_detection-ONNX/tree/27f622aab35163c439f6b93722e6bba0711fd6ad), model_quantized.onnx, unmodified.
- Microsoft ONNX Runtime Web 1.20.1, MIT, see ORT-LICENSE.txt.

## Screenshot matching

Choose a reference photo first and screenshot second. Select Find similar region. A local worker searches over sizes and centered crops using normalized correlation inside a circular mask. The red outline marks a candidate for manual inspection. The method can miss tiny, rotated, heavily altered and off-center crops. Repeated patterns and flat colors can give false matches. It is not face recognition, identity verification or proof of authorship.

## Portable version

Run `python3 portable.py Reclaim-Lite.html` to make a single file for a modern browser. No Python server is needed to use that file. It omits the ONNX model and remote AI connection. Local storage, workers and voice may be restricted by file viewers. Use a browser. Official support links require connectivity. The full app is designed for a local computer. A separate phone installation requires secure hosting.

## Verification scope

The smoke test exercises emergency routing, a simulated OpenAI response, offline Tamil and Hindi flows, photo editing, screenshot matching and quick exit. If weights are present it also runs actual local inference on a test icon, a software check only. No real cases or personal images are required.
