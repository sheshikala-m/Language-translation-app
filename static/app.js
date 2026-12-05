const sourceLanguage = document.querySelector("#source-language");
const targetLanguage = document.querySelector("#target-language");
const sourceText = document.querySelector("#source-text");
const output = document.querySelector("#translation-output");
const translateButton = document.querySelector("#translate-button");
const statusMessage = document.querySelector("#status-message");
const copyButton = document.querySelector("#copy-button");
const speakSourceButton = document.querySelector("#speak-source");
const speakTargetButton = document.querySelector("#speak-target");

function setOutput(text, placeholder = false) {
  output.textContent = text;
  output.classList.toggle("is-placeholder", placeholder);
}

function setLoading(loading) {
  translateButton.disabled = loading;
  translateButton.classList.toggle("is-loading", loading);
}

function speak(text, language) {
  if (!text || !("speechSynthesis" in window)) {
    statusMessage.textContent = "Text-to-speech is not available in this browser.";
    statusMessage.classList.add("error");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === "auto" ? "en" : language;
  window.speechSynthesis.speak(utterance);
}

async function translate() {
  const text = sourceText.value.trim();
  statusMessage.textContent = "";
  statusMessage.classList.remove("error");
  if (!text) {
    statusMessage.textContent = "Enter some text to translate.";
    statusMessage.classList.add("error");
    sourceText.focus();
    return;
  }

  setLoading(true);
  setOutput("Translating...", true);
  copyButton.disabled = true;
  speakTargetButton.disabled = true;

  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, source: sourceLanguage.value, target: targetLanguage.value }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Translation failed. Try again.");
    setOutput(data.translatedText);
    statusMessage.textContent = data.notice || "";
    copyButton.disabled = false;
    speakTargetButton.disabled = false;
  } catch (error) {
    setOutput("Your translation will appear here", true);
    statusMessage.textContent = error.message || "Could not reach the translation service. Check your connection.";
    statusMessage.classList.add("error");
  } finally {
    setLoading(false);
  }
}

sourceText.addEventListener("input", () => {
  document.querySelector("#char-count").textContent = `${sourceText.value.length.toLocaleString()} / 5,000`;
  speakSourceButton.disabled = !sourceText.value.trim();
  statusMessage.textContent = "";
  statusMessage.classList.remove("error");
});

translateButton.addEventListener("click", translate);
sourceText.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") translate();
});

document.querySelector("#clear-button").addEventListener("click", () => {
  sourceText.value = "";
  document.querySelector("#char-count").textContent = "0 / 5,000";
  setOutput("Your translation will appear here", true);
  statusMessage.textContent = "";
  statusMessage.classList.remove("error");
  copyButton.disabled = true;
  speakSourceButton.disabled = true;
  speakTargetButton.disabled = true;
  sourceText.focus();
});

document.querySelector("#swap-button").addEventListener("click", () => {
  if (sourceLanguage.value === "auto") {
    statusMessage.textContent = "Choose a source language before swapping.";
    statusMessage.classList.add("error");
    return;
  }
  [sourceLanguage.value, targetLanguage.value] = [targetLanguage.value, sourceLanguage.value];
  if (output.textContent !== "Your translation will appear here" && !output.classList.contains("is-placeholder")) {
    [sourceText.value, output.textContent] = [output.textContent, sourceText.value];
    document.querySelector("#char-count").textContent = `${sourceText.value.length.toLocaleString()} / 5,000`;
    speakSourceButton.disabled = !sourceText.value.trim();
    copyButton.disabled = !output.textContent.trim();
    speakTargetButton.disabled = !output.textContent.trim();
  }
  statusMessage.textContent = "";
  statusMessage.classList.remove("error");
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.textContent);
    statusMessage.textContent = "Copied to clipboard.";
    statusMessage.classList.remove("error");
  } catch {
    statusMessage.textContent = "Clipboard access was blocked by your browser.";
    statusMessage.classList.add("error");
  }
});

speakSourceButton.addEventListener("click", () => speak(sourceText.value, sourceLanguage.value));
speakTargetButton.addEventListener("click", () => speak(output.textContent, targetLanguage.value));

sourceLanguage.addEventListener("change", () => {
  if (sourceLanguage.value === targetLanguage.value) statusMessage.textContent = "Choose two different languages.";
});
targetLanguage.addEventListener("change", () => {
  if (sourceLanguage.value === targetLanguage.value) statusMessage.textContent = "Choose two different languages.";
});