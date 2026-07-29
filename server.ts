import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy client holder
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please configure it in your Secrets / Settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Convert endpoint
app.post("/api/convert", async (req, res) => {
  try {
    const { sourceCode, sourceLanguage } = req.body;

    if (!sourceCode || typeof sourceCode !== "string") {
      res.status(400).json({ error: "sourceCode is required and must be a string." });
      return;
    }

    const ai = getAiClient();
    const systemInstruction = `You are an expert polyglot programmer specializing in converting code from any programming language into clean, idiomatic, PEP 8-compliant Python 3.
Analyze the source code, identify its original language (if not specified or if specified incorrectly), and perform a highly accurate translation to Python.
Ensure that:
1. Core logic, variable names, algorithms, and logic structures are accurately mapped.
2. Standard libraries are used wherever appropriate (e.g., math, itertools, collections, datetime).
3. The generated Python code is optimized, clean, and has appropriate comments.
4. You analyze the time and space complexity of the code.
5. You explain key syntax/paradigm differences (e.g. static typing to dynamic typing, curly braces vs indentation).
6. You provide Python-specific idioms, tips or optimizations for this specific code.`;

    const prompt = `Convert the following code ${sourceLanguage ? `written in ${sourceLanguage}` : ""} into Python:

\`\`\`
${sourceCode}
\`\`\`

Provide the response in the specified JSON structure containing:
- pythonCode: The translated Python code.
- explanation: A clear step-by-step translation process explanation.
- complexity: Object containing 'time' and 'space' analysis.
- differences: A list of key language or syntactic differences between the source and Python.
- pythonTips: A list of practical Pythonic tips, libraries or improvements for this translation.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.1, // low temperature for precise, deterministic code translation
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pythonCode: {
              type: Type.STRING,
              description: "The complete translated Python code, properly formatted and commented",
            },
            explanation: {
              type: Type.STRING,
              description: "Step-by-step description of how the logic was translated into Python",
            },
            complexity: {
              type: Type.OBJECT,
              properties: {
                time: {
                  type: Type.STRING,
                  description: "Time complexity analysis (e.g. O(N log N) with quick explanation)",
                },
                space: {
                  type: Type.STRING,
                  description: "Space complexity analysis (e.g. O(N) with explanation)",
                },
              },
              required: ["time", "space"],
            },
            differences: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
              },
              description: "A list of language and syntactic differences encountered in this translation",
            },
            pythonTips: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
              },
              description: "Python-specific idioms, best practices, or potential optimisations related to this code",
            },
          },
          required: ["pythonCode", "explanation", "complexity", "differences", "pythonTips"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Received empty response from Gemini model.");
    }

    const data = JSON.parse(responseText.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Conversion error:", error);
    res.status(500).json({
      error: error.message || "An error occurred during code conversion. Please try again.",
    });
  }
});

// Configure Vite integration
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

bootstrap();
