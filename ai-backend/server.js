import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json());

const HF_API_KEY = process.env.HF_API_KEY;

if (!HF_API_KEY) {
  console.error("⚠️  HF_API_KEY missing in .env file!");
  process.exit(1);
}

app.post("/expand", async (req, res) => {
  const { title, summary } = req.body;
  if (!title || !summary) return res.status(400).send("Title or summary missing");

  try {
    const prompt = `
আপনি একজন সাংবাদিক। নিচের শিরোনাম এবং সংক্ষিপ্ত বর্ণনা ব্যবহার করে একটি পূর্ণাঙ্গ সংবাদ নিবন্ধ লিখুন বাংলা ভাষায়।
শিরোনাম: "${title}"
সংক্ষিপ্ত বর্ণনা: "${summary}"
শৈলী: সংবাদ
দৈর্ঘ্য: 400–600 শব্দ
`;

    const response = await fetch(
      "https://router.huggingface.co/api/v1/models/sagorbrur/banglagpt-3b",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: { max_new_tokens: 500 }
        })
      }
    );

    const data = await response.json();

    if (data.error) {
      console.error("Hugging Face API error:", data.error);
      return res.status(500).send("AI generation failed");
    }

    let fullArticle = "AI could not generate article";
    if (Array.isArray(data) && data[0]?.generated_text) fullArticle = data[0].generated_text;
    else if (data.generated_text) fullArticle = data.generated_text;

    res.json({ fullArticle });

  } catch (err) {
    console.error("AI generation error:", err);
    res.status(500).send("AI generation failed");
  }
});

app.listen(3002, () => console.log("AI Backend running on http://localhost:3002"));
