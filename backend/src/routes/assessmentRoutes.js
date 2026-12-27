const express = require("express");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

const router = express.Router();

// Store uploaded video temporarily in memory (max 50MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

const AI_SERVICE_URL =
  process.env.AI_SERVICE_URL || "http://127.0.0.1:8000/analyze-video";

// POST /api/assessments/upload
// Body (multipart/form-data): file (video), drill ("30m_sprint"), userId
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please upload a video file." });
    }

    // Use req.user.id if auth middleware is attached, otherwise fallback to req.body.userId
    const userId = req.user?.id || req.body.userId;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required." });
    }

    const drill = req.body.drill || "30m_sprint";

    // Forward video to Python FastAPI AI microservice
    const formData = new FormData();
    formData.append("file", req.file.buffer, {
      filename: req.file.originalname || "sprint.mp4",
      contentType: req.file.mimetype || "video/mp4",
    });
    formData.append("drill", drill);

    const aiResponse = await axios.post(AI_SERVICE_URL, formData, {
      headers: { ...formData.getHeaders() },
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
      timeout: 120000, // 2 minutes timeout for video processing
    });

    const result = aiResponse.data;

    // Handle validation errors from Python (2-15s limit, >1s pause, athlete not visible)
    if (result.error) {
      return res.status(422).json({ error: result.error });
    }

    // Save assessment result in PostgreSQL (Neon)
    const savedAssessment = await prisma.assessment.create({
      data: {
        userId,
        drill: result.drill || drill,
        overallScore: result.overallScore,
        metrics: result.metrics,
        rawStats: result.rawStats,
        feedback: result.feedback,
      },
    });

    // Update player's latest overallScore in PlayerProfile
    await prisma.playerProfile.updateMany({
      where: { userId },
      data: { overallScore: result.overallScore },
    });

    return res.status(200).json({
      success: true,
      data: savedAssessment,
    });
  } catch (err) {
    console.error("Assessment Upload Error:", err.response?.data || err.message);

    if (err.code === "ECONNREFUSED") {
      return res.status(503).json({
        error: "AI analysis service is currently offline. Please try again.",
      });
    }

    return res.status(500).json({
      error: "Failed to analyze video. Please try again.",
    });
  }
});

// GET /api/assessments/:userId — Fetch player's assessment history for Dashboard
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const assessments = await prisma.assessment.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      data: assessments,
    });
  } catch (err) {
    console.error("Fetch Assessments Error:", err.message);
    return res.status(500).json({ error: "Failed to fetch assessments." });
  }
});

module.exports = router;