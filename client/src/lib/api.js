/**
 * API Client for StoryMaths
 * Centralized API communication with automatic token management
 */

const API_BASE_URL = "/api";

// Token management
const TOKEN_KEY = "storymaths_token";
const USER_KEY = "storymaths_user";

export const auth = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
  removeToken: () => localStorage.removeItem(TOKEN_KEY),

  getUser: () => {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  },
  setUser: (user) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
  removeUser: () => localStorage.removeItem(USER_KEY),

  clear: () => {
    auth.removeToken();
    auth.removeUser();
  },
};

/**
 * Make an API request
 * @param {string} endpoint - API endpoint path
 * @param {Object} options - Fetch options
 * @returns {Promise<any>} Response data
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  // Default headers
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Add auth token if available
  const token = auth.getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Make request
  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Parse response
  const data = await response.json();

  // Handle errors
  if (!response.ok) {
    const error = new Error(data.message || "API request failed");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

// =============================================================================
// AUTHENTICATION API
// =============================================================================

export const authAPI = {
  /**
   * Register a new user
   * @param {Object} userData - {username, email, password, role?}
   * @returns {Promise<{user, token}>}
   */
  register: async (userData) => {
    const response = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });

    // Store token and user
    if (response.token) {
      auth.setToken(response.token);
      auth.setUser(response.user);
    }

    return response;
  },

  /**
   * Login user
   * @param {Object} credentials - {username, password}
   * @returns {Promise<{user, token}>}
   */
  login: async (credentials) => {
    const response = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    // Store token and user
    if (response.token) {
      auth.setToken(response.token);
      auth.setUser(response.user);
    }

    return response;
  },

  /**
   * Get current user
   * @returns {Promise<{user}>}
   */
  me: async () => {
    const response = await apiRequest("/auth/me");
    if (response.user) {
      auth.setUser(response.user);
    }
    return response;
  },

  /**
   * Logout (client-side only)
   */
  logout: () => {
    auth.clear();
  },
};

// =============================================================================
// PROBLEMS API
// =============================================================================

export const problemsAPI = {
  /**
   * List problems with filters
   * @param {Object} params - {page, limit, difficulty, tag, q}
   * @returns {Promise<{problems, pagination}>}
   */
  list: async (params = {}) => {
    // Filter out undefined/null values to avoid sending 'undefined' as strings
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([_, value]) => value != null && value !== "undefined"
      )
    );
    const queryString = new URLSearchParams(cleanParams).toString();
    const endpoint = queryString ? `/problems?${queryString}` : "/problems";
    return await apiRequest(endpoint);
  },

  /**
   * Get single problem by ID
   * @param {string} id - Problem ID
   * @returns {Promise<Problem>}
   */
  get: async (id) => {
    return await apiRequest(`/problems/${id}`);
  },

  /**
   * Create a new problem
   * @param {Object} problemData - Problem data
   * @returns {Promise<{message, problem}>}
   */
  create: async (problemData) => {
    return await apiRequest("/problems", {
      method: "POST",
      body: JSON.stringify(problemData),
    });
  },

  /**
   * Update a problem
   * @param {string} id - Problem ID
   * @param {Object} problemData - Updated problem data
   * @returns {Promise<{message, problem}>}
   */
  update: async (id, problemData) => {
    return await apiRequest(`/problems/${id}`, {
      method: "PUT",
      body: JSON.stringify(problemData),
    });
  },

  /**
   * Delete a problem
   * @param {string} id - Problem ID
   * @returns {Promise<{message}>}
   */
  delete: async (id) => {
    return await apiRequest(`/problems/${id}`, {
      method: "DELETE",
    });
  },

  /**
   * Submit an answer to a problem
   * @param {string} id - Problem ID
   * @param {Object} answerData - {submittedAnswer, userSteps?}
   * @returns {Promise<{isCorrect, score, feedback, explanationSteps, ...}>}
   */
  submit: async (id, answerData) => {
    return await apiRequest(`/problems/${id}/submit`, {
      method: "POST",
      body: JSON.stringify(answerData),
    });
  },
};

// =============================================================================
// SUBMISSIONS API
// =============================================================================

export const submissionsAPI = {
  /**
   * List submissions with filters
   * @param {Object} params - {userId, problemId, page, limit}
   * @returns {Promise<{submissions, pagination}>}
   */
  list: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString
      ? `/submissions?${queryString}`
      : "/submissions";
    return await apiRequest(endpoint);
  },

  /**
   * Get submission statistics
   * @returns {Promise<{totalSubmissions, correctSubmissions, accuracy, ...}>}
   */
  stats: async () => {
    return await apiRequest("/submissions/stats");
  },
};

// =============================================================================
// HEALTH CHECK
// =============================================================================

export const healthAPI = {
  check: async () => {
    return await apiRequest("/health");
  },
};

// =============================================================================
// USER PROGRESS API
// =============================================================================

export const progressAPI = {
  /**
   * Get user's overall progress summary
   * @returns {Promise<{summary, byDifficulty, recentlySolved}>}
   */
  getSummary: async () => {
    return await apiRequest("/progress");
  },

  /**
   * Get user's progress for a specific problem
   * @param {string} problemId - Problem ID
   * @returns {Promise<UserProgress>}
   */
  getProblemProgress: async (problemId) => {
    return await apiRequest(`/progress/${problemId}`);
  },

  /**
   * Toggle star/bookmark status for a problem
   * @param {string} problemId - Problem ID
   * @returns {Promise<{message, isStarred}>}
   */
  toggleStar: async (problemId) => {
    return await apiRequest(`/progress/${problemId}/star`, {
      method: "PUT",
    });
  },

  /**
   * Update notes for a problem
   * @param {string} problemId - Problem ID
   * @param {string} notes - User's notes
   * @returns {Promise<{message, notes}>}
   */
  updateNotes: async (problemId, notes) => {
    return await apiRequest(`/progress/${problemId}/notes`, {
      method: "PUT",
      body: JSON.stringify({ notes }),
    });
  },

  /**
   * Get all starred problems
   * @returns {Promise<{starred}>}
   */
  getStarred: async () => {
    return await apiRequest("/progress/starred");
  },
};

// Export all APIs
export default {
  auth: authAPI,
  problems: problemsAPI,
  submissions: submissionsAPI,
  health: healthAPI,
  progress: progressAPI,
};
