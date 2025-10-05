import { create, all } from "mathjs";
import mathsteps from "mathsteps";

// Initialize mathjs with all features
const math = create(all);

/**
 * Normalize user input by removing common formatting and units
 * @param {string} input - Raw user input
 * @returns {string} - Normalized input
 */
export function normalizeInput(input) {
  if (!input || typeof input !== "string") {
    return "";
  }

  let normalized = input.trim();

  // Convert to lowercase for comparison
  normalized = normalized.toLowerCase();

  // Remove common units (optional - keeping the number)
  // e.g., "12 apples" -> "12", "3.5 meters" -> "3.5"
  normalized = normalized.replace(
    /\s*(apples|oranges|bananas|meters|cm|kg|dollars?|cents|students?|people|cars?|toys?|books?|balloons?)\s*$/gi,
    ""
  );

  // Remove extra whitespace
  normalized = normalized.replace(/\s+/g, " ").trim();

  // Handle common text representations of fractions
  // "one half" -> "1/2", "three quarters" -> "3/4"
  const fractionWords = {
    "one half": "1/2",
    "a half": "1/2",
    "two thirds": "2/3",
    "three quarters": "3/4",
    "one third": "1/3",
    "one quarter": "1/4",
    "one fourth": "1/4",
  };

  for (const [word, fraction] of Object.entries(fractionWords)) {
    if (normalized === word) {
      normalized = fraction;
      break;
    }
  }

  return normalized;
}

/**
 * Evaluate a mathematical expression safely
 * @param {string} expression - Mathematical expression
 * @param {Object} variables - Variables to substitute
 * @returns {number|null} - Evaluated result or null if invalid
 */
export function evaluateExpression(expression, variables = {}) {
  try {
    // Substitute variables if provided
    let expr = expression;
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`\\b${key}\\b`, "g");
      expr = expr.replace(regex, value.toString());
    }

    const result = math.evaluate(expr);

    // Handle different result types
    if (typeof result === "number") {
      return result;
    } else if (result && typeof result === "object" && "valueOf" in result) {
      // Handle mathjs types like fractions
      return result.valueOf();
    }

    return result;
  } catch (error) {
    console.error("Error evaluating expression:", error.message);
    return null;
  }
}

/**
 * Simplify a mathematical expression
 * @param {string} expression - Expression to simplify
 * @returns {string} - Simplified expression
 */
export function simplifyExpression(expression) {
  try {
    const simplified = math.simplify(expression);
    return simplified.toString();
  } catch (error) {
    return expression;
  }
}

/**
 * Check if two expressions are mathematically equivalent
 * @param {string} expr1 - First expression
 * @param {string} expr2 - Second expression
 * @param {Object} variables - Variables for substitution
 * @param {number} tolerance - Tolerance for floating point comparison
 * @returns {boolean} - True if equivalent
 */
export function areExpressionsEquivalent(
  expr1,
  expr2,
  variables = {},
  tolerance = 1e-9
) {
  try {
    // Evaluate both expressions
    const val1 = evaluateExpression(expr1, variables);
    const val2 = evaluateExpression(expr2, variables);

    if (val1 === null || val2 === null) {
      return false;
    }

    // Handle exact equality
    if (val1 === val2) {
      return true;
    }

    // Handle floating point comparison with tolerance
    if (typeof val1 === "number" && typeof val2 === "number") {
      return Math.abs(val1 - val2) < tolerance;
    }

    // Try algebraic equivalence by simplifying difference
    try {
      const diff = math.simplify(`(${expr1}) - (${expr2})`);
      const diffValue = evaluateExpression(diff.toString(), variables);

      if (diffValue === null) {
        return false;
      }

      return Math.abs(diffValue) < tolerance;
    } catch (e) {
      return false;
    }
  } catch (error) {
    console.error("Error comparing expressions:", error.message);
    return false;
  }
}

/**
 * Generate step-by-step solution using mathsteps
 * @param {string} expression - Mathematical expression to solve
 * @returns {Array<string>} - Array of solution steps
 */
export function generateSteps(expression) {
  try {
    const steps = mathsteps.simplifyExpression(expression);

    if (steps && Array.isArray(steps)) {
      return steps.map((step, index) => {
        if (step.changeType && step.newNode) {
          return `Step ${index + 1}: ${
            step.changeType
          } → ${step.newNode.toString()}`;
        } else if (step.newNode) {
          return `Step ${index + 1}: ${step.newNode.toString()}`;
        }
        return `Step ${index + 1}: ${step.toString()}`;
      });
    }

    return [];
  } catch (error) {
    // If mathsteps fails, return empty array
    // The canonical solutionSteps from the problem will be used instead
    return [];
  }
}

/**
 * Parse fraction from string (e.g., "3/4" or "0.75")
 * @param {string} str - String representation
 * @returns {number} - Decimal value
 */
