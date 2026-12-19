require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET || "placetrack_dev_secret_2026";

// --- Connect MongoDB ---
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// --- Models ---
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);
const User = mongoose.models.User || mongoose.model("User", userSchema);

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  category: {
    type: String,
    enum: ["DSA", "System Design", "HR", "Core CS", "Other"],
    default: "DSA",
  },
  aiAnswer: { type: String, default: "" },
  myAnswer: { type: String, default: "" },
});

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    ctc: { type: String, default: "" },
    location: { type: String, default: "" },
    jobLink: { type: String, default: "" },
    appliedDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["Applied", "OA Passed", "Interview", "Offer", "Rejected"],
      default: "Applied",
    },
    whatWentWrong: { type: String, default: "" },
    whatToImprove: { type: String, default: "" },
    generalFeedback: { type: String, default: "" },
    questionsAsked: [questionSchema],
  },
  { timestamps: true }
);
const Application =
  mongoose.models.Application || mongoose.model("Application", applicationSchema);

// --- Auth Middleware ---
const protect = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized. Please log in." });
  }
  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token." });
  }
};

// --- Auth Routes ---
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: "Email already registered." });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Application Routes (Protected) ---
app.get("/api/applications", protect, async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = { user: req.userId };
    if (status && status !== "All") filter.status = status;
    if (search && search.trim()) {
      filter.$or = [
        { company: { $regex: search.trim(), $options: "i" } },
        { role: { $regex: search.trim(), $options: "i" } },
      ];
    }
    const apps = await Application.find(filter).sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/applications", protect, async (req, res) => {
  try {
    const appDoc = await Application.create({ ...req.body, user: req.userId });
    res.status(201).json(appDoc);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.put("/api/applications/:id", protect, async (req, res) => {
  try {
    const updated = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Application not found." });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete("/api/applications/:id", protect, async (req, res) => {
  try {
    const deleted = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });
    if (!deleted) return res.status(404).json({ message: "Application not found." });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- AI Answer Route (Protected, works with or without API key) ---
app.post("/api/ai/answer", protect, async (req, res) => {
  try {
    const { question, category = "DSA", company = "Company", role = "Developer" } = req.body;
    if (!question) return res.status(400).json({ message: "Question is required." });

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Give a clear, concise, interview-ready answer for this ${category} question asked for a ${role} role at ${company}:\n\n"${question}"\n\nInclude key points, approach/complexity if applicable, and a short example.`,
                  },
                ],
              },
            ],
          }),
        }
      );
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return res.json({ answer: text });
    }

    // Fallback structured guide when no API key is configured
    const fallback = `Interview Answer Guide (${category} — ${company} ${role}):\n\nQuestion: "${question}"\n\n1. Clarify & Understand:\n   Restate the question briefly and mention edge cases or constraints.\n\n2. Core Approach:\n   - Break the problem into smaller logical steps.\n   - For DSA: state brute-force first, then optimize (time/space complexity).\n   - For System Design: cover requirements, API, DB schema, scaling.\n   - For HR: use the STAR method (Situation, Task, Action, Result).\n\n3. Tip: Add GEMINI_API_KEY to backend/.env for live AI-generated answers.`;
    res.json({ answer: fallback });
  } catch (err) {
    res.status(500).json({ message: "AI error: " + err.message });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));