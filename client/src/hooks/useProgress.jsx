import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { progressAPI } from "@/lib/api";

/**
 * Hook to fetch user's overall progress summary
 */
export function useProgressSummary() {
  return useQuery({
    queryKey: ["progress", "summary"],
    queryFn: () => progressAPI.getSummary(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Hook to fetch progress for a specific problem
 * @param {string} problemId - Problem ID
 */
export function useProblemProgress(problemId) {
  return useQuery({
    queryKey: ["progress", "problem", problemId],
    queryFn: () => progressAPI.getProblemProgress(problemId),
    enabled: !!problemId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

/**
 * Hook to toggle star status for a problem
 */
export function useToggleStar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (problemId) => progressAPI.toggleStar(problemId),
    onSuccess: (_, problemId) => {
      // Invalidate progress queries
      queryClient.invalidateQueries({ queryKey: ["progress"] });
      queryClient.invalidateQueries({
        queryKey: ["progress", "problem", problemId],
      });
    },
  });
}

/**
 * Hook to update notes for a problem
 */
export function useUpdateNotes() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ problemId, notes }) =>
      progressAPI.updateNotes(problemId, notes),
    onSuccess: (_, variables) => {
      // Invalidate specific problem progress
      queryClient.invalidateQueries({
        queryKey: ["progress", "problem", variables.problemId],
      });
    },
  });
}

/**
 * Hook to fetch starred problems
 */
export function useStarredProblems() {
  return useQuery({
    queryKey: ["progress", "starred"],
    queryFn: () => progressAPI.getStarred(),
    staleTime: 2 * 60 * 1000,
  });
}

export default {
  useProgressSummary,
  useProblemProgress,
  useToggleStar,
  useUpdateNotes,
  useStarredProblems,
};
