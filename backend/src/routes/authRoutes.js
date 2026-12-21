const express = require("express");
const bcrypt = require("bcryptjs"); // 1. Fixed: bcryptjs
const prisma = require("../config/db");
const jwt = require("jsonwebtoken");
const router = express.Router();
require("dotenv").config();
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
        name:name,
        email: email.toLowerCase(),
        password: hashedPassword,
        phone:phone,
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
router.post("/login",async(req,res)=>{
try{
  const{email,password}=req.body;
  if(!email || !password){
    return res.status(400).json({error:"Email and password are required"});
  }
  const user=await prisma.user.findUnique({
    where:{email:email.toLowerCase()},
    include:{playerProfile:true},
  });
  if(!user){
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const isPasswordValid=await bcrypt.compare(password,user.password);
  if(!isPasswordValid){
    return res.status(401).json({error:"Invalid email or password"});
  }

  const token=jwt.sign(
   {userId:user.id,role:user.role},
   process.env.JWT_SECRET,
   {expiresIn: "2d"}
  );
  return res.status(200).json({
    message:"Login successful",
    token,
    user:{
      id:user.id,
      email:user.email,
      phone:user.phone,
      role:user.role,
      name:user.name,
      playerProfile:user.playerProfile,
    }
  })
} catch (error) {
  console.error("Login Error:", error);
  return res.status(500).json({ error: "Internal server error" });
}
})
module.exports = router;