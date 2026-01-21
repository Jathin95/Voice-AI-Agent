const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

const GROQ_API_KEY = "YOUR_API_KEY_HERE";
 
app.post("/chat", async (req, res) => {
    const prompt = req.body.prompt;
    try {
        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${GROQ_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "llama-3.1-8b-instant",
                    messages: [{
                        role: "user",
                        content: prompt
                    }],
                    max_tokens: 150,
                    temperature: 0.7
                })
            }
        );
        const data = await response.json();
        console.log("AI Response:", JSON.stringify(data, null, 2));

        let reply = data.choices?.[0]?.message?.content ||
            "Sorry, I could not generate a response.";

        console.log("Extracted Reply:", reply);
        res.json({ reply });

    } catch (err) {
        console.error("Error:", err);
        res.json({ error: err.message });
    }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));