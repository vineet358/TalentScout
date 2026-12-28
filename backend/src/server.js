require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const authRoutes = require("./routes/authRoutes");
const playerRoutes = require("./routes/playerRoutes");
const assessmentRoutes = require("./routes/assessmentRoutes");
const coachRoutes = require("./routes/coachRoutes");

const app = express();
app.use(cors());
app.use(express.json());

// Serve uploaded coach documents
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/player", playerRoutes);
app.use("/api/assessments", assessmentRoutes);
app.use("/api/coach", coachRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "TalentScout Backend is running",
  });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});