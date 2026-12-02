// Vercel serverless function: keeps the OpenAI key on the server.
// Set OPENAI_KEY (no REACT_APP_ prefix) in Vercel → Settings → Environment Variables.
import OpenAI from "openai";

const MAX_QUERY_LENGTH = 200;
// gpt-3.5-turbo is deprecated; override with OPENAI_MODEL if needed.
const DEFAULT_MODEL = "gpt-4.1-mini";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.OPENAI_KEY) {
    return res.status(500).json({ error: "Server is missing OPENAI_KEY" });
  }

  const query = String(req.body?.query ?? "")
    .trim()
    .slice(0, MAX_QUERY_LENGTH);
  if (!query) return res.status(400).json({ error: "Empty query" });

  const gptQuery =
    "Act as a Movie Recommendation System and suggest some movies for the query :" +
    query +
    ". And only give me names of 5 movies, in a comma seperated way like the example result given ahead. Example Result : Shankar Dada MBBS, King, Sholay, Gadar, Khaleja. ";

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_KEY });
    const result = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
      messages: [{ role: "user", content: gptQuery }],
    });
    return res
      .status(200)
      .json({ content: result.choices[0]?.message?.content ?? "" });
  } catch (error) {
    console.error(error);
    return res.status(502).json({ error: "OpenAI request failed" });
  }
}
