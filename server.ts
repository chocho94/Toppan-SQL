import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // AI Analysis Endpoint
  app.post("/api/analyze", async (req, res) => {
    try {
      const { dataInput } = req.body;

      if (!GEMINI_API_KEY) {
        return res.status(500).json({ error: "Gemini API Key is not configured." });
      }

      const genAI = new GoogleGenAI(GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

      const prompt = `You are an expert Data Analyst and System Integration Engine. 
Analyze the following input data (raw CSV or database snapshot). 
Calculate professional marketing business metrics such as Customer LTV, Retention trends, Monthly revenue, or Target Segments.

STRICT INSTRUCTIONS:
1. Output the result STRICTLY in standardized JSON format.
2. DO NOT include any conversational text.
3. DO NOT wrap the output in markdown code blocks.
4. The response must be 100% PURE RAW JSON.
5. Include an "executive_summary" field in Professional Japanese Business Level (Keigo), summarizing key metrics for executive directors. Do not mention AI.

Strict JSON Output Format:
{
  "chart_type": "bar" | "line" | "pie",
  "labels": ["Label 1", "Label 2", ...],
  "datasets": [
    {
      "label": "Metric Title",
      "data": [number, number, ...]
    }
  ],
  "executive_summary": "プロフェッショナルな日本語の分析要約"
}

DATA INPUT:
${dataInput}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim();
      
      // Clean up potential markdown formatting if model ignores instructions
      const cleanedText = text.replace(/^```json/, '').replace(/```$/, '').trim();
      
      try {
        const jsonResponse = JSON.parse(cleanedText);
        res.json(jsonResponse);
      } catch (parseError) {
        console.error("JSON Parse Error:", text);
        res.status(500).json({ error: "Failed to parse AI response as JSON.", raw: text });
      }
    } catch (error: any) {
      console.error("Analysis Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
