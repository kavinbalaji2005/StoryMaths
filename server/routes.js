import { createServer } from "http";
import Problem from "../shared/models/Problem.js";
import Submission from "../shared/models/Submission.js";
import User from "../shared/models/User.js";
import UserProgress from "../shared/models/UserProgress.js";
import { verifyAnswer } from "./utils/answerVerification.js";
import {
  authenticateToken,
  optionalAuth,
  requireTeacher,
  requireAdmin,
  generateToken,
} from "./middleware/auth.js";

export async function registerRoutes(app) {
  // ============================================================
  // AUTHENTICATION ROUTES
  // ============================================================

  /**
   * POST /api/auth/register
   * Register a new user
   */
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, email, password, role = "student" } = req.body;

      // Validate input
      if (!username || !email || !password) {
        return res.status(400).json({
          message: "Username, email, and password are required",
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ username }, { email }],
      });

      if (existingUser) {
        return res.status(400).json({
          message: "Username or email already exists",
        });
      }

      // Create user
      const user = await User.create({
        username,
        email,
        password,
        role: ["student", "teacher", "admin"].includes(role) ? role : "student",
      });

      // Generate token
      const token = generateToken(user);

      res.status(201).json({
        message: "User registered successfully",
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({
        message: error.message || "Error registering user",
      });
    }
  });

  /**
   * POST /api/auth/login
   * Login user
   */
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({
          message: "Username and password are required",
        });
      }

      // Find user
      const user = await User.findOne({ username });

      if (!user) {
        return res.status(401).json({
          message: "Invalid credentials",
        });
      }

      // Verify password
      const isMatch = await user.comparePassword(password);

      if (!isMatch) {
        return res.status(401).json({
          message: "Invalid credentials",
        });
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      // Generate token
      const token = generateToken(user);

      res.json({
        message: "Login successful",
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        message: "Error logging in",
      });
    }
  });

  /**
   * GET /api/auth/me
   * Get current user
   */
  app.get("/api/auth/me", authenticateToken, async (req, res) => {
    res.json({
      user: req.user,
    });
  });

  // ============================================================
  // PROBLEM ROUTES
  // ============================================================

  /**
   * GET /api/problems
   * List problems with pagination and filters
   */
  app.get("/api/problems", optionalAuth, async (req, res) => {
    try {
      const {
        page = 1,
        limit = 10,
        difficulty,
        tag,
        q: searchQuery,
      } = req.query;

      // Build filter
      const filter = {};

      if (difficulty && ["easy", "medium", "hard"].includes(difficulty)) {
        filter.difficulty = difficulty;
      }

      if (tag) {
        filter.tags = tag;
      }

      if (searchQuery) {
        filter.$text = { $search: searchQuery };
      }

      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      const limitNum = parseInt(limit);

      // Query problems
      const [problems, total] = await Promise.all([
        Problem.find(filter)
          .select("-__v")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum)
          .lean(),
        Problem.countDocuments(filter),
      ]);

      res.json({
        problems,
        pagination: {
          page: parseInt(page),
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      console.error("Error fetching problems:", error);
      res.status(500).json({
        message: "Error fetching problems",
      });
    }
  });

  /**
   * GET /api/problems/:id
   * Get single problem by ID
   */
  app.get("/api/problems/:id", optionalAuth, async (req, res) => {
    try {
      const problem = await Problem.findById(req.params.id)
        .select("-__v")
        .lean();

      if (!problem) {
        return res.status(404).json({
          message: "Problem not found",
        });
      }

      res.json(problem);
    } catch (error) {
      console.error("Error fetching problem:", error);
      if (error.name === "CastError") {
        return res.status(400).json({
          message: "Invalid problem ID",
        });
      }
      res.status(500).json({
        message: "Error fetching problem",
      });
    }
  });

  /**
   * POST /api/problems
   * Create a new problem (teacher/admin only)
   */
  app.post(
    "/api/problems",
    authenticateToken,
    requireTeacher,
    async (req, res) => {
      try {
        const {
          title,
          story,
          variables,
          answerExpression,
          solutionSteps,
          tags,
          difficulty,
        } = req.body;

        // Validate required fields
        if (!title || !story || !answerExpression) {
          return res.status(400).json({
            message: "Title, story, and answerExpression are required",
          });
        }

        // Create problem
        const problem = await Problem.create({
          title,
          story,
          variables: variables || {},
          answerExpression,
          solutionSteps: solutionSteps || [],
          tags: tags || [],
          difficulty: difficulty || "easy",
          createdBy: req.user._id,
        });

        res.status(201).json({
          message: "Problem created successfully",
          problem,
        });
      } catch (error) {
        console.error("Error creating problem:", error);
        res.status(500).json({
          message: error.message || "Error creating problem",
        });
      }
    }
  );

  /**
   * PUT /api/problems/:id
   * Update a problem (teacher/admin only)
   */
  app.put(
    "/api/problems/:id",
    authenticateToken,
    requireTeacher,
    async (req, res) => {
      try {
        const {
          title,
          story,
          variables,
          answerExpression,
          solutionSteps,
          tags,
          difficulty,
        } = req.body;

        const problem = await Problem.findById(req.params.id);

        if (!problem) {
          return res.status(404).json({
            message: "Problem not found",
          });
        }

        // Check ownership or admin
        if (
          req.user.role !== "admin" &&
          problem.createdBy?.toString() !== req.user._id.toString()
        ) {
          return res.status(403).json({
            message: "You can only edit your own problems",
          });
        }

        // Update fields
        if (title) problem.title = title;
        if (story) problem.story = story;
        if (variables !== undefined) problem.variables = variables;
        if (answerExpression) problem.answerExpression = answerExpression;
        if (solutionSteps !== undefined) problem.solutionSteps = solutionSteps;
        if (tags !== undefined) problem.tags = tags;
        if (difficulty) problem.difficulty = difficulty;

        await problem.save();

        res.json({
          message: "Problem updated successfully",
          problem,
        });
      } catch (error) {
        console.error("Error updating problem:", error);
        res.status(500).json({
          message: "Error updating problem",
        });
      }
    }
  );

  /**
   * DELETE /api/problems/:id
   * Delete a problem (admin only)
   */
  app.delete(
    "/api/problems/:id",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
      try {
        const problem = await Problem.findById(req.params.id);

        if (!problem) {
          return res.status(404).json({
            message: "Problem not found",
          });
        }

        // Delete associated submissions
        await Submission.deleteMany({ problemId: req.params.id });

        // Delete problem
        await problem.deleteOne();

        res.json({
          message: "Problem and associated submissions deleted successfully",
        });
      } catch (error) {
        console.error("Error deleting problem:", error);
        res.status(500).json({
          message: "Error deleting problem",
        });
      }
    }
  );

  /**
   * POST /api/problems/:id/submit
   * Submit an answer to a problem (CORE FEATURE)
   */
  app.post("/api/problems/:id/submit", optionalAuth, async (req, res) => {
    try {
      const { submittedAnswer, userSteps } = req.body;

      if (!submittedAnswer) {
        return res.status(400).json({
          message: "submittedAnswer is required",
        });
      }

      // Fetch problem
      const problem = await Problem.findById(req.params.id);

      if (!problem) {
        return res.status(404).json({
          message: "Problem not found",
        });
      }

      // Convert variables Map to plain object
      const variables = problem.variables
        ? Object.fromEntries(problem.variables)
        : {};

      // Verify answer using our verification utility
      const verification = verifyAnswer({
        submittedAnswer,
        answerExpression: problem.answerExpression,
        variables,
        solutionSteps: problem.solutionSteps,
        userSteps,
      });

      // Create submission record
      const submission = await Submission.create({
        problemId: problem._id,
        userId: req.user?._id || null,
        submittedAnswer,
        normalizedAnswer: verification.normalizedAnswer,
        isCorrect: verification.isCorrect,
        score: verification.score,
        feedback: verification.feedback,
        explanationSteps: verification.explanationSteps,
        userSteps: userSteps || "",
      });

      // Update user progress if authenticated
      if (req.user) {
        try {
          let progress = await UserProgress.findOne({
            userId: req.user._id,
            problemId: problem._id,
          });

          if (!progress) {
            // Create new progress entry
            progress = new UserProgress({
              userId: req.user._id,
              problemId: problem._id,
            });
          }

          // Record the attempt
          progress.recordAttempt(verification.isCorrect, verification.score);
          await progress.save();
        } catch (progressError) {
          // Log error but don't fail the submission
          console.error("Error updating progress:", progressError);
        }
      }

      // Return response (exclude debug in production)
      const response = {
        isCorrect: verification.isCorrect,
        score: verification.score,
        normalizedAnswer: verification.normalizedAnswer,
        feedback: verification.feedback,
        explanationSteps: verification.explanationSteps,
        submissionId: submission._id,
      };

      // Include debug info in development
      if (process.env.NODE_ENV === "development") {
        response.debug = verification.debug;
      }

      res.json(response);
    } catch (error) {
      console.error("Error submitting answer:", error);
      res.status(500).json({
        message: "Error submitting answer",
      });
    }
  });

  // ============================================================
  // SUBMISSION ROUTES
  // ============================================================

  /**
   * GET /api/submissions
   * List submissions with filters
   */
  app.get("/api/submissions", optionalAuth, async (req, res) => {
    try {
      const { userId, problemId, page = 1, limit = 20 } = req.query;

      // Build filter
      const filter = {};

      // If userId specified in query, use it (only admins can query other users)
      // Otherwise, filter by authenticated user's ID
      if (userId) {
        filter.userId = userId;
      } else if (req.user) {
        // All authenticated users should only see their own submissions
        filter.userId = req.user._id;
      }

      if (problemId) {
        filter.problemId = problemId;
      }

      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      const limitNum = parseInt(limit);

      // Query submissions
      const [submissions, total] = await Promise.all([
        Submission.find(filter)
          .populate("problemId", "title difficulty tags")
          .populate("userId", "username")
          .select("-__v")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum)
          .lean(),
        Submission.countDocuments(filter),
      ]);

      res.json({
        submissions,
        pagination: {
          page: parseInt(page),
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      console.error("Error fetching submissions:", error);
      res.status(500).json({
        message: "Error fetching submissions",
      });
    }
  });

  /**
   * GET /api/submissions/stats
   * Get submission statistics (for dashboard)
   */
  app.get("/api/submissions/stats", optionalAuth, async (req, res) => {
    try {
      const filter = {};

      // All authenticated users should only see their own stats
      if (req.user) {
        filter.userId = req.user._id;
      }

      // Aggregate statistics
      const stats = await Submission.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalSubmissions: { $sum: 1 },
            correctSubmissions: {
              $sum: { $cond: ["$isCorrect", 1, 0] },
            },
            averageScore: { $avg: "$score" },
            totalTimeSpent: { $sum: "$timeSpent" },
          },
        },
      ]);

      const result = stats[0] || {
        totalSubmissions: 0,
        correctSubmissions: 0,
        averageScore: 0,
        totalTimeSpent: 0,
      };

      res.json({
        totalSubmissions: result.totalSubmissions,
        correctSubmissions: result.correctSubmissions,
        accuracy:
          result.totalSubmissions > 0
            ? (
                (result.correctSubmissions / result.totalSubmissions) *
                100
              ).toFixed(2)
            : 0,
        averageScore: result.averageScore?.toFixed(2) || 0,
        totalTimeSpent: result.totalTimeSpent,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({
        message: "Error fetching statistics",
      });
    }
  });

  // ============================================================
  // USER PROGRESS ROUTES
  // ============================================================

  /**
   * GET /api/progress
   * Get user's overall progress summary (authenticated users only)
   */
  app.get("/api/progress", authenticateToken, async (req, res) => {
    try {
      const userId = req.user._id;

      // Get overall summary
      const summary = await UserProgress.getUserSummary(userId);

      // Get progress by difficulty
      const byDifficulty = await UserProgress.getProgressByDifficulty(userId);

      // Get recently solved problems
      const recentlySolved = await UserProgress.find({
        userId,
        isSolved: true,
      })
        .sort({ solvedAt: -1 })
        .limit(10)
        .populate("problemId", "title difficulty tags")
        .lean();

      res.json({
        summary,
        byDifficulty,
        recentlySolved,
      });
    } catch (error) {
      console.error("Error fetching user progress:", error);
      res.status(500).json({
        message: "Error fetching progress",
      });
    }
  });

  /**
   * GET /api/progress/:problemId
   * Get user's progress for a specific problem
   */
  app.get("/api/progress/:problemId", authenticateToken, async (req, res) => {
    try {
      const userId = req.user._id;
      const { problemId } = req.params;

      const progress = await UserProgress.findOne({
        userId,
        problemId,
      }).lean();

      if (!progress) {
        return res.json({
          isSolved: false,
          totalAttempts: 0,
          bestScore: 0,
        });
      }

      res.json(progress);
    } catch (error) {
      console.error("Error fetching problem progress:", error);
      res.status(500).json({
        message: "Error fetching problem progress",
      });
    }
  });

  /**
   * PUT /api/progress/:problemId/star
   * Toggle star/bookmark status for a problem
   */
  app.put(
    "/api/progress/:problemId/star",
    authenticateToken,
    async (req, res) => {
      try {
        const userId = req.user._id;
        const { problemId } = req.params;

        // Find or create progress entry
        let progress = await UserProgress.findOne({ userId, problemId });

        if (!progress) {
          progress = await UserProgress.create({
            userId,
            problemId,
            isStarred: true,
          });
        } else {
          progress.isStarred = !progress.isStarred;
          await progress.save();
        }

        res.json({
          message: progress.isStarred ? "Problem starred" : "Star removed",
          isStarred: progress.isStarred,
        });
      } catch (error) {
        console.error("Error toggling star:", error);
        res.status(500).json({
          message: "Error updating star status",
        });
      }
    }
  );

  /**
   * PUT /api/progress/:problemId/notes
   * Update user's notes for a problem
   */
  app.put(
    "/api/progress/:problemId/notes",
    authenticateToken,
    async (req, res) => {
      try {
        const userId = req.user._id;
        const { problemId } = req.params;
        const { notes } = req.body;

        // Find or create progress entry
        let progress = await UserProgress.findOne({ userId, problemId });

        if (!progress) {
          progress = await UserProgress.create({
            userId,
            problemId,
            notes: notes || "",
          });
        } else {
          progress.notes = notes || "";
          await progress.save();
        }

        res.json({
          message: "Notes updated successfully",
          notes: progress.notes,
        });
      } catch (error) {
        console.error("Error updating notes:", error);
        res.status(500).json({
          message: "Error updating notes",
        });
      }
    }
  );

  /**
   * GET /api/progress/starred
   * Get all starred problems for user
   */
  app.get("/api/progress/starred", authenticateToken, async (req, res) => {
    try {
      const userId = req.user._id;

      const starredProblems = await UserProgress.find({
        userId,
        isStarred: true,
      })
        .populate("problemId")
        .sort({ lastAttemptAt: -1 })
        .lean();

      res.json({
        starred: starredProblems,
      });
    } catch (error) {
      console.error("Error fetching starred problems:", error);
      res.status(500).json({
        message: "Error fetching starred problems",
      });
    }
  });

  // ============================================================
  // HEALTH CHECK
  // ============================================================

  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
    });
  });

  const httpServer = createServer(app);

  return httpServer;
}
