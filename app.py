
from flask import Flask, jsonify, render_template, request
from deep_translator import GoogleTranslator, MyMemoryTranslator
from deep_translator.exceptions import TooManyRequests

app = Flask(__name__)

LANGUAGES = {
    "auto": "Detect language",
    "en": "English",
    "te": "Telugu",
    "hi": "Hindi",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "it": "Italian",
    "pt": "Portuguese",
    "ja": "Japanese",
    "ko": "Korean",
    "zh-CN": "Chinese (Simplified)",
    "ar": "Arabic",
}

MYMEMORY_CODES = {
    "en": "en-US",
    "te": "te-IN",
    "hi": "hi-IN",
    "es": "es-ES",
    "fr": "fr-FR",
    "de": "de-DE",
    "it": "it-IT",
    "pt": "pt-PT",
    "ja": "ja-JP",
    "ko": "ko-KR",
    "zh-CN": "zh-CN",
    "ar": "ar-SA",
}


@app.get("/")
def index():
    return render_template("index.html", languages=LANGUAGES)


@app.post("/api/translate")
def translate():

    payload = request.get_json(silent=True) or {}

    if not isinstance(payload, dict):
        return jsonify(error="Invalid translation request."), 400

    text = payload.get("text", "")
    source = payload.get("source", "auto")
    target = payload.get("target", "en")

    # Input validation
    if not isinstance(text, str) or not text.strip():
        return jsonify(error="Please enter text to translate."), 400

    if len(text) > 5000:
        return jsonify(error="Maximum 5000 characters allowed."), 400

    if source not in LANGUAGES:
        return jsonify(error="Choose a valid source language."), 400

    if target not in LANGUAGES or target == "auto":
        return jsonify(error="Choose a valid target language."), 400

    if source == target:
        return jsonify(error="Source and target languages must be different."), 400

    # STEP 1: Try Google Translator
    try:
        translated = GoogleTranslator(
            source=source,
            target=target
        ).translate(text)

        if translated:
            return jsonify(
                translatedText=translated,
                service="Google Translator"
            )

    except TooManyRequests:
        app.logger.warning("Google Translator rate limit reached.")

    except Exception:
        app.logger.exception("Google Translator failed.")

    # STEP 2: Try MyMemory backup
    try:

        if source == "auto":
            return jsonify(
                error="Google Translator is busy. Please select your source language to use the backup translator."
            ), 429

        if len(text) > 500:
            return jsonify(
                error="Backup translator supports up to 500 characters. Please shorten your text."
            ), 400

        translated = MyMemoryTranslator(
            source=MYMEMORY_CODES[source],
            target=MYMEMORY_CODES[target]
        ).translate(text)

        if translated:
            return jsonify(
                translatedText=translated,
                service="MyMemory Backup",
                notice="Google Translator was unavailable. Backup translation used."
            )

        return jsonify(
            error="No translation received. Please try again."
        ), 502

    except TooManyRequests:
        return jsonify(
            error="Both translation services are busy. Please wait and try again."
        ), 429

    except Exception:
        app.logger.exception("MyMemory backup failed.")

        return jsonify(
            error="Translation services are temporarily unavailable. Please try again."
        ), 502


if __name__ == "__main__":
    app.run(debug=True)
