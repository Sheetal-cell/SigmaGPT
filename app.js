// SigmaGPT Main Application Logic

// 1. Initial State & Configuration
let chats = [];
let currentChatId = null;
let activeStream = null;
let speechRecognition = null;
let currentAttachment = null; // { name, type, data }

const defaultSettings = {
  theme: "theme-sleek-dark",
  username: "Sigma User",
  avatarSeed: "Sigma",
  fontSize: 16,
  openaiKey: "",
  geminiKey: "",
  temperature: 0.7,
  maxTokens: 2048,
  speed: 30
};

let settings = { ...defaultSettings };

// 2. DOM Elements Selection
const sidebar = document.getElementById("app-sidebar");
const btnToggleSidebar = document.getElementById("btn-toggle-sidebar");
const btnCloseSidebar = document.getElementById("btn-close-sidebar");
const btnNewChat = document.getElementById("btn-new-chat");
const historySearchInput = document.getElementById("history-search-input");
const chatHistoryList = document.getElementById("chat-history-list");
const btnPromptLibrary = document.getElementById("btn-prompt-library");
const btnSettings = document.getElementById("btn-settings");
const userAvatar = document.getElementById("user-avatar");
const userDisplayName = document.getElementById("user-display-name");

const modelSelect = document.getElementById("model-select");
const chatHeaderTitle = document.getElementById("chat-header-title");
const btnClearChat = document.getElementById("btn-clear-chat");
const btnExport = document.getElementById("btn-export");
const exportDropdown = document.getElementById("export-dropdown");
const exportMd = document.getElementById("export-md");
const exportJson = document.getElementById("export-json");
const exportPrint = document.getElementById("export-print");

const chatLandingView = document.getElementById("chat-landing-view");
const chatMessagesLog = document.getElementById("chat-messages-log");

const attachmentPreviewBar = document.getElementById("attachment-preview-bar");
const previewFilename = document.getElementById("preview-filename");
const btnRemoveAttachment = document.getElementById("btn-remove-attachment");
const fileInput = document.getElementById("file-input");
const btnAttachFile = document.getElementById("btn-attach-file");
const chatTextarea = document.getElementById("chat-textarea");
const btnVoiceInput = document.getElementById("btn-voice-input");
const btnSendMessage = document.getElementById("btn-send-message");
const btnSendIcon = document.getElementById("btn-send-icon");
const statsCounter = document.getElementById("stats-counter");

// Modals
const settingsModal = document.getElementById("settings-modal-overlay");
const btnCloseSettings = document.getElementById("btn-close-settings");
const btnSaveSettings = document.getElementById("btn-save-settings");
const tabLinks = document.querySelectorAll(".tab-link");
const tabPanels = document.querySelectorAll(".tab-panel");

const promptModal = document.getElementById("prompt-modal-overlay");
const btnClosePromptLibrary = document.getElementById("btn-close-prompt-library");
const promptLibrarySearch = document.getElementById("prompt-library-search");
const promptLibraryCategories = document.getElementById("prompt-library-categories");
const promptTemplatesGrid = document.getElementById("prompt-templates-grid");

// Settings Form Fields
const themeSelect = document.getElementById("theme-select");
const usernameInput = document.getElementById("username-input");
const avatarSeedInput = document.getElementById("avatar-seed");
const btnRandomAvatar = document.getElementById("btn-random-avatar");
const fontSizeSlider = document.getElementById("font-size-slider");
const fontSizeVal = document.getElementById("font-size-val");

const openaiKeyInput = document.getElementById("openai-key-input");
const geminiKeyInput = document.getElementById("gemini-key-input");
const tempSlider = document.getElementById("temp-slider");
const tempVal = document.getElementById("temp-val");
const maxTokensSlider = document.getElementById("max-tokens-slider");
const maxTokensValDisplay = document.getElementById("max-tokens-val-display");
const speedSlider = document.getElementById("speed-slider");
const speedVal = document.getElementById("speed-val");

const customPromptTitle = document.getElementById("custom-prompt-title");
const customPromptCat = document.getElementById("custom-prompt-cat");
const customPromptBody = document.getElementById("custom-prompt-body");
const btnSaveCustomPrompt = document.getElementById("btn-save-custom-prompt");
const customPromptsList = document.getElementById("custom-prompts-list");

const btnClearDb = document.getElementById("btn-clear-db");
const btnExportBackup = document.getElementById("btn-export-backup");
const btnImportBackupFile = document.getElementById("btn-import-backup-file");
const dataTotalChats = document.getElementById("data-total-chats");
const dataStorageSize = document.getElementById("data-storage-size");

// Toast Notification System
function showToast(message, icon = "fa-info-circle") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
  container.appendChild(toast);

  // Auto remove
  setTimeout(() => {
    toast.classList.add("removing");
    toast.addEventListener("animationend", () => {
      toast.remove();
    });
  }, 3000);
}

// 3. Application Initialization
function init() {
  loadSettings();
  loadChats();
  initSpeechRecognition();
  bindEvents();
  renderHistory();
  setupSuggestions();

  // If a chat is loaded, render it
  if (currentChatId) {
    renderChat();
  } else {
    showLandingView();
  }
}

