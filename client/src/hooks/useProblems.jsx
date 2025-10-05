import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { problemsAPI, submissionsAPI } from "@/lib/api";

/**
 * Hook to fetch list of problems
 * @param {Object} filters - {page, limit, difficulty, tag, q}
 */
export function useProblems(filters = {}) {
  return useQuery({
    queryKey: ["problems", filters],
    queryFn: () => problemsAPI.list(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to fetch single problem by ID
 * @param {string} id - Problem ID
 */
export function useProblem(id) {
  return useQuery({
    queryKey: ["problem", id],
    queryFn: () => problemsAPI.get(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook to create a new problem
 */
export function useCreateProblem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (problemData) => problemsAPI.create(problemData),
    onSuccess: () => {
      // Invalidate problems list to refetch
      queryClient.invalidateQueries({ queryKey: ["problems"] });
    },
  });
}

/**
 * Hook to update a problem
 */
export function useUpdateProblem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => problemsAPI.update(id, data),
    onSuccess: (_, variables) => {
      // Invalidate specific problem and list
      queryClient.invalidateQueries({ queryKey: ["problem", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["problems"] });
    },
  });
}

/**
 * Hook to delete a problem
 */
export function useDeleteProblem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => problemsAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["problems"] });
    },
  });
}

/**
 * Hook to submit an answer to a problem
 */
export function useSubmitAnswer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ problemId, answerData }) =>
      problemsAPI.submit(problemId, answerData),
    onSuccess: () => {
      // Invalidate submissions to refetch
      queryClient.invalidateQueries({ queryKey: ["submissions"] });
      queryClient.invalidateQueries({ queryKey: ["submission-stats"] });
    },
  });
}

/**
 * Hook to fetch submissions list
 * @param {Object} filters - {userId, problemId, page, limit}
 */
export function useSubmissions(filters = {}) {
  return useQuery({
    queryKey: ["submissions", filters],
    queryFn: () => submissionsAPI.list(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Hook to fetch submission statistics
 */
export function useSubmissionStats() {
  return useQuery({
    queryKey: ["submission-stats"],
    queryFn: () => submissionsAPI.stats(),
    staleTime: 2 * 60 * 1000,
  });
}
