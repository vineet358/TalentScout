require("dotenv").config();
const express = require("express");
const bcrypt = require("bcryptjs");
const prisma = require("../config/db");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage config for coach verification documents
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: (req, file, cb) => {
    const allowed = /pdf|jpeg|jpg|png/;
    const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
    if (extOk) return cb(null, true);
    cb(new Error("Only PDF, JPG, JPEG, and PNG files are allowed"));
  },
});

// 1. PLAYER SIGNUP
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password || !phone) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (existingUser) {
      return res.status(409).json({ error: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        name: name,
        email: email.toLowerCase(),
        password: hashedPassword,
        phone: phone,
        role: "PLAYER",
        playerProfile: {
          create: {},
        },
      },
      include: {
        playerProfile: true,
      },
    });

    const token = jwt.sign(
      { userId: newUser.id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "2d" }
    );
    return res.status(201).json({
      message: "User created successfully",
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        playerProfile: newUser.playerProfile,
      },
    });
  } catch (error) {
    console.error("Signup Error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// 2. COACH SIGNUP (Compulsory document upload -> UNDER_REVIEW)
router.post("/coach/signup", upload.single("document"), async (req, res) => {
  try {
    const { name, email, password, phone, academyName } = req.body;
    if (!name || !email || !password || !phone || !academyName) {
      return res.status(400).json({ error: "All fields are required" });
    }
    if (!req.file) {
      return res.status(400).json({
        error: "ID card, license, or coaching certificate is required",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (existingUser) {
      return res.status(409).json({ error: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        phone,
        role: "COACH",
        verificationStatus: "UNDER_REVIEW",
        academyName,
        documentPath: `/uploads/${req.file.filename}`,
      },
    });

    return res.status(201).json({
      message: "Your account is under review. Once reviewed we'll let you know.",
      status: "UNDER_REVIEW",
    });
  } catch (error) {
    console.error("Coach Signup Error:", error);
    return res
      .status(500)
      .json({ error: error.message || "Internal server error" });
  }
});

// 3. LOGIN (Matches selected role + blocks UNDER_REVIEW / REJECTED coaches)
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { playerProfile: true },
    });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Role mismatch check: Player cannot login from Coach tab and vice-versa
    if (role && user.role !== role.toUpperCase()) {
      const registeredAs = user.role === "COACH" ? "Coach" : "Player";
      const triedAs = role.toUpperCase() === "COACH" ? "Coach" : "Player";
      return res.status(403).json({
        error: `This email is registered as a ${registeredAs}. Please switch to the ${registeredAs} tab to sign in (cannot log in as ${triedAs}).`,
      });
    }

    if (user.role === "COACH" && user.verificationStatus === "UNDER_REVIEW") {
      return res.status(403).json({
        error:
          "Your account is under review. You can log in once verified by our admin team.",
      });
    }
    if (user.role === "COACH" && user.verificationStatus === "REJECTED") {
      return res.status(403).json({
        error: "Your coach application was rejected by the admin.",
      });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "2d" }
    );
    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        name: user.name,
        academyName: user.academyName,
        verificationStatus: user.verificationStatus,
        playerProfile: user.playerProfile,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// 4. ADMIN: Get all coaches
router.get("/admin/coaches", async (req, res) => {
  try {
    const coaches = await prisma.user.findMany({
      where: { role: "COACH" },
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
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ coaches });
  } catch (error) {
    console.error("Fetch Coaches Error:", error);
    return res.status(500).json({ error: "Failed to fetch coaches" });
  }
});

// 5. ADMIN: Approve coach (without sending email)
router.patch("/admin/coaches/:id/approve", async (req, res) => {
  try {
    const coach = await prisma.user.update({
      where: { id: req.params.id },
      data: { verificationStatus: "APPROVED" },
    });

    return res.status(200).json({
      message: "Coach approved successfully",
      coach: {
        id: coach.id,
        verificationStatus: coach.verificationStatus,
      },
    });
  } catch (error) {
    console.error("Approve Coach Error:", error);
    return res.status(500).json({ error: "Failed to approve coach" });
  }
});

// 6. ADMIN: Reject coach
router.patch("/admin/coaches/:id/reject", async (req, res) => {
  try {
    const coach = await prisma.user.update({
      where: { id: req.params.id },
      data: { verificationStatus: "REJECTED" },
    });
    return res.status(200).json({
      message: "Coach rejected",
      coach: {
        id: coach.id,
        verificationStatus: coach.verificationStatus,
      },
    });
  } catch (error) {
    console.error("Reject Coach Error:", error);
    return res.status(500).json({ error: "Failed to reject coach" });
  }
});
router.post("/google", async (req, res) => {
  try {
    const { accessToken } = req.body;
    if (!accessToken) {
      return res.status(400).json({ error: "Missing Google access token" });
    }

    // 1. Google se verified user info lao
    const googleRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!googleRes.ok) {
      return res.status(401).json({ error: "Invalid Google token" });
    }

    const { email, name, sub: googleId } = await googleRes.json();

    // 2. DB mein check karo; naya user ho to create kar do
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: { email, name, googleId },
      });
    }

    // 3. Normal JWT token banakar return karo
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token, user });
  } catch (err) {
    console.error("Google auth error:", err);
    res.status(500).json({ error: "Google authentication failed" });
  }
});
module.exports = router;