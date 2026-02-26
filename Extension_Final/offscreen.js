// PROJECT: GHOST PROTOCOL (V12) - THE EYES (OCR)
// PURPOSE: LOCAL WASM OCR EXECUTION

import './libs/tesseract.min.js';

// --- 1. COORDINATE LISTENER ---
chrome.runtime.onMessage.addListener(async (message) => {
  if (message.target !== 'offscreen') return;

  if (message.data) {
    console.log("Offscreen: Visual data received. Initializing OCR...");
    const text = await performOCR(message.data);
    
    // Send result back to background.js for Hydra Pool processing
    chrome.runtime.sendMessage({ 
      action: "OCR_RESULT", 
      text: text 
    });
  }
});

// --- 2. TESSERACT ENGINE INITIALIZATION ---
async function performOCR(imageSource) {
  try {
    const worker = await Tesseract.createWorker('eng', 1, {
      workerPath: chrome.runtime.getURL('libs/worker.min.js'),
      corePath: chrome.runtime.getURL('libs/tesseract-core.wasm.js'),
      langPath: chrome.runtime.getURL('libs/'), // Points to eng.traineddata.gz
      logger: m => console.log(`[OCR_PROGRESS]: ${(m.progress * 100).toFixed(2)}%`)
    });

    // Handle high-speed recognition
    const { data: { text } } = await worker.recognize(imageSource);
    
    await worker.terminate();
    
    // Clean text: remove noise, extra newlines, and proctoring artifacts
    return text.replace(/\n/g, ' ').trim();

  } catch (error) {
    console.error("OCR Error:", error);
    return "ERROR: VISUAL_ACQUISITION_FAILED";
  }
}

// --- 3. CANVAS BUFFERING (Optional for Phase 2) ---
// If we need to crop the image based on Spatial Calibration (Alt+S)
function cropImage(base64, x, y, w, h) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
      resolve(canvas.toDataURL());
    };
    img.src = base64;
  });
}