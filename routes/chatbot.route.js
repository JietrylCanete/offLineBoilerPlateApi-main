const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// in-memory conversations (can move to DB later)
const conversations = {};

router.post('/', async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!conversations[sessionId]) {
      conversations[sessionId] = [
        {
          role: 'system',
          content: 'You are a helpful assistant for this web application.'
        }
      ];
    }

    conversations[sessionId].push({
      role: 'user',
      content: message
    });

    const response = await client.responses.create({
      model: 'gpt-4.1-mini',
      input: conversations[sessionId]
    });

    const reply = response.output_text;

    conversations[sessionId].push({
      role: 'assistant',
      content: reply
    });

    res.json({ reply });

  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: 'AI error' });
  }
});

module.exports = router;
