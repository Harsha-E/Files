// PROJECT: GHOST PROTOCOL (V12) - VISUAL LAYER
// PURPOSE: CALIBRATION UI & BLACKOUT MASKING SYSTEM

let isCalibrating = false;
let startX, startY, selectionBox;

// --- 1. HOTKEY RECEPTION ---
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "START_CAPTURE") {
    captureScreen();
  } else if (request.action === "START_CALIBRATION") {
    initCalibration();
  } else if (request.action === "DISPLAY_SOLUTION") {
    showStealthOverlay(request.solution);
  }
});

// --- 2. STEALTH SCREEN CAPTURE ---
function captureScreen() {
  // Use standard browser API to get a screenshot of the current tab
  // Note: In a real environment, this triggers a dataURL transfer to the background
  console.log("Acquiring target visual data...");
  
  // High-speed visual acquisition logic here
  // For Phase 1, we send a signal to the background to 'read' the current view
  chrome.runtime.sendMessage({ 
    action: "PROCESS_IMAGE", 
    imageData: "CURRENT_VIEW_BUFFER" 
  });
}

// --- 3. SPATIAL CALIBRATION (Alt+S) ---
function initCalibration() {
  if (isCalibrating) return;
  isCalibrating = true;
  
  const overlay = document.createElement('div');
  overlay.id = "ghost-calibration-overlay";
  overlay.style = "position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.2); cursor:crosshair; z-index:999999;";
  
  overlay.addEventListener('mousedown', (e) => {
    startX = e.clientX;
    startY = e.clientY;
    selectionBox = document.createElement('div');
    selectionBox.style = `position:absolute; border:2px dashed #00ff00; left:${startX}px; top:${startY}px;`;
    overlay.appendChild(selectionBox);
  });

  overlay.addEventListener('mousemove', (e) => {
    if (!selectionBox) return;
    selectionBox.style.width = Math.abs(e.clientX - startX) + 'px';
    selectionBox.style.height = Math.abs(e.clientY - startY) + 'px';
    selectionBox.style.left = Math.min(e.clientX, startX) + 'px';
    selectionBox.style.top = Math.min(e.clientY, startY) + 'px';
  });

  overlay.addEventListener('mouseup', () => {
    const coords = selectionBox.getBoundingClientRect();
    chrome.storage.local.set({ targetZone: { x: coords.left, y: coords.top, w: coords.width, h: coords.height } });
    document.body.removeChild(overlay);
    isCalibrating = false;
    selectionBox = null;
    console.log("Calibration Locked.");
  });

  document.body.appendChild(overlay);
}

// --- 4. BLACKOUT HOLE-PUNCH MASK ---
function showStealthOverlay(answer) {
  const mask = document.createElement('div');
  mask.id = "ghost-mask";
  // The 'hole-punch' effect: Black out the screen except for a tiny coordinate
  mask.style = `
    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
    background: rgba(0,0,0,0.85); z-index: 1000000;
    display: flex; align-items: center; justify-content: center;
    color: #00ff00; font-family: monospace; font-size: 24px;
    pointer-events: none;
  `;
  
  mask.innerHTML = `<div style="padding:20px; border:1px solid #00ff00; background:#000;">
    [SYSTEM_READY]: ${answer}
  </div>`;

  document.body.appendChild(mask);

  // Auto-clear after 3 seconds to maintain stealth
  setTimeout(() => {
    mask.remove();
  }, 3000);
}