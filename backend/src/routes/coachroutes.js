const express = require("express");
const prisma = require("../config/db");
const verifyToken = require("../middleware/authMiddleware.js");

const router = express.Router();

// Middleware: Sirf COACH role allow karo
const requireCoach = (req, res, next) => {
  if (req.user?.role !== "COACH") {
    return res.status(403).json({ error: "Access denied. Coaches only." });
  }
  next();
};

const calculateAgeGroup = (dob) => {
  if (!dob) return "Open";
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  if (age <= 14) return "U14";
  if (age <= 16) return "U16";
  if (age <= 18) return "U18";
  return "Senior";
};

// 1. GET /api/coach/stats (Overview KPI Cards)
router.get("/stats", verifyToken, requireCoach, async (req, res) => {
  try {
    const coachId = req.user.id || req.user.userId;

    const [totalPlayers, shortlistedCount, pendingInvites, acceptedTrials] =
      await Promise.all([
        prisma.user.count({ where: { role: "PLAYER" } }),
        prisma.shortlist.count({ where: { coachId } }),
        prisma.trialInvite.count({ where: { coachId, status: "PENDING" } }),
        prisma.trialInvite.count({ where: { coachId, status: "ACCEPTED" } }),
      ]);

    return res.status(200).json({
      totalPlayers,
      shortlistedCount,
      pendingInvites,
      acceptedTrials,
    });
  } catch (error) {
    console.error("Coach Stats Error:", error);
    return res.status(500).json({ error: "Failed to load stats" });
  }
});

// 2. GET /api/coach/players (Discover Players with Filters)
router.get("/players", verifyToken, requireCoach, async (req, res) => {
  try {
    const coachId = req.user.id || req.user.userId;
    const { sport, role, state, district, minScore, search } = req.query;

    const players = await prisma.user.findMany({
      where: {
        role: "PLAYER",
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
        playerProfile: {
          is: {
            ...(sport ? { sport } : {}),
            ...(role ? { playingRole: role } : {}),
            ...(state ? { state } : {}),
            ...(district ? { district } : {}),
            ...(minScore ? { overallScore: { gte: Number(minScore) } } : {}),
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        playerProfile: true,
        shortlistedBy: {
          where: { coachId },
          select: { id: true, note: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = players.map((p) => ({
      id: p.id,
      name: p.name,
      email: p.email,
      phone: p.phone,
      sport: p.playerProfile?.sport || "Not set",
      playingRole: p.playerProfile?.playingRole || "Not set",
      ageGroup: calculateAgeGroup(p.playerProfile?.dob),
      gender: p.playerProfile?.gender || "-",
      state: p.playerProfile?.state || "-",
      district: p.playerProfile?.district || "-",
      heightCm: p.playerProfile?.heightCm || "-",
      weightKg: p.playerProfile?.weightKg || "-",
      dominantSide: p.playerProfile?.dominantSide || "-",
      overallScore: p.playerProfile?.overallScore || 0,
      isShortlisted: p.shortlistedBy.length > 0,
      note: p.shortlistedBy[0]?.note || "",
    }));

    return res.status(200).json({ players: formatted });
  } catch (error) {
    console.error("Discover Players Error:", error);
    return res.status(500).json({ error: "Failed to fetch players" });
  }
});

// 3. POST /api/coach/shortlist/:playerId (Toggle Shortlist + Save Note)
router.post("/shortlist/:playerId", verifyToken, requireCoach, async (req, res) => {
  try {
    const coachId = req.user.id || req.user.userId;
    const { playerId } = req.params;
    const { note } = req.body;

    const existing = await prisma.shortlist.findUnique({
      where: { coachId_playerId: { coachId, playerId } },
    });

    if (existing && note === undefined) {
      await prisma.shortlist.delete({ where: { id: existing.id } });
      return res.status(200).json({ message: "Removed from shortlist", shortlisted: false });
    }

    const record = await prisma.shortlist.upsert({
      where: { coachId_playerId: { coachId, playerId } },
      update: { note: note ?? existing?.note ?? null },
      create: { coachId, playerId, note: note || null },
    });

    return res.status(200).json({
      message: "Shortlist updated",
      shortlisted: true,
      record,
    });
  } catch (error) {
    console.error("Shortlist Error:", error);
    return res.status(500).json({ error: "Failed to update shortlist" });
  }
});

// 4. GET /api/coach/shortlist
router.get("/shortlist", verifyToken, requireCoach, async (req, res) => {
  try {
    const coachId = req.user.id || req.user.userId;
    const items = await prisma.shortlist.findMany({
      where: { coachId },
      include: {
        player: {
          select: {
            id: true,
            name: true,
            email: true,
            playerProfile: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = items.map((item) => ({
      shortlistId: item.id,
      playerId: item.player.id,
      name: item.player.name,
      email: item.player.email,
      note: item.note || "",
      sport: item.player.playerProfile?.sport || "Not set",
      playingRole: item.player.playerProfile?.playingRole || "Not set",
      ageGroup: calculateAgeGroup(item.player.playerProfile?.dob),
      district: item.player.playerProfile?.district || "-",
      state: item.player.playerProfile?.state || "-",
      overallScore: item.player.playerProfile?.overallScore || 0,
    }));

    return res.status(200).json({ shortlist: formatted });
  } catch (error) {
    console.error("Get Shortlist Error:", error);
    return res.status(500).json({ error: "Failed to fetch shortlist" });
  }
});

// 5. POST /api/coach/invites (Send Trial Invite)
router.post("/invites", verifyToken, requireCoach, async (req, res) => {
  try {
    const coachId = req.user.id || req.user.userId;
    const { playerId, trialDate, venue, message } = req.body;

    if (!playerId || !trialDate || !venue) {
      return res.status(400).json({ error: "Player, date, and venue are required" });
    }

    const invite = await prisma.trialInvite.create({
      data: {
        coachId,
        playerId,
        trialDate: new Date(trialDate),
        venue,
        message: message || null,
      },
    });

    return res.status(201).json({ message: "Trial invite sent!", invite });
  } catch (error) {
    console.error("Send Invite Error:", error);
    return res.status(500).json({ error: "Failed to send trial invite" });
  }
});

// 6. GET /api/coach/invites
router.get("/invites", verifyToken, requireCoach, async (req, res) => {
  try {
    const coachId = req.user.id || req.user.userId;
    const invites = await prisma.trialInvite.findMany({
      where: { coachId },
      include: {
        player: {
          select: {
            id: true,
            name: true,
            playerProfile: { select: { sport: true, playingRole: true, district: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ invites });
  } catch (error) {
    console.error("Get Invites Error:", error);
    return res.status(500).json({ error: "Failed to fetch invites" });
  }
});

// 7. GET /api/coach/profile
router.get("/profile", verifyToken, requireCoach, async (req, res) => {
  try {
    const coachId = req.user.id || req.user.userId;
    const coach = await prisma.user.findUnique({
      where: { id: coachId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        academyName: true,
        documentPath: true,
        verificationStatus: true,
        createdAt: true,
      },
    });
    return res.status(200).json({ coach });
  } catch (error) {
    console.error("Coach Profile Error:", error);
    return res.status(500).json({ error: "Failed to fetch coach profile" });
  }
});

module.exports = router;