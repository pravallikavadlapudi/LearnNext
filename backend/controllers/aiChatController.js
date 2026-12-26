
import { streamChatWithLearnNext } from "../services/aiService.js";

export const chatWithAI = async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                message: "Please enter a message."
            });
        }

        if (message.length > 4000) {
            return res.status(400).json({
                message: "Message cannot exceed 4000 characters."
            });
        }

        if (!Array.isArray(history)) {
            return res.status(400).json({
                message: "Invalid conversation history."
            });
        }

        const validHistory = history
            .filter(item =>
                item &&
                ["user", "model"].includes(item.role) &&
                typeof item.text === "string"
            )
            .slice(-6);

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");

        res.flushHeaders();

        const stream = streamChatWithLearnNext({
            message: message.trim(),
            role: req.user.role,
            fullName: req.user.fullName,
            history: validHistory
        });

        for await (const chunk of stream) {
            if (res.destroyed) return;

            res.write(`data: ${JSON.stringify({
                text: chunk
            })}\n\n`);
        }

        if (!res.destroyed) {
            res.write("data: [DONE]\n\n");
            res.end();
        }

    } catch (error) {
        console.error("LearnNext AI Error:", error.message);

        if (!res.headersSent) {
            return res.status(500).json({
                message: "LearnNext AI could not respond. Please try again."
            });
        }

        if (!res.destroyed) {
            res.write(`data: ${JSON.stringify({
                error: "LearnNext AI could not complete the response."
            })}\n\n`);

            res.end();
        }
    }
};
