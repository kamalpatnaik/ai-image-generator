import express from "express";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res
        .status(400)
        .json({ success: false, message: "Prompt is required" });
    }

    console.log("Incoming prompt:", prompt);

    const HF_API_URL =
      "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0";

    console.log("Calling HF API:", HF_API_URL);
    console.log("Using key:", process.env.HF_API_KEY?.slice(0, 10) + "...");

    const response = await fetch(HF_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.HF_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: prompt }),
    });

    // Handle Hugging Face errors
    if (!response.ok) {
      const errText = await response.text();
      console.error(" HF API error:", response.status, errText);
      return res.status(response.status).json({
        success: false,
        message: "HF API call failed",
        details: errText,
      });
    }

    // Response should be an image (binary)
    const buffer = await response.arrayBuffer();
    const base64Image = Buffer.from(buffer).toString("base64");

    console.log("Image generated successfully");
    res.status(200).json({ success: true, photo: base64Image });
  } catch (err) {
    console.error(" Server error:", err);
    res
      .status(500)
      .json({
        success: false,
        message: "Image generation failed",
        error: err.message,
      });
  }
});

export default router;
