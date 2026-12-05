# Lingua Translator

A responsive Flask translation app with a separate HTML, CSS, and JavaScript frontend. Translations use `deep-translator` with Google Translate and a MyMemory fallback; copy and speech use browser APIs.

## Requirements

- Python 3.9 or newer
- An internet connection for translation requests

## Setup

Open a terminal in this project folder and run:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

On macOS or Linux, activate the environment with `source .venv/bin/activate` instead. Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in your browser.

## Languages

English, Telugu, Hindi, Spanish, French, German, Italian, Portuguese, Japanese, Korean, Simplified Chinese, and Arabic are available. Source language detection is also supported.

## Features

- Translate up to 5,000 characters per request.
- Select source and target languages, then swap them.
- Clear input and output, copy translated text, or listen with browser text-to-speech.
- Loading state, input validation, and readable service errors.

The translation endpoint is `POST /api/translate` with JSON fields `text`, `source`, and `target`. If Google Translate is throttling requests, the app falls back to MyMemory for explicit source-language selections and texts up to 500 characters. Auto-detect requests and longer text need Google Translate to be available. Translation requires internet access and upstream service availability. Browser speech and clipboard support depend on the browser and operating system.