// Load configurations from storage
function loadSettings() {
  const savedSettings = localStorage.getItem("sigmagpt_settings");
  if (savedSettings) {
    try {
      settings = { ...defaultSettings, ...JSON.parse(savedSettings) };
    } catch (e) {
      settings = { ...defaultSettings };
    }
  }
  applySettings();
}

function applySettings() {
  // Theme
  document.body.className = settings.theme;
  
  // Font Size
  document.documentElement.style.setProperty("--font-size-base", settings.fontSize + "px");
  document.body.style.fontSize = settings.fontSize + "px";
  fontSizeVal.textContent = settings.fontSize;
  fontSizeSlider.value = settings.fontSize;

  // Profile
  userDisplayName.textContent = settings.username;
  userAvatar.src = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${settings.avatarSeed || "Sigma"}`;

  // Form Population
  themeSelect.value = settings.theme;
  usernameInput.value = settings.username;
  avatarSeedInput.value = settings.avatarSeed;
  openaiKeyInput.value = settings.openaiKey;
  geminiKeyInput.value = settings.geminiKey;
  tempSlider.value = settings.temperature;
  tempVal.textContent = settings.temperature;
  maxTokensSlider.value = settings.maxTokens;
  maxTokensValDisplay.textContent = settings.maxTokens;
  speedSlider.value = settings.speed;
  speedVal.textContent = settings.speed;

  // Sync with localStorage keys for api.js
  localStorage.setItem("sigmagpt_openai_key", settings.openaiKey);
  localStorage.setItem("sigmagpt_gemini_key", settings.geminiKey);
}

function saveSettings() {
  settings.theme = themeSelect.value;
  settings.username = usernameInput.value.trim() || "Sigma User";
  settings.avatarSeed = avatarSeedInput.value.trim() || "Sigma";
  settings.fontSize = parseInt(fontSizeSlider.value);
  settings.openaiKey = openaiKeyInput.value.trim();
  settings.geminiKey = geminiKeyInput.value.trim();
  settings.temperature = parseFloat(tempSlider.value);
  settings.maxTokens = parseInt(maxTokensSlider.value);
  settings.speed = parseInt(speedSlider.value);

  localStorage.setItem("sigmagpt_settings", JSON.stringify(settings));
  applySettings();
  showToast("Settings saved successfully!", "fa-circle-check");
}

function loadChats() {
  const savedChats = localStorage.getItem("sigmagpt_chats");
  if (savedChats) {
    try {
      chats = JSON.parse(savedChats);
      // Sort chats newest first
      chats.sort((a, b) => b.createdTime - a.createdTime);
      const activeId = localStorage.getItem("sigmagpt_active_chat_id");
      if (activeId && chats.some(c => c.id === activeId)) {
        currentChatId = activeId;
      }
    } catch (e) {
      chats = [];
    }
  }
}

function saveChats() {
  localStorage.setItem("sigmagpt_chats", JSON.stringify(chats));
  renderHistory();
}

// 4. Speech Recognition setup
function initSpeechRecognition() {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) {
    btnVoiceInput.style.opacity = "0.5";
    btnVoiceInput.title = "Voice Input (Not supported on this browser)";
    return;
  }
  speechRecognition = new Speech();
  speechRecognition.continuous = false;
  speechRecognition.interimResults = false;
  speechRecognition.lang = "en-US";

  speechRecognition.onstart = () => {
    btnVoiceInput.classList.add("listening");
    showToast("Voice assistant listening...", "fa-microphone");
  };

  speechRecognition.onresult = (e) => {
    const transcript = e.results[0][0].transcript;
    chatTextarea.value += (chatTextarea.value ? " " : "") + transcript;
    adjustTextareaHeight();
    updateInputStats();
  };

  speechRecognition.onerror = (e) => {
    showToast("Voice recognition error: " + e.error, "fa-circle-exclamation");
  };

  speechRecognition.onend = () => {
    btnVoiceInput.classList.remove("listening");
  };
}

// 5. Sidebar & Chat History management
function renderHistory() {
  chatHistoryList.innerHTML = "";

  if (chats.length === 0) {
    chatHistoryList.innerHTML = `<p class="history-empty" style="text-align:center; padding: 20px; font-size: 0.85rem; color: var(--text-secondary);">No previous conversations.</p>`;
    return;
  }

  // Filter history based on search
  const query = historySearchInput.value.toLowerCase().trim();
  const filtered = chats.filter(c => c.title.toLowerCase().includes(query) || (c.messages && c.messages.some(m => m.content.toLowerCase().includes(query))));

  // Group chats by date
  const now = new Date();
  const groups = {
    today: [],
    yesterday: [],
    last7days: [],
    older: []
  };

  filtered.forEach(chat => {
    const diffTime = Math.abs(now - new Date(chat.createdTime));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 1) {
      groups.today.push(chat);
    } else if (diffDays <= 2) {
      groups.yesterday.push(chat);
    } else if (diffDays <= 7) {
      groups.last7days.push(chat);
    } else {
      groups.older.push(chat);
    }
  });

  const renderGroup = (title, items) => {
    if (items.length === 0) return;
    
    const titleEl = document.createElement("div");
    titleEl.className = "history-group-title";
    titleEl.textContent = title;
    chatHistoryList.appendChild(titleEl);

    items.forEach(chat => {
      const activeClass = chat.id === currentChatId ? "active" : "";
      const item = document.createElement("div");
      item.className = `chat-history-item ${activeClass}`;
      item.dataset.chatId = chat.id;

      item.innerHTML = `
        <div class="chat-item-left">
          <i class="fa-regular fa-message"></i>
          <span class="chat-item-title">${escapeHTML(chat.title)}</span>
        </div>
        <div class="chat-item-actions">
          <button class="btn-item-action btn-edit-title" title="Rename"><i class="fa-solid fa-pen-to-square"></i></button>
          <button class="btn-item-action btn-delete-chat" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      `;

      // Click event to switch chats
      item.addEventListener("click", (e) => {
        if (e.target.closest(".btn-edit-title") || e.target.closest(".btn-delete-chat")) {
          return;
        }
        switchChat(chat.id);
        if (window.innerWidth <= 768) {
          sidebar.classList.remove("open");
        }
      });

      // Rename title button handler
      item.querySelector(".btn-edit-title").addEventListener("click", (e) => {
        e.stopPropagation();
        const newTitle = prompt("Enter new title for this chat:", chat.title);
        if (newTitle && newTitle.trim()) {
          chat.title = newTitle.trim();
          saveChats();
          if (chat.id === currentChatId) {
            chatHeaderTitle.textContent = chat.title;
          }
        }
      });

      // Delete chat button handler
      item.querySelector(".btn-delete-chat").addEventListener("click", (e) => {
        e.stopPropagation();
        if (confirm(`Are you sure you want to delete "${chat.title}"?`)) {
          deleteChat(chat.id);
        }
      });

      chatHistoryList.appendChild(item);
    });
  };

  renderGroup("Today", groups.today);
  renderGroup("Yesterday", groups.yesterday);
  renderGroup("Last 7 Days", groups.last7days);
  renderGroup("Older", groups.older);
}

function switchChat(id) {
  if (activeStream) {
    activeStream.cancel();
    activeStream = null;
    toggleSendButtonState(false);
  }
  
  currentChatId = id;
  localStorage.setItem("sigmagpt_active_chat_id", id);
  
  const currentChat = chats.find(c => c.id === id);
  if (currentChat) {
    chatHeaderTitle.textContent = currentChat.title;
    modelSelect.value = currentChat.model || "sigma-1.0-ultra";
  }
  
  renderChat();
  renderHistory();
}

function createNewChat() {
  const newId = "chat_" + Date.now();
  const newChat = {
    id: newId,
    title: "New Chat",
    model: modelSelect.value,
    messages: [],
    createdTime: Date.now()
  };
  
  chats.unshift(newChat);
  saveChats();
  switchChat(newId);
  chatTextarea.focus();
}

function deleteChat(id) {
  chats = chats.filter(c => c.id !== id);
  saveChats();
  
  if (currentChatId === id) {
    if (chats.length > 0) {
      switchChat(chats[0].id);
    } else {
      currentChatId = null;
      localStorage.removeItem("sigmagpt_active_chat_id");
      showLandingView();
    }
  } else {
    renderHistory();
  }
  showToast("Chat deleted.", "fa-trash-can");
}

function clearCurrentChat() {
  if (!currentChatId) return;
  const chat = chats.find(c => c.id === currentChatId);
  if (chat) {
    if (confirm("Clear all messages in this conversation?")) {
      chat.messages = [];
      saveChats();
      renderChat();
      showToast("Chat cleared.", "fa-trash-can");
    }
  }
}

// 6. Message Rendering & Markdown Integration
function showLandingView() {
  chatLandingView.style.display = "flex";
  chatMessagesLog.style.display = "none";
  chatHeaderTitle.textContent = "SigmaGPT";
}

function renderChat() {
  const chat = chats.find(c => c.id === currentChatId);
  if (!chat || chat.messages.length === 0) {
    showLandingView();
    return;
  }

  chatLandingView.style.display = "none";
  chatMessagesLog.style.display = "flex";
  chatMessagesLog.innerHTML = "";

  chat.messages.forEach(msg => {
    appendMessageElement(msg);
  });

  // Post process code block highlight triggers
  hljs.highlightAll();
  wrapCodeBlocks();
  scrollToBottom();
}

function appendMessageElement(msg) {
  const row = document.createElement("div");
  row.className = `message-row ${msg.role}`;
  row.id = `msg-${msg.id}`;

  const avatarSrc = msg.role === "user" 
    ? `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${settings.avatarSeed}` 
    : "https://api.dicebear.com/7.x/bottts-neutral/svg?seed=SigmaBot";

  const displayName = msg.role === "user" ? settings.username : getModelPrettyName(msg.model);
  const avatarClass = msg.role === "ai" ? "ai-avatar" : "";

  let attachmentsHTML = "";
  if (msg.attachments && msg.attachments.length > 0) {
    msg.attachments.forEach(att => {
      if (att.type.startsWith("image/")) {
        attachmentsHTML += `<img src="${att.data}" class="message-image-attachment" alt="${escapeHTML(att.name)}">`;
      } else {
        attachmentsHTML += `
          <div class="attachment-card">
            <i class="fa-solid fa-file-lines"></i>
            <div class="attachment-card-details">
              <span class="attachment-card-name">${escapeHTML(att.name)}</span>
              <span class="attachment-card-size">${formatBytes(att.size)}</span>
            </div>
          </div>
        `;
      }
    });
  }

  // Parse markdown for AI responses or user responses (code blocks etc)
  let parsedContent = "";
  if (msg.role === "ai") {
    // Check if the response contains raw equations and replace them for clean rendering
    let content = msg.content;
    parsedContent = marked.parse(content);
  } else {
    parsedContent = marked.parse(msg.content);
  }

  row.innerHTML = `
    <div class="message-container">
      <div class="message-avatar ${avatarClass}">
        ${msg.role === "ai" ? '<i class="fa-solid fa-bolt"></i>' : `<img src="${avatarSrc}" alt="Avatar">`}
      </div>
      <div class="message-body">
        <div class="message-header-row">
          <span class="sender-name">${escapeHTML(displayName)}</span>
          <div class="message-actions">
            <button class="btn-item-action btn-copy-msg" title="Copy text"><i class="fa-regular fa-copy"></i></button>
            <button class="btn-item-action btn-speak-msg" title="Read aloud"><i class="fa-solid fa-volume-high"></i></button>
          </div>
        </div>
        <div class="message-text">${parsedContent}</div>
        ${attachmentsHTML}
      </div>
    </div>
  `;

  // Bind copy message handler
  row.querySelector(".btn-copy-msg").addEventListener("click", () => {
    navigator.clipboard.writeText(msg.content);
    showToast("Message text copied!", "fa-circle-check");
  });

  // Bind speak message handler (TTS)
  row.querySelector(".btn-speak-msg").addEventListener("click", () => {
    speakText(msg.content);
  });

  chatMessagesLog.appendChild(row);
}

// Speak message using Web Speech API Synthesis
let synth = window.speechSynthesis;
let currentUtterance = null;

function speakText(text) {
  if (!synth) {
    showToast("Speech synthesis not supported in this browser.", "fa-circle-exclamation");
    return;
  }

  if (synth.speaking) {
    synth.cancel();
    if (currentUtterance && currentUtterance.text === text) {
      currentUtterance = null;
      return; // stopped
    }
  }

  // Strip markdown elements for cleaner reading
  const cleanText = text.replace(/[*#`_\-]/g, "").replace(/\[(.*?)\]\(.*?\)/g, "$1");
  const utterance = new SpeechSynthesisUtterance(cleanText);
  currentUtterance = utterance;

  utterance.onend = () => {
    currentUtterance = null;
  };

  utterance.onerror = () => {
    currentUtterance = null;
  };

  synth.speak(utterance);
  showToast("Reading message aloud...", "fa-volume-high");
}

