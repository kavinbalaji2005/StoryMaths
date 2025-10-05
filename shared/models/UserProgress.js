import mongoose from "mongoose";

/**
 * UserProgress Schema
 * Tracks which problems users have solved and their progress
 */
const userProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Problem",
    required: true,
    index: true,
  },
  // Track if problem is solved (first correct submission)
  isSolved: {
    type: Boolean,
    default: false,
    index: true,
  },
  // When the problem was first solved
  solvedAt: {
    type: Date,
    default: null,
  },
  // Number of attempts before solving
  attemptsBeforeSolving: {
    type: Number,
    default: 0,
  },
  // Total number of attempts (including after solving)
  totalAttempts: {
    type: Number,
    default: 0,
  },
  // Best score achieved (0-1)
  bestScore: {
    type: Number,
    min: 0,
    max: 1,
    default: 0,
  },
  // First attempt timestamp
  firstAttemptAt: {
    type: Date,
    default: Date.now,
  },
  // Last attempt timestamp
  lastAttemptAt: {
    type: Date,
    default: Date.now,
  },
  // Time spent solving (in seconds)
  timeSpentSolving: {
    type: Number,
    default: 0,
  },
  // Track if user starred/bookmarked this problem
  isStarred: {
    type: Boolean,
    default: false,
  },
  // User's notes on this problem
  notes: {
    type: String,
    default: "",
  },
});

// Compound index for user+problem (unique combination)
userProgressSchema.index({ userId: 1, problemId: 1 }, { unique: true });

// Index for querying solved problems
userProgressSchema.index({ userId: 1, isSolved: 1 });

// Virtual to check if problem is completed recently (within 24 hours)
userProgressSchema.virtual("isRecentlySolved").get(function () {
  if (!this.solvedAt) return false;
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return this.solvedAt > dayAgo;
});

// Method to mark problem as solved
userProgressSchema.methods.markAsSolved = function () {
  if (!this.isSolved) {
    this.isSolved = true;
    this.solvedAt = new Date();
    this.attemptsBeforeSolving = this.totalAttempts;
  }
};

// Method to record an attempt
userProgressSchema.methods.recordAttempt = function (isCorrect, score = 0) {
  this.totalAttempts += 1;
  this.lastAttemptAt = new Date();

  // Update best score if this is better
  if (score > this.bestScore) {
    this.bestScore = score;
  }

  // Mark as solved if correct and not already solved
  if (isCorrect && !this.isSolved) {
    this.markAsSolved();
  }
};

// Static method to get user's progress summary
userProgressSchema.statics.getUserSummary = async function (userId) {
  const summary = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalProblems: { $sum: 1 },
        solvedProblems: {
          $sum: { $cond: ["$isSolved", 1, 0] },
        },
        averageScore: { $avg: "$bestScore" },
        totalAttempts: { $sum: "$totalAttempts" },
        totalTimeSpent: { $sum: "$timeSpentSolving" },
        starredCount: {
          $sum: { $cond: ["$isStarred", 1, 0] },
        },
      },
    },
  ]);

  if (summary.length === 0) {
    return {
      totalProblems: 0,
      solvedProblems: 0,
      averageScore: 0,
      totalAttempts: 0,
      totalTimeSpent: 0,
      starredCount: 0,
      completionRate: 0,
    };
  }

  const result = summary[0];
  return {
    totalProblems: result.totalProblems,
    solvedProblems: result.solvedProblems,
    averageScore: result.averageScore,
    totalAttempts: result.totalAttempts,
    totalTimeSpent: result.totalTimeSpent,
    starredCount: result.starredCount,
    completionRate:
      result.totalProblems > 0
        ? (result.solvedProblems / result.totalProblems) * 100
        : 0,
  };
};

// Static method to get progress by difficulty
userProgressSchema.statics.getProgressByDifficulty = async function (userId) {
  const Problem = mongoose.model("Problem");

  // First, get all problems grouped by difficulty to get total counts
  const totalsByDifficulty = await Problem.aggregate([
    {
      $group: {
        _id: "$difficulty",
        total: { $sum: 1 },
      },
    },
  ]);

  // Then get user's progress by difficulty
  const userProgress = await this.aggregate([
    {
      $match: { userId: new mongoose.Types.ObjectId(userId) },
    },
    {
      $lookup: {
        from: "problems",
        localField: "problemId",
        foreignField: "_id",
        as: "problem",
      },
    },
    {
      $unwind: "$problem",
    },
    {
      $group: {
        _id: "$problem.difficulty",
        attempted: { $sum: 1 },
        solved: { $sum: { $cond: ["$isSolved", 1, 0] } },
        averageScore: { $avg: "$bestScore" },
      },
    },
  ]);

  // Create a map of user progress for quick lookup
  const progressMap = {};
  userProgress.forEach((p) => {
    progressMap[p._id] = p;
  });

  // Combine total counts with user progress
  return totalsByDifficulty.map((total) => {
    const userProg = progressMap[total._id] || {
      attempted: 0,
      solved: 0,
      averageScore: 0,
    };
    return {
      _id: total._id,
      total: total.total,
      attempted: userProg.attempted,
      solved: userProg.solved,
      averageScore: userProg.averageScore,
    };
  });
};

// Ensure virtuals are included in JSON output
userProgressSchema.set("toJSON", { virtuals: true });
userProgressSchema.set("toObject", { virtuals: true });

const UserProgress = mongoose.model("UserProgress", userProgressSchema);

export default UserProgress;
