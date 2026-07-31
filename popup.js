const DEFAULTS = { host: "127.0.0.1", port: 5000 };

const el = (id) => document.getElementById(id);

const statusDot = el("statusDot");
const offlineNotice = el("offlineNotice");
const serverAddrLabel = el("serverAddr");
const analyzeBtn = el("analyzeBtn");
const analyzeBtnText = el("analyzeBtnText");
const errorBox = el("errorBox");
const resultBox = el("resultBox");
const resultStats = el("resultStats");
const outputText = el("outputText");
const copyBtn = el("copyBtn");
const mappingList = el("mappingList");
const inputText = el("inputText");
const inputFile = el("inputFile");
const dropzone = el("dropzone");
const fileLabel = el("fileLabel");
const showAdvanced = el("showAdvanced");
const advancedPanel = el("advancedPanel");
const serverHostInput = el("serverHost");
const serverPortInput = el("serverPort");
const saveServerBtn = el("saveServerBtn");

let activeTab = "text";
let selectedFile = null;
let server = { ...DEFAULTS };

function baseUrl() {
  return `http://${server.host}:${server.port}`;
}

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
}
function clearError() {
  errorBox.classList.add("hidden");
  errorBox.textContent = "";
}

// ---------- Tabs ----------
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTab = btn.dataset.tab;
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".tab-panel").forEach((p) =>
      p.classList.toggle("active", p.id === `tab-${activeTab}`)
    );
    clearError();
  });
});

// ---------- File / drag&drop ----------
function setFile(file) {
  if (!file) return;
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    showError("Per ora è supportato solo il formato PDF nella tab file. Per altri formati incolla il testo nella tab Testo.");
    return;
  }
  selectedFile = file;
  fileLabel.textContent = `📄 ${file.name}`;
  clearError();
}

dropzone.addEventListener("click", () => inputFile.click());
inputFile.addEventListener("change", (e) => setFile(e.target.files[0]));
dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("drag-over");
});
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag-over"));
dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("drag-over");
  setFile(e.dataTransfer.files[0]);
});

// ---------- Server health ----------
async function checkServer() {
  serverAddrLabel.textContent = `${server.host}:${server.port}`;
  try {
    const res = await fetch(`${baseUrl()}/config`, { method: "GET" });
    if (!res.ok) throw new Error("bad status");
    statusDot.classList.remove("offline");
    statusDot.classList.add("online");
    offlineNotice.classList.add("hidden");
    return true;
  } catch (e) {
    statusDot.classList.remove("online");
    statusDot.classList.add("offline");
    offlineNotice.classList.remove("hidden");
    return false;
  }
}

// ---------- Analyze ----------
async function analyze() {
  clearError();
  resultBox.classList.add("hidden");

  const online = await checkServer();
  if (!online) {
    showError("Impossibile contattare l'app Rizzo PII in locale. Aprila e riprova.");
    return;
  }

  let opts;
  if (activeTab === "file") {
    if (!selectedFile) {
      showError("Scegli un file PDF prima di continuare.");
      return;
    }
    const fd = new FormData();
    fd.append("pdf", selectedFile);
    opts = { method: "POST", body: fd };
  } else {
    const text = inputText.value.trim();
    if (!text) {
      showError("Incolla del testo da anonimizzare.");
      return;
    }
    opts = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    };
  }

  analyzeBtn.disabled = true;
  analyzeBtnText.textContent = "Anonimizzo…";

  try {
    const res = await fetch(`${baseUrl()}/analyze`, opts);
    const data = await res.json();
    if (!res.ok) {
      showError(data.error || "Errore durante l'anonimizzazione.");
      return;
    }
    renderResult(data);
  } catch (e) {
    showError("Errore di connessione al server locale.");
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtnText.textContent = "Anonimizza";
  }
}

function renderResult(data) {
  outputText.value = data.anonymized_text || "";

  const labelCounts = Object.entries(data.by_label || {})
    .map(([label, n]) => `${label} × ${n}`)
    .join(" · ");
  resultStats.textContent = `${data.n_entities || 0} elementi rilevati (${data.n_unique || 0} unici)${
    labelCounts ? " — " + labelCounts : ""
  }`;

  mappingList.innerHTML = "";
  const mapping = data.mapping || {};
  const entries = Object.entries(mapping);
  if (entries.length === 0) {
    mappingList.innerHTML = `<div class="mapping-row"><span class="ph">Nessuna PII rilevata</span></div>`;
  } else {
    for (const [ph, val] of entries) {
      const row = document.createElement("div");
      row.className = "mapping-row";
      row.innerHTML = `<span class="ph">${escapeHtml(ph)}</span><span class="val">${escapeHtml(val)}</span>`;
      mappingList.appendChild(row);
    }
  }

  resultBox.classList.remove("hidden");
  copyBtn.classList.remove("copied");
  copyBtn.textContent = "Copia testo anonimizzato";
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ---------- Copy ----------
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(outputText.value);
    copyBtn.textContent = "Copiato ✓";
    copyBtn.classList.add("copied");
    setTimeout(() => {
      copyBtn.textContent = "Copia testo anonimizzato";
      copyBtn.classList.remove("copied");
    }, 1600);
  } catch (e) {
    outputText.select();
    document.execCommand("copy");
  }
});

analyzeBtn.addEventListener("click", analyze);

// ---------- Advanced server settings ----------
showAdvanced.addEventListener("change", () => {
  advancedPanel.classList.toggle("hidden", !showAdvanced.checked);
});

saveServerBtn.addEventListener("click", async () => {
  const host = serverHostInput.value.trim() || DEFAULTS.host;
  const port = parseInt(serverPortInput.value, 10) || DEFAULTS.port;
  server = { host, port };
  await chrome.storage.local.set({ rizzoPiiServer: server });
  checkServer();
});

// ---------- Init ----------
(async function init() {
  const stored = await chrome.storage.local.get("rizzoPiiServer");
  if (stored.rizzoPiiServer) {
    server = stored.rizzoPiiServer;
    serverHostInput.value = server.host;
    serverPortInput.value = server.port;
  }
  checkServer();
})();