// Wrap code blocks generated by marked.js to add custom headers and copy buttons
function wrapCodeBlocks() {
  const codeBlocks = chatMessagesLog.querySelectorAll("pre");
  
  codeBlocks.forEach(pre => {
    // If already wrapped, skip
    if (pre.parentNode.classList.contains("code-block-wrapper")) return;
    
    const wrapper = document.createElement("div");
    wrapper.className = "code-block-wrapper";
    
    const codeEl = pre.querySelector("code");
    // Attempt to parse class like language-js
    let lang = "CODE";
    if (codeEl) {
      const classes = Array.from(codeEl.classList);
      const langClass = classes.find(c => c.startsWith("language-"));
      if (langClass) {
        lang = langClass.replace("language-", "");
      }
    }
    
    const header = document.createElement("div");
    header.className = "code-block-header";
    header.innerHTML = `
      <span class="code-lang">${lang}</span>
      <button class="btn-copy-code"><i class="fa-regular fa-copy"></i> Copy Code</button>
    `;
    
    // Copy code button trigger
    header.querySelector(".btn-copy-code").addEventListener("click", (e) => {
      const codeText = codeEl ? codeEl.innerText : pre.innerText;
      navigator.clipboard.writeText(codeText);
      const btn = e.currentTarget;
      btn.innerHTML = `<i class="fa-solid fa-check"></i> Copied!`;
      setTimeout(() => {
        btn.innerHTML = `<i class="fa-regular fa-copy"></i> Copy Code`;
      }, 2000);
      showToast("Code block copied!", "fa-circle-check");
    });
    
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(header);
    wrapper.appendChild(pre);
  });
}

