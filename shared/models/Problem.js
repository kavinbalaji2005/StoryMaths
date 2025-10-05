import mongoose from "mongoose";

const problemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Problem title is required"],
    trim: true,
    maxlength: [200, "Title cannot exceed 200 characters"],
  },
  story: {
    type: String,
    required: [true, "Problem story is required"],
    trim: true,
  },
  variables: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {},
  },
  answerExpression: {
    type: String,
    required: [true, "Answer expression is required"],
    trim: true,
  },
  solutionSteps: {
    type: [String],
    default: [],
  },
  tags: {
    type: [String],
    default: [],
    index: true,
  },
  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    default: "easy",
    index: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt timestamp before saving
problemSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Index for search functionality
problemSchema.index({ title: "text", story: "text", tags: "text" });

// Virtual for problem URL
problemSchema.virtual("url").get(function () {
  return `/api/problems/${this._id}`;
});

// Ensure virtuals are included in JSON output
problemSchema.set("toJSON", { virtuals: true });
problemSchema.set("toObject", { virtuals: true });

const Problem = mongoose.model("Problem", problemSchema);

export default Problem;
