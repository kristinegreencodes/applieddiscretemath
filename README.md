# Discrete Ops — Applied Discrete Mathematics

A Mimo-style Android study app for WGU **Applied Discrete Mathematics**, with built-in text-to-speech that uses the phone's default TTS engine.

## What's inside
- **Learning path** — 6 units, 27 bite-sized lessons with learn cards, multiple choice, type-the-answer and matching questions. Missed questions come back at the end of the lesson.
  1. Logic and Boolean Algebra
  2. Sets, Functions and Relations
  3. Graphs and Network Topologies
  4. Combinatorics and Probability (incl. password complexity)
  5. Number Theory for Cryptography (mod, GCD, inverses, RSA, Diffie–Hellman)
  6. Access-Control Models (DAC, MAC, RBAC, ABAC, Bell–LaPadula, Biba)
- **Unit checkpoints**, **review mistakes**, **quick quiz** and a **40-question mock OA**
- **Tools** — truth table builder, modular calculator, password strength, counting calculator, toy RSA, formula sheet
- **Text to speech** — cards are read aloud automatically (toggle, speed and voice in Settings); 🔊 replays any card
- XP, streaks and progress saved on the phone

## Download
**Linux PC:** download `DiscreteOps-1.0.0.AppImage` (any distro: `chmod +x` it, then double-click) or `DiscreteOps-1.0.0.deb` (Ubuntu/Mint/Debian: `sudo apt install ./DiscreteOps-1.0.0.deb`). Text to speech uses speech-dispatcher or espeak-ng (`sudo apt install speech-dispatcher espeak-ng`).

**Android:** Every push to `main` builds the APK with GitHub Actions. Get **DiscreteOps.apk** from the latest [Release](../../releases/latest).

## Linux app
The `linux/` folder wraps the same lessons in Electron. `cd linux && npm install && npm start` runs it; `npm run dist` builds the AppImage and .deb.