// 7. Message Delivery & Interaction
function sendMessage() {
  // If generating, cancel active stream
  if (activeStream) {
    activeStream.cancel();
    activeStream = null;
    toggleSendButtonState(false);
    showToast("Generation cancelled.", "fa-circle-stop");
    return;
  }

  const promptText = chatTextarea.value.trim();
  if (!promptText && !currentAttachment) return;

  // Create chat if not exist
  if (!currentChatId) {
    createNewChat();
  }

  const chat = chats.find(c => c.id === currentChatId);
  if (!chat) return;

  // Change title if it was default "New Chat" and this is the first message
  if (chat.title === "New Chat" && chat.messages.length === 0) {
    chat.title = promptText.substring(0, 24) + (promptText.length > 24 ? "..." : "");
    chatHeaderTitle.textContent = chat.title;
  }

  // Create User Message object
  const userMsg = {
    id: "msg_" + Date.now(),
    role: "user",
    content: promptText,
    timestamp: Date.now()
  };

  if (currentAttachment) {
    userMsg.attachments = [currentAttachment];
    currentAttachment = null;
    attachmentPreviewBar.style.display = "none";
  }

  chat.messages.push(userMsg);
  saveChats();
  
  if (chatLandingView.style.display !== "none") {
    chatLandingView.style.display = "none";
    chatMessagesLog.style.display = "flex";
  }

  // Append user message immediately
  appendMessageElement(userMsg);
  hljs.highlightAll();
  wrapCodeBlocks();
  scrollToBottom();

  // Clear input area
  chatTextarea.value = "";
  adjustTextareaHeight();
  updateInputStats();

  // Set up AI typing state placeholder
  const aiMsgId = "msg_ai_" + Date.now();
  const aiPlaceholderMsg = {
    id: aiMsgId,
    role: "ai",
    content: "",
    model: modelSelect.value,
    timestamp: Date.now()
  };

  // Create AI row DOM
  const aiRow = document.createElement("div");
  aiRow.className = "message-row ai";
  aiRow.id = `msg-${aiMsgId}`;
  aiRow.innerHTML = `
    <div class="message-container">
      <div class="message-avatar ai-avatar typing">
        <i class="fa-solid fa-bolt"></i>
      </div>
      <div class="message-body">
        <div class="message-header-row">
          <span class="sender-name">${escapeHTML(getModelPrettyName(modelSelect.value))}</span>
          <div class="message-actions" style="opacity: 0;">
            <button class="btn-item-action btn-copy-msg" title="Copy text"><i class="fa-regular fa-copy"></i></button>
            <button class="btn-item-action btn-speak-msg" title="Read aloud"><i class="fa-solid fa-volume-high"></i></button>
          </div>
        </div>
        <div class="message-text">
          <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>
        </div>
      </div>
    </div>
  `;
  chatMessagesLog.appendChild(aiRow);
  scrollToBottom();

  toggleSendButtonState(true);

  // Invoke API streaming engine
  activeStream = streamResponse({
    prompt: userMsg.content,
    model: modelSelect.value,
    history: chat.messages.slice(0, -1), // skip the current message
    systemPrompt: "You are SigmaGPT, a helpful assistant. Use markdown tables, code highlights, bold text where helpful.",
    settings: {
      temperature: settings.temperature,
      maxTokens: settings.maxTokens,
      speed: settings.speed
    },
    onChunk: (text) => {
      const textContainer = aiRow.querySelector(".message-text");
      textContainer.innerHTML = marked.parse(text);
      wrapCodeBlocks();
      hljs.highlightAll();
      scrollToBottom();
      
      // Update data cache
      aiPlaceholderMsg.content = text;
    },
    onDone: (fullText) => {
      aiPlaceholderMsg.content = fullText;
      chat.messages.push(aiPlaceholderMsg);
      saveChats();
      
      // Swap out typing states
      aiRow.querySelector(".message-avatar").classList.remove("typing");
      aiRow.querySelector(".message-actions").style.opacity = "";
      
      // Bind actions on final message element
      aiRow.querySelector(".btn-copy-msg").addEventListener("click", () => {
        navigator.clipboard.writeText(fullText);
        showToast("Message text copied!", "fa-circle-check");
      });
      aiRow.querySelector(".btn-speak-msg").addEventListener("click", () => {
        speakText(fullText);
      });

      activeStream = null;
      toggleSendButtonState(false);
    },
    onError: (err) => {
      const textContainer = aiRow.querySelector(".message-text");
      textContainer.innerHTML = `<p style="color:#ef4444;"><i class="fa-solid fa-circle-exclamation"></i> Error generating response: ${escapeHTML(err.message)}</p>`;
      
      aiPlaceholderMsg.content = `[Error: ${err.message}]`;
      chat.messages.push(aiPlaceholderMsg);
      saveChats();

      aiRow.querySelector(".message-avatar").classList.remove("typing");
      
      activeStream = null;
      toggleSendButtonState(false);
      showToast("API Connection Error", "fa-circle-exclamation");
    }
  });
}