export function parseFraction(str) {
  try {
    if (str.includes("/")) {
      // It's a fraction like "3/4"
      const result = math.evaluate(str);
      return typeof result === "number" ? result : result.valueOf();
    }
    // Try to parse as number
    return parseFloat(str);
  } catch (error) {
    return NaN;
  }
}

/**
 * Main verification function that checks if submitted answer is correct
 * @param {Object} params - Verification parameters
 * @param {string} params.submittedAnswer - User's submitted answer
 * @param {string} params.answerExpression - Canonical answer expression
 * @param {Object} params.variables - Problem variables for substitution
 * @param {Array<string>} params.solutionSteps - Canonical solution steps
 * @param {string} params.userSteps - User's working steps (optional)
 * @returns {Object} - Verification result
 */
export function verifyAnswer({
  submittedAnswer,
  answerExpression,
  variables = {},
  solutionSteps = [],
  userSteps = "",
}) {
  // Normalize the submitted answer
  const normalizedAnswer = normalizeInput(submittedAnswer);

  if (!normalizedAnswer) {
    return {
      isCorrect: false,
      score: 0,
      normalizedAnswer: "",
      feedback: "Please provide an answer.",
      explanationSteps: solutionSteps,
      debug: {
        submittedAnswer,
        normalizedAnswer: "",
        error: "Empty answer",
      },
    };
  }

  // Evaluate the canonical answer
  const canonicalValue = evaluateExpression(answerExpression, variables);

  if (canonicalValue === null) {
    return {
      isCorrect: false,
      score: 0,
      normalizedAnswer,
      feedback: "Unable to verify answer. Please contact support.",
      explanationSteps: solutionSteps,
      debug: {
        error: "Cannot evaluate canonical expression",
        answerExpression,
      },
    };
  }

  // Try multiple verification strategies
  let isCorrect = false;
  let matchStrategy = "";

  // Strategy 1: Direct numeric comparison
  const submittedValue = evaluateExpression(normalizedAnswer, variables);
  if (submittedValue !== null) {
    if (Math.abs(submittedValue - canonicalValue) < 1e-9) {
      isCorrect = true;
      matchStrategy = "numeric";
    }
  }

  // Strategy 2: Algebraic equivalence
  if (!isCorrect) {
    try {
      if (
        areExpressionsEquivalent(normalizedAnswer, answerExpression, variables)
      ) {
        isCorrect = true;
        matchStrategy = "algebraic";
      }
    } catch (e) {
      // Continue to next strategy
    }
  }

  // Strategy 3: Fraction comparison (handle "3/4" vs "0.75")
  if (
    !isCorrect &&
    (normalizedAnswer.includes("/") || answerExpression.includes("/"))
  ) {
    const submittedFraction = parseFraction(normalizedAnswer);
    const canonicalFraction = parseFraction(answerExpression);

    if (!isNaN(submittedFraction) && !isNaN(canonicalFraction)) {
      if (Math.abs(submittedFraction - canonicalFraction) < 1e-9) {
        isCorrect = true;
        matchStrategy = "fraction";
      }
    }
  }

  // Strategy 4: String comparison (for exact symbolic matches)
  if (!isCorrect) {
    const simplifiedSubmitted = simplifyExpression(normalizedAnswer);
    const simplifiedCanonical = simplifyExpression(answerExpression);

    if (simplifiedSubmitted === simplifiedCanonical) {
      isCorrect = true;
      matchStrategy = "symbolic";
    }
  }

  // Calculate score
  const score = isCorrect ? 1 : 0;

  // Generate feedback
  let feedback = "";
  if (isCorrect) {
    feedback = `Excellent work! Your answer is correct. ${canonicalValue}`;
  } else {
    const correctAnswer =
      typeof canonicalValue === "number" && !Number.isInteger(canonicalValue)
        ? canonicalValue.toFixed(4)
        : canonicalValue;
    feedback = `Not quite right. The correct answer is ${correctAnswer}. Let's see how to solve it:`;
  }

  // Use canonical solution steps or try to generate steps
  let explanationSteps =
    solutionSteps && solutionSteps.length > 0 ? solutionSteps : [];

  // If no steps provided, try to generate them
  if (explanationSteps.length === 0) {
    const generatedSteps = generateSteps(answerExpression);
    if (generatedSteps.length > 0) {
      explanationSteps = generatedSteps;
    } else {
      // Fallback: create basic step showing the calculation
      explanationSteps = [
        `Evaluate: ${answerExpression}`,
        `Result: ${canonicalValue}`,
      ];
    }
  }

  // Build debug information
  const debug = {
    submittedAnswer,
    normalizedAnswer,
    submittedValue,
    canonicalValue,
    matchStrategy: isCorrect ? matchStrategy : "none",
    variables,
  };

  return {
    isCorrect,
    score,
    normalizedAnswer,
    feedback,
    explanationSteps,
    debug,
  };
}

export default {
  normalizeInput,
  evaluateExpression,
  simplifyExpression,
  areExpressionsEquivalent,
  generateSteps,
  parseFraction,
  verifyAnswer,
};
