// PROJECT: GHOST PROTOCOL (V12) - CORE ENGINE
// CLASSIFICATION: PHASE 1 STANDALONE

const HYDRA_POOL = [
  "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",
  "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",
  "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",
  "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"
];

let currentKeyIndex = 0;

// --- 1. HOTKEY ORCHESTRATION ---
chrome.commands.onCommand.addListener((command) => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs[0];
    if (!activeTab) return;

    if (command === "trigger-capture") {
      console.log("Ghost Protocol: Initializing Stealth Acquisition...");
      // Capture the visible area of the active tab as a Data URL
      chrome.tabs.captureVisibleTab(null, { format: 'png' }, (dataUrl) => {
        setupOffscreen().then(() => {
          chrome.runtime.sendMessage({ 
            target: 'offscreen', 
            action: 'PROCESS_IMAGE',
            imageData: dataUrl 
          });
        });
      });
    }
  });
});

// --- 2. OFFSCREEN SANDBOX (OCR) ---
async function setupOffscreen() {
  if (await chrome.offscreen.hasDocument()) return;
  await chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['DOM_PARSER'],
    justification: 'Executing local WASM OCR for internal diagnostic data extraction.',
  });
}

// --- 3. HYDRA POOL (AI SOLVER) ---
async function fetchSolution(text) {
  const apiKey = HYDRA_POOL[currentKeyIndex];
  
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3-70b-8192",
        messages: [
          { role: "system", content: "You are an automated solver. Return ONLY the answer. No explanations." },
          { role: "user", content: `Solve this: ${text}` }
        ]
      })
    });

    if (response.status === 429) throw new Error("Key Rotated");
    const data = await response.json();
    return data.choices[0].message.content;

  } catch (err) {
    currentKeyIndex = (currentKeyIndex + 1) % HYDRA_POOL.length;
    return fetchSolution(text);
  }
}

// --- 4. COMMUNICATION HUB ---
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "OCR_RESULT") {
    console.log("OCR Data Acquired. Consulting Hydra Pool...");
    fetchSolution(request.text).then(solution => {
      chrome.tabs.sendMessage(sender.tab.id, { 
        action: "DISPLAY_SOLUTION", 
        solution: solution 
      });
    });
  }
});