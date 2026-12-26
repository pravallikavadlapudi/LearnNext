import mongoose from "mongoose";

const attemptSchema = new mongoose.Schema(
    {
        assessment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Assessment",
            required: true
        },
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        answers: [
            {
                questionId: {
                    type: mongoose.Schema.Types.ObjectId,
                    required: true
                },
                selectedAnswer: {
                    type: String,
                    default: ""
                }
            }
        ],
        score: {
            type: Number,
            default: 0
        },
        totalMarks: {
            type: Number,
            required: true
        },
        startedAt: {
            type: Date,
            default: Date.now
        },
        expiresAt: {
            type: Date,
            required: true
        },
        submittedAt: {
            type: Date,
            default: null
        },
        isSubmitted: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

attemptSchema.index(
    { assessment: 1, student: 1 },
    { unique: true }
);

const Attempt = mongoose.model("Attempt", attemptSchema);

export default Attempt;