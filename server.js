require("dotenv").config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const upload = multer({ dest: "uploads/" });
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// ─── AI Module ───
const { generateQuiz, summarizeText, generateMockTest } = require('./ai');

// ─── Serve Frontend ───
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});
// ─── POST /upload-pdf ───
app.post("/upload-pdf", upload.single("file"), async (req, res) => {
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(dataBuffer);

    const text = pdfData.text;

    const { summary, keyPoints } = await summarizeText(text);

    res.json({ summary, keyPoints });

  } catch (err) {
    console.log(err);
    res.status(500).send("Error processing PDF");
  }
});
// ─── POST /generate-quiz ───
app.post('/generate-quiz', async (req, res) => {
  try {
    const { topic, difficulty = 'Medium', count = 5 } = req.body;

    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    console.log(`[Quiz] Generating ${count} ${difficulty} questions on: ${topic}`);
    const questions = await generateQuiz(topic, difficulty, count);

    res.json({
      success: true,
      topic,
      difficulty,
      questions,
      count: questions.length,
      generatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('[Quiz Error]', err.message);
    res.status(500).json({ error: 'Failed to generate quiz', details: err.message });
  }
});

// ─── POST /summarize ───
app.post('/summarize', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required for summarization' });
    }

    if (text.length > 10000) {
      return res.status(400).json({ error: 'Text too long. Maximum 10,000 characters.' });
    }

    console.log(`[Summarize] Processing ${text.length} characters...`);
    const { summary, keyPoints } = await summarizeText(text);

    res.json({
      success: true,
      summary,
      keyPoints,
      originalLength: text.length,
      summaryLength: summary.length,
      compressionRatio: ((1 - summary.length / text.length) * 100).toFixed(1) + '%'
    });
  } catch (err) {
    console.error('[Summarize Error]', err.message);
    res.status(500).json({ error: 'Summarization failed', details: err.message });
  }
});

// ─── POST /mock-test ───
app.post('/mock-test', async (req, res) => {
  try {
    const { category = 'Mixed Topics', count = 10, duration = 20 } = req.body;

    console.log(`[MockTest] Generating ${count} questions — Category: ${category}, Duration: ${duration}min`);
    const questions = await generateMockTest(category, count);

    res.json({
      success: true,
      category,
      duration,
      questions,
      totalQuestions: questions.length,
      instructions: [
        'Answer all questions within the time limit.',
        'Each question carries equal marks.',
        'There is no negative marking.',
        'Submit before the timer runs out.'
      ],
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('[MockTest Error]', err.message);
    res.status(500).json({ error: 'Failed to generate mock test', details: err.message });
  }
});

// ─── GET /progress ───
app.get('/progress', (req, res) => {
  res.json({
    message: 'Progress is stored client-side via localStorage.',
    endpoints: ['/generate-quiz', '/summarize', '/mock-test'],
    status: 'healthy'
  });
});

// ─── GET /health ───
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'StudyAI Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime().toFixed(2) + 's'
  });
});

// ─── 404 Handler ───
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found', path: req.path });
});

// ─── Error Handler ───
app.use((err, req, res, next) => {
  console.error('[Unhandled Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 📄 AI PDF SUMMARY

app.post("/api/summarize-pdf", async (req, res) => {
  try {
    const { file } = req.body;
    const buffer = Buffer.from(file, "base64");

    const data = await pdfParse(buffer);
    const text = data.text.slice(0, 2000);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Summarize in simple points." },
        { role: "user", content: text }
      ]
    });

    res.json({ summary: response.choices[0].message.content });

  } catch (err) {
    console.error(err); // 🔥 ADD THIS
    res.status(500).json({ error: "Summary failed" });
  }
});
// 🧠 AI QUIZ
app.post("/api/quiz-pdf", async (req, res) => {
  try {
    const { file } = req.body;
    const buffer = Buffer.from(file, "base64");

    const data = await pdfParse(buffer);
    const text = data.text.slice(0, 2000);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Generate 5 MCQs with options and correct answers." },
        { role: "user", content: text }
      ]
    });

    res.json({ quiz: response.choices[0].message.content });

  } catch (err) {
    console.error(err); // 🔥 ADD THIS
    res.status(500).json({ error: "Quiz failed" });
  }
});
// ─── Start Server ───
app.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════╗');
  console.log('  ║       🎓  StudyAI Server Running      ║');
  console.log('  ╠══════════════════════════════════════╣');
  console.log(`  ║  URL:    http://localhost:${PORT}        ║`);
  console.log('  ║  Health: http://localhost:5000/health ║');
  console.log('  ╚══════════════════════════════════════╝');
  console.log('');
  console.log('  📚 Available Endpoints:');
  console.log('     POST /generate-quiz  →  Generate MCQ quiz');
  console.log('     POST /summarize      →  Summarize notes');
  console.log('     POST /mock-test      →  Create mock test');
  console.log('     GET  /health         →  Server health check');
  console.log('');
});

module.exports = app;
