const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

/* 🔥 UNIVERSAL DOWNLOADER */
app.post("/download", (req, res) => {
    const { url } = req.body;

    if (!url) return res.json({ success: false });

    // use yt-dlp for ALL platforms
    exec(`python -m yt_dlp -j "${url}"`, (err, stdout, stderr) => {

        if (err) {
            console.log(stderr);
            return res.json({ success: false });
        }

        try {
            const data = JSON.parse(stdout);

            res.json({
                success: true,
                title: data.title || "No title",
                author: data.uploader || data.channel || "Unknown",
                hd: data.url,
                normal: data.url,
                mp3: data.url
            });

        } catch {
            res.json({ success: false });
        }

    });
});

/* 🔥 FORCE DOWNLOAD */
app.get("/download-file", (req, res) => {
    const fileUrl = req.query.url;

    if (!fileUrl) return res.send("No URL");

    const https = require("https");

    https.get(fileUrl, (stream) => {

        const contentType = stream.headers["content-type"] || "";
        let ext = "mp4";

        if (contentType.includes("audio")) ext = "mp3";

        res.setHeader("Content-Type", contentType);
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="aska_download.${ext}"`
        );

        stream.pipe(res);

    }).on("error", () => {
        res.status(500).send("Download error");
    });
});

app.listen(PORT, () => {
    console.log(`🔥 Server running: http://localhost:${PORT}`);
});