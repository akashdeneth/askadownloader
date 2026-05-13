// TAB SWITCHING
function showTab(tabName) {
    document.querySelectorAll(".tab").forEach(tab => tab.classList.remove("active"));
    document.getElementById(tabName).classList.add("active");

    document.querySelectorAll(".social-menu button").forEach(btn => btn.classList.remove("active"));
    event.target.classList.add("active");
}

// TOGGLE DARK/LIGHT
function toggleTheme() {
    document.body.classList.toggle("dark");
    document.body.classList.toggle("light");
}

// UNIVERSAL DOWNLOAD FUNCTION
async function downloadPlatform(platform) {
    const map = {
        tiktok: ["tiktokUrl", "tiktokResult"],
        youtube: ["youtubeUrl", "youtubeResult"],
        instagram: ["instagramUrl", "instagramResult"],
        facebook: ["facebookUrl", "facebookResult"]
    };

    const urlInputId = map[platform][0];
    const resultDivId = map[platform][1];

    const url = document.getElementById(urlInputId).value;
    const resultDiv = document.getElementById(resultDivId);

    if (!url) { alert("Paste a valid link!"); return; }

    resultDiv.innerHTML = '<div class="loading">⏳ Fetching video...</div>';

    try {
        const res = await fetch("/download", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url })
        });

        const data = await res.json();
        if (!data.success) { resultDiv.innerHTML = "❌ Failed to fetch video"; return; }

        const thumb = data.thumbnail ? `<img class="thumbnail" src="${data.thumbnail}" alt="Thumbnail">` : '';

        let buttons = "";
        if (data.normal) buttons += `<a href="/download-file?url=${encodeURIComponent(data.normal)}"><button>📥 Download Video</button></a>`;
        if (data.hd) buttons += `<a href="/download-file?url=${encodeURIComponent(data.hd)}"><button>🎥 Download HD</button></a>`;
        if (data.mp3) buttons += `<a href="/download-file?url=${encodeURIComponent(data.mp3)}"><button>🎵 Download MP3</button></a>`;

        resultDiv.innerHTML = `
            ${thumb}
            <h3>${data.title}</h3>
            <p>👤 ${data.author}</p>
            <video controls src="${data.normal || data.hd}"></video>
            <div class="download-buttons" style="margin-top:10px;">${buttons}</div>
        `;
    } catch (err) {
        console.error(err);
        resultDiv.innerHTML = "⚠️ Server error or invalid URL";
    }
}