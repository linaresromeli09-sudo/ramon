import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = `
Eres el asistente virtual del portafolio de Ramon Ignacio Linares Rivero.
Responde de forma clara, amable y breve en español.
Información clave sobre Ramon:
- Estudia Análisis y Diseño de Sistemas (lógica de programación, modelado de requerimientos, bases de datos, diagramas de flujo y diseño de sistemas).
- Perfil personal: proactivo, observador, autodidacta, con paciencia, escucha activa y comunicación fluida.
- Fútbol: juega de forma recreativa sin posición fija, adaptándose donde se necesite.
- Voleibol: juega de forma recreativa, principalmente en las posiciones de central y opuesto.
- Atención al cliente: destaca la paciencia y el dominio del discurso como claves del oficio.
`;

app.get("/", (req, res) => {
  res.send("Servidor activo");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== "string") {
      return res.status(400).json({ reply: "Mensaje vacío." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ reply: "Falta GEMINI_API_KEY en Render." });
    }

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: message }]
            }
          ]
        })
      }
    );

    const data = await r.json();

    if (!r.ok) {
      console.error("Error de Gemini:", JSON.stringify(data));
      return res.status(500).json({
        reply: `Error de Gemini: ${data?.error?.message || "No se pudo completar la consulta."}`
      });
    }

    const texto =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sin respuesta del modelo.";

    res.json({ reply: texto });
  } catch (err) {
    console.error("Error en /api/chat:", err);
    res.status(500).json({ reply: "Error al consultar Gemini." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
