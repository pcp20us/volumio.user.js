// ==UserScript==
// @name         Volumio Remove Track + Album Android version
// @namespace    http://tampermonkey.net/
// @version      2.0
// @match        http://volumio.local/*
// @match        http://192.168.1.*/*
// @grant        GM_xmlhttpRequest
// @connect      192.168.1.54
// @connect      volumio.local
// ==/UserScript==

(function() {
'use strict';

console.log("🔥 VOLUMIO SCRIPT IS RUNNING");

function waitForBody() {
    if (!document.body) return setTimeout(waitForBody, 100);

    if (document.getElementById("remove-track-btn")) return;

    // --- CREATE BUTTONS ---
    const trackBtn = document.createElement("button");
    const albumBtn = document.createElement("button");

    trackBtn.id = "remove-track-btn";
    albumBtn.id = "remove-album-btn";

    trackBtn.textContent = "🎵";
    albumBtn.textContent = "📁";

    // ✅ CLEAN NATIVE TOOLTIP
    trackBtn.title = "Delete Song";
    albumBtn.title = "Delete Album";

    // --- STYLE FUNCTION ---
    function styleBtn(btn, bottom, color) {
        Object.assign(btn.style, {
            position: "fixed",
            bottom: bottom,
            right: "90px",
            width: "30px",
            height: "30px",
            background: color,
            color: "white",
            border: "none",
            borderRadius: "50%",
            cursor: "pointer",
            zIndex: "9999",
            fontSize: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s ease",
            boxShadow: "0 3px 8px rgba(0,0,0,0.4)"
        });

        btn.onmouseenter = () => {
            btn.style.transform = "scale(1.15)";
        };

        btn.onmouseleave = () => {
            btn.style.transform = "scale(1)";
        };
    }

    styleBtn(trackBtn, "50px", "#e53935");
    styleBtn(albumBtn, "90px", "#8e24aa");

    document.body.appendChild(trackBtn);
    document.body.appendChild(albumBtn);

    // --- API ---
    function getState(cb) {
        GM_xmlhttpRequest({
            method: "GET",
            url: "http://volumio.local/api/v1/getstate",
            onload: res => {
                try {
                    const data = JSON.parse(res.responseText);
                    if (data && data.uri) cb(data.uri);
                    else alert("No track info");
                } catch (e) {
                    console.log("Parse error", e);
                }
            }
        });
    }

    function send(path) {
        GM_xmlhttpRequest({
            method: "POST",
            url: "http://192.168.1.54:8080/add_delete",
            headers: { "Content-Type": "application/json" },
            data: JSON.stringify({ path }),
            onload: res => console.log("SENT:", res.responseText),
            onerror: err => console.log("POST failed", err)
        });
    }

    // --- EVENTS ---
    trackBtn.onclick = () => {
        getState(uri => {
            send(uri);

            GM_xmlhttpRequest({
                method: "GET",
                url: "http://volumio.local/api/v1/commands/?cmd=next"
            });
        });
    };

    albumBtn.onclick = () => {
        getState(uri => {
            const album = uri.substring(0, uri.lastIndexOf("/"));
            send(album);
        });
    };
}

waitForBody();

})();