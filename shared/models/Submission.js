import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema({
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Problem",
    required: [true, "Problem ID is required"],
    index: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
    index: true,
  },
  submittedAnswer: {
    type: String,
    required: [true, "Submitted answer is required"],
    trim: true,
  },
  normalizedAnswer: {
    type: String,
    trim: true,
  },
  isCorrect: {
    type: Boolean,
    required: true,
    index: true,
  },
  score: {
    type: Number,
    min: 0,
    max: 1,
    default: 0,
  },
  feedback: {
    type: String,
    trim: true,
  },
  explanationSteps: {
    type: [String],
    default: [],
  },
  userSteps: {
    type: String,
    default: "",
  },
  attemptNumber: {
    type: Number,
    default: 1,
    min: 1,
  },
  timeSpent: {
    type: Number, // in seconds
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Compound index for user's submissions on a specific problem
submissionSchema.index({ userId: 1, problemId: 1, createdAt: -1 });

// Index for analytics queries
submissionSchema.index({ problemId: 1, isCorrect: 1 });

// Virtual to calculate percentage score
submissionSchema.virtual("percentageScore").get(function () {
  return Math.round(this.score * 100);
});

// Ensure virtuals are included in JSON output
submissionSchema.set("toJSON", { virtuals: true });
submissionSchema.set("toObject", { virtuals: true });

const Submission = mongoose.model("Submission", submissionSchema);

export default Submission;
