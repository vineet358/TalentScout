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
  limits: { fileSize: 150 * 1024 * 1024 },
});

const AI_SERVICE_URL =
  process.env.AI_SERVICE_URL || "http://127.0.0.1:8000/analyze-video";

const DRILL_CONFIG = {
  sprint: {
    key: "sprint",
    name: "Sprint Mechanics Assessment",
    aliases: ["sprint", "30m_sprint", "30m Sprint Assessment", "Sprint Mechanics Assessment"],
    maxAttemptsPerWeek: 3,
    cooldownMinutes: 15,
    scoutReadyCutoff: 60,
  },
  agility_t_test: {
    key: "agility_t_test",
    name: "Agility T-Test",
    aliases: ["agility_t_test", "agility-t-test", "basic-agility-t-test", "Agility T-Test"],
    maxAttemptsPerWeek: 3,
    cooldownMinutes: 15,
    scoutReadyCutoff: 60,
  },
};

function getDrillConfig(input = "") {
  const d = String(input).toLowerCase();
  if (d.includes("agility") || d.includes("t-test") || d.includes("t_test")) {
    return DRILL_CONFIG.agility_t_test;
  }
  return DRILL_CONFIG.sprint;
}

// POST /api/assessments/upload
// Body (multipart/form-data): file (video), drill ("sprint" | "agility_t_test"), userId
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please upload a video file." });
    }

    const userId = req.user?.id || req.body.userId;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required." });
    }

    const config = getDrillConfig(req.body.drill || "sprint");

    // 1. Check valid attempts in the last 7 days
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentValidAttempts = await prisma.assessment.findMany({
      where: {
        userId,
        drill: { in: config.aliases },
        createdAt: { gte: oneWeekAgo },
      },
      orderBy: { createdAt: "desc" },
    });

    if (recentValidAttempts.length >= config.maxAttemptsPerWeek) {
      return res.status(429).json({
        error: `Max limit reached: You can submit ${config.maxAttemptsPerWeek} valid ${config.name} attempts per week.`,
      });
    }

    // 2. Cooldown check (15 mins between valid attempts)
    if (recentValidAttempts.length > 0) {
      const lastAttemptTime = new Date(recentValidAttempts[0].createdAt).getTime();
      const minsSinceLast = (Date.now() - lastAttemptTime) / (1000 * 60);
      if (minsSinceLast < config.cooldownMinutes) {
        const waitMins = Math.ceil(config.cooldownMinutes - minsSinceLast);
        return res.status(429).json({
          error: `Please wait ${waitMins} more minute(s) before your next ${config.name} attempt.`,
        });
      }
    }

    // 3. Forward video to Python FastAPI AI microservice (v6)
    const formData = new FormData();
    formData.append("file", req.file.buffer, {
      filename: req.file.originalname || `${config.key}.mp4`,
      contentType: req.file.mimetype || "video/mp4",
    });
    formData.append("drill", config.key);

    const aiResponse = await axios.post(AI_SERVICE_URL, formData, {
      headers: { ...formData.getHeaders() },
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
      timeout: 120000, // 2 minutes timeout for video processing
    });

    const result = aiResponse.data;

    // 4. Handle validation errors from Python (rejected video does NOT count as an attempt)
    if (result.error) {
      return res.status(422).json({
        error: result.error,
        countsAsAttempt: false,
      });
    }

    // 5. Save valid assessment result in PostgreSQL (Neon)
    const savedAssessment = await prisma.assessment.create({
      data: {
        userId,
        drill: result.drill || config.name,
        overallScore: result.overallScore,
        metrics: result.metrics,
        rawStats: {
          ...result.rawStats,
          status: result.status || "valid",
          scoutReady:
            result.scoutReady ??
            result.overallScore >= config.scoutReadyCutoff,
        },
        feedback: result.feedback,
      },
    });

    // 6. Compute player's best valid score across all attempts for this drill
    const bestAttempt = await prisma.assessment.findFirst({
      where: {
        userId,
        drill: { in: config.aliases },
      },
      orderBy: { overallScore: "desc" },
    });

    const bestScore = bestAttempt
      ? bestAttempt.overallScore
      : result.overallScore;

    // Update PlayerProfile with the best score (instead of overwriting with a lower one)
    await prisma.playerProfile.updateMany({
      where: { userId },
      data: { overallScore: bestScore },
    });

    const attemptsUsedThisWeek = recentValidAttempts.length + 1;

    return res.status(200).json({
      success: true,
      data: savedAssessment,
      meta: {
        drillKey: config.key,
        drillName: config.name,
        attemptsUsedThisWeek,
        maxAttemptsPerWeek: config.maxAttemptsPerWeek,
        remainingAttempts: Math.max(
          0,
          config.maxAttemptsPerWeek - attemptsUsedThisWeek
        ),
        bestScore,
        scoutReady:
          result.scoutReady ?? result.overallScore >= config.scoutReadyCutoff,
      },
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