function toggleSendButtonState(isGenerating) {
  if (isGenerating) {
    btnSendMessage.classList.add("generating");
    btnSendMessage.title = "Stop generating";
    btnSendIcon.className = "fa-solid fa-square";
  } else {
    btnSendMessage.classList.remove("generating");
    btnSendMessage.title = "Send message";
    btnSendIcon.className = "fa-solid fa-paper-plane";
  }
}

// 8. Event Bindings
function bindEvents() {
  // Sidebar toggles
  btnToggleSidebar.addEventListener("click", () => {
    sidebar.classList.add("open");
  });
  btnCloseSidebar.addEventListener("click", () => {
    sidebar.classList.remove("open");
  });

  // New Chat
  btnNewChat.addEventListener("click", createNewChat);

  // Search History
  historySearchInput.addEventListener("input", renderHistory);

  // Textarea dynamic height & key trigger
  chatTextarea.addEventListener("input", () => {
    adjustTextareaHeight();
    updateInputStats();
  });
  chatTextarea.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Attachment Trigger
  btnAttachFile.addEventListener("click", () => {
    fileInput.click();
  });

  fileInput.addEventListener("change", handleFileAttachment);
  btnRemoveAttachment.addEventListener("click", () => {
    currentAttachment = null;
    attachmentPreviewBar.style.display = "none";
    fileInput.value = "";
  });

  // Voice recognition button
  btnVoiceInput.addEventListener("click", () => {
    if (!speechRecognition) return;
    if (btnVoiceInput.classList.contains("listening")) {
      speechRecognition.stop();
    } else {
      speechRecognition.start();
    }
  });

  // Send message button click
  btnSendMessage.addEventListener("click", sendMessage);

  // Model selection sync
  modelSelect.addEventListener("change", () => {
    if (currentChatId) {
      const chat = chats.find(c => c.id === currentChatId);
      if (chat) {
        chat.model = modelSelect.value;
        saveChats();
        showToast(`Switched model to ${getModelPrettyName(modelSelect.value)}`, "fa-bolt-lightning");
      }
    }
  });

  // Edit title on blur or Enter
  chatHeaderTitle.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      chatHeaderTitle.blur();
    }
  });
  chatHeaderTitle.addEventListener("blur", () => {
    if (!currentChatId) return;
    const chat = chats.find(c => c.id === currentChatId);
    const text = chatHeaderTitle.textContent.trim();
    if (chat && text && text !== chat.title) {
      chat.title = text;
      saveChats();
      showToast("Conversation renamed.", "fa-circle-check");
    }
  });

  // Clear current chat messages
  btnClearChat.addEventListener("click", clearCurrentChat);

  // Export dropdown setup
  btnExport.addEventListener("click", (e) => {
    e.stopPropagation();
    exportDropdown.classList.toggle("open");
  });
  document.addEventListener("click", () => {
    exportDropdown.classList.remove("open");
  });

  exportMd.addEventListener("click", exportConversationAsMarkdown);
  exportJson.addEventListener("click", exportConversationAsJson);
  exportPrint.addEventListener("click", () => window.print());

  // Settings Modal setup
  btnSettings.addEventListener("click", () => {
    loadSettings();
    updateDatabaseStats();
    renderCustomPromptsSettingsList();
    settingsModal.classList.add("open");
  });
  btnCloseSettings.addEventListener("click", () => {
    settingsModal.classList.remove("open");
  });
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.remove("open");
    }
  });

  btnSaveSettings.addEventListener("click", () => {
    saveSettings();
    settingsModal.classList.remove("open");
  });

  tabLinks.forEach(link => {
    link.addEventListener("click", () => {
      tabLinks.forEach(l => l.classList.remove("active"));
      tabPanels.forEach(p => p.classList.remove("active"));
      
      link.classList.add("active");
      document.getElementById(link.dataset.tab).classList.add("active");
    });
  });

  // Settings Profile customization details
  fontSizeSlider.addEventListener("input", () => {
    fontSizeVal.textContent = fontSizeSlider.value;
  });
  tempSlider.addEventListener("input", () => {
    tempVal.textContent = tempSlider.value;
  });
  maxTokensSlider.addEventListener("input", () => {
    maxTokensValDisplay.textContent = maxTokensSlider.value;
  });
  speedSlider.addEventListener("input", () => {
    speedVal.textContent = speedSlider.value;
  });

  btnRandomAvatar.addEventListener("click", () => {
    const seeds = ["Aero", "Byte", "Pixel", "Nova", "Cosmo", "Titan", "Zeta", "Flux", "Sigma", "Omega"];
    const randomSeed = seeds[Math.floor(Math.random() * seeds.length)] + Math.floor(Math.random() * 100);
    avatarSeedInput.value = randomSeed;
    showToast("New avatar seed generated!", "fa-shuffle");
  });

  // Data management settings controls
  btnClearDb.addEventListener("click", () => {
    if (confirm("CRITICAL WARNING: This will permanently delete ALL conversations and data settings. Proceed?")) {
      localStorage.clear();
      chats = [];
      currentChatId = null;
      settings = { ...defaultSettings };
      applySettings();
      renderHistory();
      showLandingView();
      settingsModal.classList.remove("open");
      showToast("Local Database Reset Complete.", "fa-circle-info");
    }
  });

  btnExportBackup.addEventListener("click", exportBackupFile);
  btnImportBackupFile.addEventListener("change", importBackupFile);

  // My Templates Prompt Creator settings control
  btnSaveCustomPrompt.addEventListener("click", () => {
    const title = customPromptTitle.value.trim();
    const cat = customPromptCat.value;
    const body = customPromptBody.value.trim();
    if (!title || !body) {
      showToast("Please enter a title and template prompt text.", "fa-circle-exclamation");
      return;
    }
    saveCustomPrompt(title, cat, body);
    customPromptTitle.value = "";
    customPromptBody.value = "";
    renderCustomPromptsSettingsList();
    showToast("Template saved successfully!", "fa-circle-check");
  });

  // Prompt Library Drawer Setup
  btnPromptLibrary.addEventListener("click", () => {
    renderPromptLibrary();
    promptModal.classList.add("open");
  });
  btnClosePromptLibrary.addEventListener("click", () => {
    promptModal.classList.remove("open");
  });
  promptModal.addEventListener("click", (e) => {
    if (e.target === promptModal) {
      promptModal.classList.remove("open");
    }
  });
  promptLibrarySearch.addEventListener("input", renderPromptLibrary);
}

