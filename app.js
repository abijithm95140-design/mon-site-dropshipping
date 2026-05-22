// === Coach BTS MCO – DRCV : application principale ===

// Configuration de pdf.js
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// === État de l'app ===
const state = {
  apiKey: null,
  model: 'mistral-small-latest',
  currentCRA: 1,
  currentMode: 'correct',
  // Historique séparé par CRA + mode pour ne pas mélanger
  conversations: {},
  pendingFile: null // { name, content }
};

// === DOM refs ===
const els = {
  setupModal: document.getElementById('setup-modal'),
  app: document.getElementById('app'),
  apiKeyInput: document.getElementById('api-key'),
  modelSelect: document.getElementById('model-select'),
  saveKeyBtn: document.getElementById('save-key-btn'),
  craButtons: document.querySelectorAll('.cra-btn'),
  modeButtons: document.querySelectorAll('.mode-btn'),
  currentModeTitle: document.getElementById('current-mode-title'),
  currentCRAInfo: document.getElementById('current-cra-info'),
  messages: document.getElementById('messages'),
  messageInput: document.getElementById('message-input'),
  sendBtn: document.getElementById('send-btn'),
  fileInput: document.getElementById('file-input'),
  filePreview: document.getElementById('file-preview'),
  filePreviewName: document.getElementById('file-preview-name'),
  removeFileBtn: document.getElementById('remove-file-btn'),
  clearChatBtn: document.getElementById('clear-chat-btn'),
  settingsBtn: document.getElementById('settings-btn')
};

// === Persistance ===
const STORAGE_KEYS = {
  apiKey: 'btsmco_api_key',
  model: 'btsmco_model',
  conversations: 'btsmco_conversations'
};

function loadFromStorage() {
  state.apiKey = localStorage.getItem(STORAGE_KEYS.apiKey);
  state.model = localStorage.getItem(STORAGE_KEYS.model) || 'mistral-small-latest';
  try {
    state.conversations = JSON.parse(localStorage.getItem(STORAGE_KEYS.conversations)) || {};
  } catch {
    state.conversations = {};
  }
}

function saveConversations() {
  localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(state.conversations));
}

function conversationKey(cra, mode) {
  return `cra${cra}_${mode}`;
}

function getCurrentConversation() {
  const key = conversationKey(state.currentCRA, state.currentMode);
  if (!state.conversations[key]) {
    state.conversations[key] = [];
  }
  return state.conversations[key];
}

// === Configuration initiale ===
function initSetup() {
  if (state.apiKey) {
    els.apiKeyInput.value = state.apiKey;
  }
  els.modelSelect.value = state.model;

  els.saveKeyBtn.addEventListener('click', () => {
    const key = els.apiKeyInput.value.trim();
    if (!key) {
      alert("Merci d'entrer une clé API valide.");
      return;
    }
    state.apiKey = key;
    state.model = els.modelSelect.value;
    localStorage.setItem(STORAGE_KEYS.apiKey, state.apiKey);
    localStorage.setItem(STORAGE_KEYS.model, state.model);
    showApp();
  });
}

function showApp() {
  els.setupModal.classList.add('hidden');
  els.app.classList.remove('hidden');
  renderMessages();
}

function showSetup() {
  els.setupModal.classList.remove('hidden');
  els.app.classList.add('hidden');
}

// === Sélecteur CRA ===
function setupCRASelector() {
  els.craButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      els.craButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentCRA = parseInt(btn.dataset.cra, 10);
      updateHeader();
      renderMessages();
    });
  });
}

// === Sélecteur de mode ===
function setupModeSelector() {
  els.modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      els.modeButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentMode = btn.dataset.mode;
      updateHeader();
      renderMessages();
    });
  });
}

function updateHeader() {
  els.currentModeTitle.textContent = MODE_LABELS[state.currentMode];
  els.currentCRAInfo.textContent = `CRA ${state.currentCRA} · Le prof t'écoute`;
}

// === Rendu des messages ===
function renderMessages() {
  const conv = getCurrentConversation();
  els.messages.innerHTML = '';

  if (conv.length === 0) {
    renderEmptyState();
    return;
  }

  conv.forEach((msg) => {
    addMessageToDOM(msg.role, msg.content, false);
  });

  scrollToBottom();
}

function renderEmptyState() {
  const welcome = MODE_WELCOME[state.currentMode];
  const empty = document.createElement('div');
  empty.className = 'empty-state';
  empty.innerHTML = `
    <h3>${welcome.title}</h3>
    <p>${welcome.intro}</p>
    <p style="font-size: 13px; margin-top: 12px;">📁 <strong>CRA en cours : ${state.currentCRA}</strong></p>
    <div class="suggestions">
      ${welcome.suggestions
        .map(
          (s) =>
            `<button class="suggestion-chip" data-suggestion="${escapeHtml(s)}">${escapeHtml(s)}</button>`
        )
        .join('')}
    </div>
  `;
  els.messages.appendChild(empty);

  empty.querySelectorAll('.suggestion-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      els.messageInput.value = chip.dataset.suggestion;
      els.messageInput.focus();
      autoResize();
    });
  });
}

function addMessageToDOM(role, content, animate = true) {
  // Retire l'état vide si présent
  const empty = els.messages.querySelector('.empty-state');
  if (empty) empty.remove();

  const div = document.createElement('div');
  div.className = `message ${role}`;
  if (!animate) div.style.animation = 'none';

  if (role === 'assistant') {
    div.innerHTML = renderMarkdown(content);
  } else {
    div.textContent = content;
  }

  els.messages.appendChild(div);
  scrollToBottom();
  return div;
}

