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