// 9. File upload parsing helper
function handleFileAttachment(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    showToast("File size too large. Limit is 2MB.", "fa-circle-exclamation");
    fileInput.value = "";
    return;
  }

  const reader = new FileReader();

  if (file.type.startsWith("image/")) {
    reader.onload = () => {
      currentAttachment = {
        name: file.name,
        type: file.type,
        size: file.size,
        data: reader.result // Base64 image
      };
      previewFilename.textContent = file.name;
      attachmentPreviewBar.style.display = "flex";
      showToast("Image attachment ready.", "fa-image");
    };
    reader.readAsDataURL(file);
  } else {
    // Read text snippets
    reader.onload = () => {
      currentAttachment = {
        name: file.name,
        type: file.type,
        size: file.size,
        data: reader.result // File text
      };
      previewFilename.textContent = file.name;
      attachmentPreviewBar.style.display = "flex";
      
      // Also automatically paste snippet text context in chat text input
      chatTextarea.value += `\n\n[Attached File: ${file.name}]\n\`\`\`\n${reader.result}\n\`\`\`\n`;
      adjustTextareaHeight();
      updateInputStats();
      showToast("Text file loaded into chat window.", "fa-file-lines");
    };
    reader.readAsText(file);
  }
}

// 10. Suggestions card handler
function setupSuggestions() {
  const cards = document.querySelectorAll(".suggestion-card");
  cards.forEach(card => {
    card.addEventListener("click", () => {
      const promptId = card.dataset.promptId;
      const templates = getPrompts();
      const match = templates.find(t => t.id === promptId);
      if (match) {
        chatTextarea.value = match.prompt;
        adjustTextareaHeight();
        updateInputStats();
        chatTextarea.focus();
      }
    });
  });
}

