const express = require("express");
const prisma = require("../config/db");
const verifyToken = require("../middleware/authMiddleware.js");
const router = express.Router();

const calculateAgeGroup = (dob) => {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  if (age <= 14) return "U14";
  if (age <= 16) return "U16";
  if (age <= 18) return "U18";
  return "Senior";
};

// NEW: Fetch logged-in player's real profile from DB
router.get("/profile", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: userId missing" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        playerProfile: true,
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const profile = user.playerProfile
      ? {
          ...user.playerProfile,
          ageGroup: user.playerProfile.dob
            ? calculateAgeGroup(user.playerProfile.dob)
            : "U18",
        }
      : null;

    return res.status(200).json({
      success: true,
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
      profile,
    });
  } catch (error) {
    console.error("Get Profile Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// EXISTING: Save/Update onboarding & profile details
router.put("/onboarding", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: userId missing" });
    }

    const {
      primarySport,
      playingRole,
      dominantSide,
      dob,
      gender,
      heightCm,
      weightkg,
      state,
      district,
      cityOrVillage,
      preferredLanguage,
    } = req.body;

    if (
      !primarySport ||
      !playingRole ||
      !dominantSide ||
      !dob ||
      !gender ||
      !heightCm ||
      !weightkg ||
      !state ||
      !district ||
      !cityOrVillage ||
      !preferredLanguage
    ) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    const profileData = {
      sport: primarySport,
      playingRole,
      dominantSide,
      dob: new Date(dob),
      gender,
      heightCm: Number(heightCm),
      weightKg: Number(weightkg),
      state,
      district,
      village: cityOrVillage || null,
      language: preferredLanguage || "English",
    };

    const profile = await prisma.playerProfile.upsert({
      where: { userId },
      update: profileData,
      create: {
        userId,
        ...profileData,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Onboarding completed successfully",
      profile: {
        ...profile,
        ageGroup: calculateAgeGroup(profile.dob),
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
});

module.exports = router;