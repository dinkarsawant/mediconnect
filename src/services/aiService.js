// src/services/aiService.js

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Local dev uses Vite proxy (/api/gemini from vite.config.js).
// Production (Netlify) calls Google directly.
const API_BASE = import.meta.env.DEV
  ? "/api/gemini"
  : "https://generativelanguage.googleapis.com";

const REQUEST_TIMEOUT_MS = 15000;

const AVAILABLE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
];

function fetchWithTimeout(url, options, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
}

export async function getGeminiReply(message) {
  if (!API_KEY) {
    return {
      title: "MediConnect AI (Offline)",
      text: "API key is missing. Add VITE_GEMINI_API_KEY in your .env file (local) or Netlify environment variables (production).",
      severity: "info",
    };
  }

  let lastError = "";

  for (const model of AVAILABLE_MODELS) {
    try {
      const payload = {
        contents: [
          {
            parts: [
              {
                text: `You are MediConnect AI, a helpful healthcare assistant. Rules: Provide general health info and first-aid. DO NOT diagnose or prescribe. If emergency, tell them to call 112/108 immediately. Keep it under 100 words. User says: ${message}`,
              },
            ],
          },
        ],
        generationConfig: {
          maxOutputTokens: 300,
          thinkingConfig: {
            thinkingLevel: "MINIMAL",
          },
        },
      };

      const response = await fetchWithTimeout(
        `${API_BASE}/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": API_KEY,
          },
          body: JSON.stringify(payload),
        }
      );

      const rawText = await response.text();
      let data = {};

      try {
        data = JSON.parse(rawText);
      } catch {
        lastError = `HTTP ${response.status}: ${rawText.slice(0, 100)}`;
        console.error(`Model ${model} non-JSON response:`, lastError);
        continue;
      }

      if (!response.ok || data.error) {
        lastError = data?.error?.message || `HTTP ${response.status}`;
        console.error(`Model ${model} failed:`, lastError);
        continue;
      }

      const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (replyText) {
        const lower = replyText.toLowerCase();
        const isEmergency =
          lower.includes("112") ||
          lower.includes("108") ||
          lower.includes("emergency") ||
          lower.includes("ambulance");

        return {
          title: isEmergency ? "MediConnect AI - Urgent" : "MediConnect AI",
          text: replyText,
          severity: isEmergency ? "emergency" : "info",
        };
      }
    } catch (error) {
      if (error.name === "AbortError") {
        lastError = `Request timed out after ${REQUEST_TIMEOUT_MS / 1000}s`;
      } else {
        lastError = error.message;
      }
      console.error(`Model ${model} error:`, lastError);
    }
  }

  console.error("All models failed. Last error:", lastError);

  return {
    title: "MediConnect AI (Offline)",
    text: `Could not reach the Gemini server. Error: ${lastError}. (For emergencies call 108)`,
    severity: "info",
  };
}

export function getFollowUps() {
  return [
    "I have a fever",
    "I have a cold and cough",
    "First aid for a burn?",
  ];
}