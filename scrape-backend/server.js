import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import { load } from "cheerio"; // Cheerio v1.0+ uses named imports

const app = express();
app.use(cors());

app.get("/scrape-news", async (req, res) => {
  try {
    const response = await fetch("https://www.prothomalo.com/");
    const html = await response.text();
    const $ = load(html);

    const news = [];

    // Scrape first 10 headlines with short description
    $("div.story-card").slice(0, 10).each((i, el) => {
      const title = $(el).find("h2 a").text().trim();
      const description = $(el).find("p").text().trim() || "No description available";
      if (title) {
        news.push({ title, description });
      }
    });

    if(news.length === 0){
      return res.json([{ title: "No news found", description: "" }]);
    }

    res.json(news);

  } catch (err) {
    console.error("Scraping failed:", err);
    res.status(500).json({ error: "Failed to scrape news" });
  }
});

app.listen(3003, () => console.log("Scrape backend running on http://localhost:3003"));
