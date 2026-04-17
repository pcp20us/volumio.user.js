// ==UserScript==
// @name         Volumio Remove Track + Album (Android Stable)
// @namespace    http://tampermonkey.net/
// @version      3.0
// @match        http://volumio.local/*
// @match        http://192.168.1.*/*
// @match        http://*/*
// @grant        GM_xmlhttpRequest
// @connect      192.168.1.54
// @connect      volumio.local
// @run-at       document-end
// ==/UserScript==
// latest android version working buttons but not talking to server
(function() {
'use strict';

console.log("🔥 ANDROID SCRIPT RUNNING");

function init() {
    if (!document.body) return setTimeout(init, 300);

    if (document.getElementById("remove-track-btn")) return;

    // --- CREATE BUTTONS ---
    const trackBtn = document.createElement("button");
    const albumBtn = document.createElement("button");

    trackBtn.id = "remove-track-btn";
    albumBtn.id = "remove-album-btn";

    trackBtn.textContent = "🎵";
    albumBtn.textContent = "📁";

    // --- STYLE ---
    function styleBtn(btn, bottom, right, color) {
        Object.assign(btn.style, {
            position: "fixed",
            bottom: bottom,
            right: "90px",
            width: "36px",
            height: "36px",
            background: color,
            color: "white",
            border: "none",
            borderRadius: "50%",
            zIndex: "9999",
            fontSize: "18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
            opacity: "0.9"
        });
    }

    // 👉 Positioned for thumb reach on Android
    styleBtn(trackBtn, "90px", "15px", "#e53935");
    styleBtn(albumBtn, "140px", "15px", "#8e24aa");

    document.body.appendChild(trackBtn);
    document.body.appendChild(albumBtn);

    // --- SIMPLE TOOLTIP (fast) ---
    function toast(msg) {
        const t = document.createElement("div");
        t.textContent = msg;

        Object.assign(t.style, {
            position: "fixed",
            bottom: "160px",
            right: "15px",
            background: "rgba(0,0,0,0.7)",
            color: "white",
            padding: "6px 10px",
            borderRadius: "6px",
            fontSize: "12px",
            zIndex: "10000"
        });

        document.body.appendChild(t);
        setTimeout(() => t.remove(), 1000);
    }

    // --- API ---
    // --- API (DEBUG VERSION) ---
	// --- API (DEBUG VERSION) ---
// --- API (DEBUG VERSION) ---
function getState(cb) {
    GM_xmlhttpRequest({
        method: "GET",
        url: "http://volumio.local/api/v1/getstate",

        onload: res => {
            console.log("STATUS:", res.status);
            console.log("RESPONSE TEXT:", res.responseText);

            try {
                const data = JSON.parse(res.responseText);
                console.log("PARSED:", data);

                // 🔥 ALWAYS call cb so UI doesn't die
                cb(data?.uri || null);

                if (!data?.uri) {
                    console.log("No URI in response");
                }

            } catch (e) {
                console.log("Parse error:", e);
                cb(null); // 🔥 keep UI alive even on error
            }
        },

        onerror: err => {
            console.log("REQUEST ERROR:", err);
            cb(null); // 🔥 prevent UI from breaking
        },

        ontimeout: () => {
            console.log("REQUEST TIMEOUT");
            cb(null);
        }
    });
}

        onerror: err => {
            console.log("REQUEST ERROR:", err);
        },

        ontimeout: () => {
            console.log("REQUEST TIMEOUT");
        }
    });
}

    function send(path) {
    alert("Sending: " + path);

    fetch("http://192.168.1.54:8080/add_delete", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ path })
    })
    .then(res => res.text())
    .then(data => {
        alert("SERVER: " + data);
    })
    .catch(err => {
        alert("ERROR: " + err);
        console.log(err);
    });
}

    // --- EVENTS ---
    trackBtn.onclick = () => {
        toast("Delete Song");
        getState(uri => {
            send(uri);

            GM_xmlhttpRequest({
                method: "GET",
                url: "http://volumio.local/api/v1/commands/?cmd=next"
            });
        });
    };

    albumBtn.onclick = () => {
        toast("Delete Album");
        getState(uri => {
            const album = uri.substring(0, uri.lastIndexOf("/"));
            send(album);
        });
    };
}

// keep it alive (Volumio reloads UI)
setInterval(init, 2000);

})();
