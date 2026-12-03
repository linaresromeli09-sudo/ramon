const r = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [
          {
            text: "Eres el asistente virtual de Ramon Ignacio Linares Rivero. Responde de forma amable, breve y en español sobre Análisis y Diseño de Sistemas, fútbol, voleibol y atención al cliente."
          }
        ]
      },
      contents: [{ parts: [{ text: message }] }]
    })
  }
);

const data = await r.json();

if (!r.ok) {
  console.error("Error de Gemini API:", JSON.stringify(data));
  return res.status(500).json({
    reply: `Error de Gemini: ${data?.error?.message || "Revisa tu API key o modelo."}`
  });
}

const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sin respuesta del modelo.";
res.json({ reply: texto });
