# NoteSlice ENG

A lightweight desktop application for music practice and transcribing audio and video recordings.

![NoteSlice](screenshot.png)

## Features
- **Audio & Video Support:** Load common audio and video files with an interactive waveform and zooming (mouse wheel or `−` / `+` buttons).
- **Looping:** Select any section by dragging on the waveform and adjust the loop boundaries freely.
- **Playback Speed:** 50–200% (fine step controls and presets) with pitch preservation.
- **Volume Boost:** Amplify quiet recordings up to 200%+.
- **Equalizer & Filter:** 5-band EQ with a built-in *Vocal Cut* toggle.
- **Projects & Export:** Save and load work-in-progress sessions (`.nslice`) and export the selected loop to `.wav`.
- **Bilingual UI:** Instant switching between Czech and English (`CZ / ENG`).

## Keyboard Shortcuts
- `Space` – Play / Pause
- `L` – Toggle loop
- `Mouse wheel` over waveform – Zoom

## Installation
Download the latest Windows installer (`.exe` / `.msi`) from the **Releases** section.

## Development & Build
Built with **Tauri** (Rust + HTML/CSS/JS).

```bash
npm install
npm run tauri dev     # run in development mode
npm run tauri build   # create production build (.exe / .msi) 
```

# NoteSlice CZ

Jednoduchá desktopová aplikace pro cvičení hudby a přepisování nahrávek z audia i videa.

## Funkce
- **Audio i video:** Načtení běžných audio a video souborů s interaktivní zvukovou vlnou a zoomováním (kolečko myši nebo tlačítka `−` / `+`).
- **Smyčky (Loop):** Označení libovolného úseku tažením myši ve vlně s možností posouvat okraje.
- **Rychlost přehrávání:** 50–200 % (rychlé kroky i předvolby) se zachováním výšky tónu.
- **Zesílení hlasitosti:** Boost nad 100 % až do 200 % (užitečné pro tiché nahrávky).
- **Ekvalizér a filtr:** 5pásmový EQ a funkce *Potlačit zpěv*.
- **Projekty a export:** Ukládání/načítání rozpracovaných projektů (`.nslice`) a export označené smyčky do `.wav`.
- **Dvojjazyčné rozhraní:** Přepínání mezi češtinou a angličtinou (`CZ / ENG`).

## Klávesové zkratky
- `Mezerník` – Přehrát / Pauza
- `L` – Zapnout / vypnout smyčku
- `Kolečko myši` nad zvukovou vlnou – Zoom

## Instalace
Hotový instalátor pro Windows (`.exe` / `.msi`) najdeš v sekci **Releases**.

## Vývoj a build
Postaveno na **Tauri** (Rust + HTML/CSS/JS).

```bash
npm install
npm run tauri dev     # vývojové okno
npm run tauri build   # produkční build (.exe / .msi)
