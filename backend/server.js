
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import materialRoutes from "./routes/materialRoutes.js";
import assessmentRoutes from "./routes/assessmentRoutes.js";
import attemptRoutes from "./routes/attemptRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import instructorAnalyticsRoutes from "./routes/instructorAnalyticsRoutes.js";
import aiChatRoutes from "./routes/aiChatRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use("/api/ai", aiChatRoutes);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/assessments", assessmentRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/instructor/analytics", instructorAnalyticsRoutes);

app.get("/", (req, res) => {
    res.send("LearnNext Backend is Running!");
});

app.get("/api/test", (req, res) => {
    res.json({
        message: "LearnNext API is working successfully!"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`LearnNext server running on port ${PORT}`);
    });
};

startServer();
