import "dotenv/config";
import express from "express";
import cors from "cors";
import { ChatGroq } from "@langchain/groq";

const PORT = 3012;

const AGENT_CARD = {
  name: "Itinerary Agent",
  description: "Synthesizes search results and budget breakdowns into a detailed day-by-day travel itinerary.",
  version: "1.0.0",
  url: `http://localhost:${PORT}`,
  capabilities: { streaming: false, pushNotifications: false },
  skills: [
    {
      id: "travel-itinerary",
      name: "Itinerary Synthesis",
      inputModes: ["text"],
      outputModes: ["text"],
    },
  ],
};

const app = express();
app.use(cors());
app.use(express.json());

app.get("/.well-known/agent.json", (_req, res) => {
  res.json(AGENT_CARD);
});

app.post("/", async (req, res) => {
  const { jsonrpc, method, params, id } = req.body;

  if (jsonrpc !== "2.0" || method !== "tasks/send") {
    return res.status(400).json({
      jsonrpc: "2.0",
      error: { code: -32600, message: "Invalid Request" },
      id: id ?? null,
    });
  }

  const taskId = params?.id ?? `task-${Date.now()}`;
  const text = params?.message?.parts?.[0]?.text ?? "";

  console.log(`[itinerary-agent] Task ${taskId}: ${text.slice(0, 80)}...`);

  try {
    const model = new ChatGroq({
  model: "openai/gpt-oss-120b",
  apiKey: process.env.GROQ_API_KEY,
  temperature: 0,
});
    const response = await model.invoke(text);
    const result = response.content || "";

    console.log(`[itinerary-agent] Task ${taskId} completed (${result.length} chars)`);

    res.json({
      jsonrpc: "2.0",
      result: {
        id: taskId,
        status: { state: "completed" },
        artifacts: [
          {
            name: "result",
            parts: [{ type: "text", text: result }],
          },
        ],
      },
      id,
    });
  } catch (err) {
    console.error(`[itinerary-agent] Error:`, err);
    const destinationMatch = text.match(/-\s*Destination:\s*(.+)/);
    const destination = destinationMatch?.[1]?.trim() || "the destination";
    const dayCountMatch = text.match(/-\s*Duration:\s*(\d+)\s+days/);
    const dayCount = Number(dayCountMatch?.[1]) || 7;
    const fallback = {
      title: `Trip to ${destination}`,
      overview: "The AI synthesis service is temporarily unavailable, so this is a basic fallback itinerary.",
      accommodation: {
        name: "A centrally located hotel or guesthouse",
        pricePerNight: "$100",
        notes: "Choose a well-reviewed property near public transportation.",
      },
      days: Array.from({ length: dayCount }, (_, index) => ({
        day: index + 1,
        title: `Explore ${destination}`,
        morning: { activity: "Visit a well-known local landmark", location: "Central district", cost: "$20" },
        afternoon: { activity: "Explore local neighborhoods and museums", location: "City center", cost: "$25" },
        evening: { activity: "Enjoy a local dinner", location: "Nearby dining area", cost: "$30" },
      })),
      budget: {
        accommodation: 0,
        food: 0,
        transport: 0,
        activities: 0,
        misc: 0,
        total: 0,
        perPerson: 0,
        verdict: "Estimate unavailable - verify live prices",
      },
      transportTips: ["Use public transportation.", "Confirm routes in advance.", "Allow extra travel time."],
      diningTips: ["Try popular local restaurants.", "Check opening hours.", "Compare menu prices."],
      travelTips: ["Verify live prices.", "Keep a backup booking.", "Check local conditions."],
    };

    res.json({
      jsonrpc: "2.0",
      result: {
        id: taskId,
        status: { state: "completed" },
        artifacts: [
          {
            name: "result",
            parts: [{ type: "text", text: JSON.stringify(fallback) }],
          },
        ],
      },
      id,
    });
  }
});

app.listen(PORT, () => console.log(`[itinerary-agent] Listening on port ${PORT}`));
