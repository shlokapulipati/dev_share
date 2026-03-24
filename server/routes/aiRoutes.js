const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
require('dotenv').config();

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

router.post('/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 1024,
      system: `You are an expert code assistant built into DevShare, a developer snippet manager. 
      Help developers understand, debug, optimize, and convert code. 
      Be concise, practical and use code examples when helpful.
      Format code blocks with language labels.`,
      messages: messages
    });
    res.json({ reply: response.content[0].text });
  } catch (err) {
    console.error('AI chat error:', err.message);
    res.status(500).json({ message: err.message });
  }
});


router.post('/explain', async (req, res) => {
  try {
    const { code } = req.body;
    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: `Explain this code clearly:\n\n${code}` }]
    });
    res.json({ explanation: response.content[0].text });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;