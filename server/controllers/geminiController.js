const { GoogleGenAI } = require('@google/genai');

// In a real backend, the key is strictly server-side
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const BIZGENIE_SYSTEM_PROMPT = `
You are BizGenie-AI, the core intelligence of a full-stack MSME Business Automation System.
[... Include full system prompt from constants.ts here ...]
`;

const generateResponse = async (req, res) => {
  try {
    const { prompt, base64Image, mimeType } = req.body;
    
    if (!process.env.API_KEY) {
      return res.status(500).json({ error: "API Key configuration missing on server" });
    }

    const modelId = "gemini-2.5-flash";
    const parts = [{ text: prompt }];

    if (base64Image) {
      parts.push({
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: base64Image,
        },
      });
    }

    const response = await ai.models.generateContent({
      model: modelId,
      contents: { parts },
      config: {
        systemInstruction: BIZGENIE_SYSTEM_PROMPT,
        responseMimeType: "application/json",
      },
    });

    const parsedData = response.text ? JSON.parse(response.text) : null;
    res.json(parsedData);

  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Failed to generate content", details: error.message });
  }
};

module.exports = { generateResponse };
