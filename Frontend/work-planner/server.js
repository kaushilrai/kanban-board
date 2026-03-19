import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

/* =========================
   OPENAI CLIENT
   ========================= */
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/* =========================
   PROJECT INSIGHTS API
   ========================= */
app.post("/ai/insights/project", async (req, res) => {
  try {
    const data = req.body;

    const prompt = `
You are a project management assistant.
Analyze the following task data and provide:
- Key performance insights
- Delivery risks
- Actionable recommendations

Return response as bullet points.

Data:
${JSON.stringify(data, null, 2)}
`;

    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: prompt
    });

    const output = response.output_text
      .split("\n")
      .filter(Boolean);

    res.json(output);
  } catch (err) {
    console.error(err);
    res.status(500).json(["AI insight generation failed"]);
  }
});

/* =========================
   EMPLOYEE INSIGHTS API
   ========================= */
app.post("/ai/insights/employee", async (req, res) => {
  try {
    const data = req.body;

    const prompt = `
You are an HR performance assistant.
Analyze the following employee task data and provide:
- Workload analysis
- Performance risks
- Manager recommendations

Return response as bullet points.

Data:
${JSON.stringify(data, null, 2)}
`;

    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: prompt
    });

    const output = response.output_text
      .split("\n")
      .filter(Boolean);

    res.json(output);
  } catch (err) {
    console.error(err);
    res.status(500).json(["AI employee insight failed"]);
  }
});

/* =========================
   SERVER
   ========================= */
app.listen(5001, () => {
  console.log("AI Insights Service running on port 5001");
});
