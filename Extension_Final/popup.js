// PROJECT: GHOST PROTOCOL (V12) - THE "COVER" LOGIC
// PURPOSE: DECOY SPEED TEST & AUTHENTICATION GATEKEEPER

import { auth, generateHWID, signInWithEmailAndPassword, onAuthStateChanged } from "./firebase_config.js";

document.addEventListener('DOMContentLoaded', () => {
    const testBtn = document.getElementById('testBtn');
    const pingEl = document.getElementById('ping');
    const dlEl = document.getElementById('dl');
    const progressEl = document.querySelector('.progress');

    // --- 1. DECOY LOGIC: SIMULATED SPEED TEST ---
    testBtn.addEventListener('click', () => {
        testBtn.innerText = "DIAGNOSING...";
        testBtn.disabled = true;
        progressEl.style.width = "0%";

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                finalizeTest();
            }
            progressEl.style.width = `${progress}%`;
        }, 200);
    });

    function finalizeTest() {
        pingEl.innerText = (Math.floor(Math.random() * 20) + 5) + " ms";
        dlEl.innerText = (Math.random() * (300 - 200) + 200).toFixed(1);
        testBtn.innerText = "RE-RUN DIAGNOSTICS";
        testBtn.disabled = false;
    }

    // --- 2. PHASE 2: AUTH & HWID VERIFICATION ---
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            const hwid = await generateHWID();
            console.log(`[SYSTEM]: HWID Generated: ${hwid}`);
            
            // Sync with background script to enable Ghost Protocol
            chrome.runtime.sendMessage({ 
                action: "AUTH_SUCCESS", 
                uid: user.uid, 
                hwid: hwid 
            });

            // Update UI status to look "Verified"
            document.querySelector('.status').innerText = `NODE: ${user.email.split('@')[0].toUpperCase()} | HWID: VERIFIED`;
            document.querySelector('.status').style.color = "#00ff00";
        } else {
            // If not logged in, you could trigger a hidden login prompt here
            console.warn("Ghost Protocol: Unauthorized Access.");
        }
    });
});