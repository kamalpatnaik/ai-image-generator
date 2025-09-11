// server/routes/stableRoutes.js
import express from "express";
import * as dotenv from "dotenv";
dotenv.config();

const router = express.Router();

// Uses global fetch (Node 18+). If you get "fetch is not defined" install node-fetch.
router.post("/", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "Prompt is required" });

    if (!process.env.STABILITY_API_KEY) {
      return res.status(500).json({ error: "STABILITY_API_KEY not set on server" });
    }

    const response = await fetch(
      "https://api.stability.ai/v1/generation/stable-diffusion-v1-6/text-to-image",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.STABILITY_API_KEY}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          text_prompts: [{ text: prompt }],
          cfg_scale: 7,
          height: 512,
          width: 512,
          samples: 1,
          steps: 30,
        }),
      }
    );

    if (!response.ok) {
      const text = await response.text();
      console.error("Stability API error (raw):", text);
      return res.status(response.status).json({ error: text });
    }

    const data = await response.json();

    // try common response locations for base64
    const base64 =
      data?.artifacts?.[0]?.base64 ||
      data?.artifacts?.[0]?.b64 ||
      data?.data?.[0]?.b64_json ||
      null;

    if (!base64) {
      console.error("Stable API response shape unexpected:", JSON.stringify(data).slice(0, 2000));
      return res.status(500).json({ error: "No image returned from Stability API" });
    }

    return res.status(200).json({ photo: base64 });
  } catch (err) {
    console.error("Stable route error:", err);
    return res.status(500).json({ error: err.message || "Failed to generate image" });
  }
});

export default router;
