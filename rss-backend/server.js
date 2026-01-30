import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import { XMLParser } from "fast-xml-parser";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/rss", async (req, res) => {
  try {
    const rssUrl = "https://www.bbc.com/bengali/index.xml";
    const response = await fetch(rssUrl, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    const xmlText = await response.text();

    const parser = new XMLParser();
    const jsonObj = parser.parse(xmlText);

    const items = jsonObj.rss.channel.item || [];
    res.json(items);

  } catch (err) {
    console.error("RSS fetch error:", err);
    res.status(500).send("RSS fetch failed");
  }
});

app.listen(3001, () => console.log("RSS Backend running on http://localhost:3001"));