// 11. Prompts Library rendering (modal drawer)
let activeCategoryFilter = "All";

function renderPromptLibrary() {
  const query = promptLibrarySearch.value.toLowerCase();
  const list = getPrompts();

  // Filter categories
  const categories = ["All", ...new Set(list.map(p => p.category))];
  promptLibraryCategories.innerHTML = "";
  categories.forEach(cat => {
    const active = cat === activeCategoryFilter ? "active" : "";
    const badge = document.createElement("span");
    badge.className = `prompt-cat-badge ${active}`;
    badge.textContent = cat;
    badge.addEventListener("click", () => {
      activeCategoryFilter = cat;
      renderPromptLibrary();
    });
    promptLibraryCategories.appendChild(badge);
  });

  // Filter list
  const filtered = list.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(query) || p.prompt.toLowerCase().includes(query);
    const matchesCat = activeCategoryFilter === "All" || p.category === activeCategoryFilter;
    return matchesSearch && matchesCat;
  });

  promptTemplatesGrid.innerHTML = "";
  if (filtered.length === 0) {
    promptTemplatesGrid.innerHTML = `<p style="grid-column: span 2; text-align: center; color: var(--text-secondary);">No prompt templates matches found.</p>`;
    return;
  }

  filtered.forEach(p => {
    const card = document.createElement("div");
    card.className = "prompt-template-card";
    card.innerHTML = `
      <div class="prompt-template-card-header">
        <h4>${escapeHTML(p.title)}</h4>
        <span>${escapeHTML(p.category)}</span>
      </div>
      <p>${escapeHTML(p.prompt)}</p>
    `;

    card.addEventListener("click", () => {
      chatTextarea.value = p.prompt;
      adjustTextareaHeight();
      updateInputStats();
      promptModal.classList.remove("open");
      chatTextarea.focus();
    });
    promptTemplatesGrid.appendChild(card);
  });
}