function renderMarkdown(text) {
  if (window.marked) {
    return marked.parse(text);
  }
  return escapeHtml(text).replace(/\n/g, '<br>');
}

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function scrollToBottom() {
  els.messages.scrollTop = els.messages.scrollHeight;
}

function showTyping() {
  const div = document.createElement('div');
  div.className = 'typing';
  div.id = 'typing-indicator';
  div.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
  els.messages.appendChild(div);
  scrollToBottom();
}

function hideTyping() {
  const t = document.getElementById('typing-indicator');
  if (t) t.remove();
}

// === Gestion fichiers ===
els.fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const content = await extractFileContent(file);
    if (!content || !content.trim()) {
      alert("Je n'ai pas pu lire le contenu de ce fichier.");
      return;
    }
    state.pendingFile = { name: file.name, content };
    els.filePreviewName.textContent = `📎 ${file.name} (${Math.round(content.length / 100) / 10} kc)`;
    els.filePreview.classList.remove('hidden');
  } catch (err) {
    alert(`Erreur lors de la lecture : ${err.message}`);
  } finally {
    els.fileInput.value = '';
  }
});

els.removeFileBtn.addEventListener('click', () => {
  state.pendingFile = null;
  els.filePreview.classList.add('hidden');
});

async function extractFileContent(file) {
  const ext = file.name.split('.').pop().toLowerCase();

  if (ext === 'txt' || ext === 'md') {
    return await file.text();
  }

  if (ext === 'pdf') {
    if (!window.pdfjsLib) throw new Error('Lecteur PDF non chargé');
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((it) => it.str).join(' ') + '\n\n';
    }
    return text;
  }

  if (ext === 'docx') {
    if (!window.mammoth) throw new Error('Lecteur DOCX non chargé');
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }

  throw new Error(`Format .${ext} non supporté (utilise .txt, .pdf ou .docx)`);
}

// === Input message ===
function autoResize() {
  els.messageInput.style.height = 'auto';
  els.messageInput.style.height = Math.min(els.messageInput.scrollHeight, 200) + 'px';
}

els.messageInput.addEventListener('input', autoResize);

els.messageInput.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    sendMessage();
  }
});

els.sendBtn.addEventListener('click', sendMessage);

async function sendMessage() {
  const text = els.messageInput.value.trim();
  if (!text && !state.pendingFile) return;

  let userContent = text;
  if (state.pendingFile) {
    userContent =
      (text ? text + '\n\n' : '') +
      `--- CONTENU DU FICHIER "${state.pendingFile.name}" ---\n${state.pendingFile.content}`;
  }

  // Ajouter à la conversation
  const conv = getCurrentConversation();
  conv.push({ role: 'user', content: userContent });
  saveConversations();

  // Affichage user
  const displayContent = state.pendingFile
    ? (text || '(fichier joint)') + `\n📎 ${state.pendingFile.name}`
    : text;
  addMessageToDOM('user', displayContent);

  // Reset input
  els.messageInput.value = '';
  autoResize();
  state.pendingFile = null;
  els.filePreview.classList.add('hidden');

  // Bloquer envoi
  els.sendBtn.disabled = true;
  showTyping();

  try {
    const reply = await callMistral(conv);
    hideTyping();
    conv.push({ role: 'assistant', content: reply });
    saveConversations();
    addMessageToDOM('assistant', reply);
  } catch (err) {
    hideTyping();
    addMessageToDOM('error', `❌ Erreur : ${err.message}`);
    // Retire le dernier message user pour permettre de réessayer
    conv.pop();
    saveConversations();
  } finally {
    els.sendBtn.disabled = false;
  }
}

// === Appel à l'API Mistral ===
async function callMistral(conversation) {
  const systemPrompt = buildSystemPrompt(state.currentMode, state.currentCRA);

  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversation.map((m) => ({ role: m.role, content: m.content }))
  ];

  const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${state.apiKey}`
    },
    body: JSON.stringify({
      model: state.model,
      messages,
      temperature: 0.7,
      max_tokens: 2000
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    let detail = errorText;
    try {
      detail = JSON.parse(errorText).message || errorText;
    } catch {}
    if (response.status === 401) {
      throw new Error("Clé API invalide. Va dans Réglages pour la corriger.");
    }
    if (response.status === 429) {
      throw new Error("Trop de requêtes — attends quelques secondes puis réessaie.");
    }
    throw new Error(`API Mistral (${response.status}) : ${detail}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// === Boutons sidebar footer ===
els.clearChatBtn.addEventListener('click', () => {
  if (!confirm(`Effacer la conversation de la CRA ${state.currentCRA} en mode "${MODE_LABELS[state.currentMode]}" ?`)) return;
  const key = conversationKey(state.currentCRA, state.currentMode);
  state.conversations[key] = [];
  saveConversations();
  renderMessages();
});

els.settingsBtn.addEventListener('click', () => {
  showSetup();
});

// === Démarrage ===
function init() {
  loadFromStorage();
  initSetup();
  setupCRASelector();
  setupModeSelector();
  updateHeader();

  if (state.apiKey) {
    showApp();
  } else {
    showSetup();
  }
}

init();
