const { GoogleGenAI } = require("@google/genai");

// The client gets the API key from the environment variable `GEMINI_API_KEY`.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function genAi(prompt) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text;
}

async function genAiStructuredOutput(prompt) {
  const response = await genAi(prompt);
  const json = response.replace("```json", "").replace("```", "");
  return JSON.parse(json);
}

module.exports = { genAi, genAiStructuredOutput};