function renderCustomPromptsSettingsList() {
  customPromptsList.innerHTML = "";
  const list = getPrompts().filter(p => p.id.startsWith("custom-"));
  if (list.length === 0) {
    customPromptsList.innerHTML = `<p style="font-size:0.8rem; color:var(--text-secondary);">No custom templates created yet.</p>`;
    return;
  }

  list.forEach(p => {
    const item = document.createElement("div");
    item.className = "custom-prompt-item";
    item.innerHTML = `
      <div class="custom-prompt-item-info">
        <span class="custom-prompt-item-title">${escapeHTML(p.title)}</span>
        <span class="custom-prompt-item-cat">${escapeHTML(p.category)}</span>
      </div>
      <button class="btn-item-action btn-delete-custom" style="color:#ef4444;"><i class="fa-solid fa-trash-can"></i></button>
    `;

    item.querySelector(".btn-delete-custom").addEventListener("click", () => {
      if (confirm(`Delete custom template "${p.title}"?`)) {
        deleteCustomPrompt(p.id);
        renderCustomPromptsSettingsList();
        showToast("Template deleted.", "fa-trash-can");
      }
    });

    customPromptsList.appendChild(item);
  });
}

// 12. Backup files management (settings)
function updateDatabaseStats() {
  dataTotalChats.textContent = chats.length;
  // estimate localStorage size
  let totalSize = 0;
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      totalSize += ((localStorage[key].length + key.length) * 2);
    }
  }
  dataStorageSize.textContent = (totalSize / 1024).toFixed(1) + " KB";
}

function exportBackupFile() {
  const data = {
    chats: chats,
    settings: settings,
    customPrompts: localStorage.getItem("sigmagpt_custom_prompts")
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sigmagpt_backup_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Database backup downloaded.", "fa-file-export");
}

function importBackupFile(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      if (data.chats) {
        chats = data.chats;
        localStorage.setItem("sigmagpt_chats", JSON.stringify(chats));
      }
      if (data.settings) {
        settings = { ...defaultSettings, ...data.settings };
        localStorage.setItem("sigmagpt_settings", JSON.stringify(settings));
      }
      if (data.customPrompts) {
        localStorage.setItem("sigmagpt_custom_prompts", data.customPrompts);
      }
      
      init();
      showToast("Data backup restored successfully!", "fa-circle-check");
      settingsModal.classList.remove("open");
    } catch (err) {
      showToast("Error parsing backup file.", "fa-circle-exclamation");
    }
  };
  reader.readAsText(file);
}

// 13. Exporters for current conversation (Markdown, JSON)
function exportConversationAsMarkdown() {
  if (!currentChatId) return;
  const chat = chats.find(c => c.id === currentChatId);
  if (!chat || chat.messages.length === 0) return;

  let md = `# Conversation Title: ${chat.title}\n`;
  md += `*Model: ${getModelPrettyName(chat.model)}* | *Created: ${new Date(chat.createdTime).toLocaleString()}*\n\n---\n\n`;

  chat.messages.forEach(msg => {
    const roleName = msg.role === "user" ? "USER" : "SIGMA_GPT";
    md += `### **${roleName}**\n\n${msg.content}\n\n`;
    if (msg.attachments && msg.attachments.length > 0) {
      msg.attachments.forEach(att => {
        md += `*Attachment: ${att.name} (${formatBytes(att.size)})*\n\n`;
      });
    }
    md += `---\n\n`;
  });

  const blob = new Blob([md], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${chat.title.toLowerCase().replace(/[^a-z0-9]/g, "_")}_export.md`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Markdown exported.", "fa-file-export");
}

function exportConversationAsJson() {
  if (!currentChatId) return;
  const chat = chats.find(c => c.id === currentChatId);
  if (!chat) return;

  const blob = new Blob([JSON.stringify(chat, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${chat.title.toLowerCase().replace(/[^a-z0-9]/g, "_")}_export.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Raw JSON exported.", "fa-file-export");
}

// 14. Styling helpers & Utilities
function adjustTextareaHeight() {
  chatTextarea.style.height = "auto";
  chatTextarea.style.height = Math.min(chatTextarea.scrollHeight, 200) + "px";
}

function updateInputStats() {
  const chars = chatTextarea.value.length;
  const words = chars > 0 ? chatTextarea.value.trim().split(/\s+/).length : 0;
  statsCounter.textContent = `${chars} chars | ${words} words`;
}

function scrollToBottom() {
  const area = document.querySelector(".chat-area-container");
  area.scrollTop = area.scrollHeight;
}

function getModelPrettyName(model) {
  switch(model) {
    case "sigma-1.0-ultra": return "⚡ Sigma 1.0 Ultra";
    case "sigma-1.0-flash": return "💨 Sigma 1.0 Flash";
    case "gpt-4o": return "🤖 GPT-4o";
    case "gpt-4-turbo": return "🧠 GPT-4 Turbo";
    case "gemini-1.5-pro": return "💎 Gemini 1.5 Pro";
    case "gemini-1.5-flash": return "✨ Gemini 1.5 Flash";
    default: return "⚡ AI Assistant";
  }
}

function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;"
    }[tag] || tag)
  );
}

// Start App
window.addEventListener("DOMContentLoaded", init);
window.addEventListener("resize", () => {
  if (window.innerWidth > 768) {
    sidebar.classList.remove("open");
  }
});
