import dotenv from "dotenv";
import express from "express";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const googleModel = process.env.GOOGLE_MODEL || "gemini-2.5-flash";
const googleApiKey = process.env.GOOGLE_GENERATIVE_API || process.env.GOOGLE_API_KEY;
const systemPrompt =
  "You are a helpful, concise assistant. Answer clearly and ask a follow-up question only when it is useful.";

async function getGeminiReply(messages) {
  const contents = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }]
  }));

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${googleModel}:generateContent?key=${encodeURIComponent(
      googleApiKey
    )}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        contents,
        generationConfig: {
          temperature: 0.7
        }
      })
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Gemini request failed.");
  }

  const data = await response.json();
  const reply = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  return reply || "I could not generate a response.";
}

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

app.post("/api/chat", async (req, res) => {
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];

  const cleanMessages = messages
    .filter((message) => ["system", "user", "assistant"].includes(message.role))
    .map((message) => ({
      role: message.role,
      content: String(message.content || "").slice(0, 8000)
    }))
    .filter((message) => message.content.trim().length > 0);

  if (cleanMessages.length === 0) {
    return res.status(400).json({ error: "Send at least one message." });
  }

  if (!googleApiKey) {
    return res.json({
      reply:
        "Demo mode is running. Add GOOGLE_GENERATIVE_API to a .env file and restart the server to get real Gemini replies."
    });
  }

  try {
    const reply = await getGeminiReply(cleanMessages);
    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "The Gemini request failed. Check your Google API key, model name, and server logs."
    });
  }
});

app.listen(port, () => {
  console.log(`Chat app running at http://localhost:${port}`);
});
