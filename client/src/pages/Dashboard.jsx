import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import StatsCard from "@/components/StatsCard";
import ProgressStats from "@/components/ProgressStats";
import {
  Target,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useSubmissions, useSubmissionStats } from "@/hooks/useProblems";
import { useProgressSummary } from "@/hooks/useProgress";
import { useAuth } from "@/hooks/useAuth";
import {
  StatsCardSkeleton,
  SubmissionRowSkeleton,
} from "@/components/LoadingSkeleton";
import { ErrorDisplay, EmptyState } from "@/components/ErrorDisplay";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isTeacher } = useAuth();
  const {
    data: submissions,
    isLoading: loadingSubmissions,
    error: submissionsError,
  } = useSubmissions({ limit: 10 });
  const {
    data: stats,
    isLoading: loadingStats,
    error: statsError,
  } = useSubmissionStats();
  const { data: progressData, isLoading: loadingProgress } =
    useProgressSummary();

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <EmptyState
            icon={AlertCircle}
            title="Login required"
            message={
              <div className="space-y-4">
                <p>Please login to view your dashboard.</p>
                <Button onClick={() => navigate("/login")}>Go to Login</Button>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  // Redirect teachers - Dashboard is only for students who solve problems
  if (isTeacher) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <EmptyState
            icon={AlertCircle}
            title="Dashboard not available for teachers"
            message={
              <div className="space-y-4">
                <p>
                  The Dashboard shows student progress and submissions. As a
                  teacher, you can create and view problems instead.
                </p>
                <div className="flex gap-3 justify-center">
                  <Button onClick={() => navigate("/gallery")}>
                    View Problems
                  </Button>
                  <Button variant="outline" onClick={() => navigate("/create")}>
                    Create Problem
                  </Button>
                </div>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  const recentSubmissions = submissions?.submissions || [];
  const statsData = stats || {};

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-serif font-bold text-3xl sm:text-4xl mb-4">
            Dashboard
          </h1>
          <p className="text-muted-foreground text-lg">
            Track your progress and performance
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {loadingStats ? (
            <>
              <StatsCardSkeleton key={1} />
              <StatsCardSkeleton key={2} />
              <StatsCardSkeleton key={3} />
            </>
          ) : (
            <>
              <StatsCard
                title="Total Submissions"
                value={statsData.totalSubmissions || 0}
                icon={Target}
              />
              <StatsCard
                title="Correct"
                value={statsData.correctSubmissions || 0}
                icon={CheckCircle2}
              />
              <StatsCard
                title="Accuracy"
                value={
                  statsData.totalSubmissions > 0
                    ? `${Math.round(
                        (statsData.correctSubmissions /
                          statsData.totalSubmissions) *
                          100
                      )}%`
                    : "0%"
                }
                icon={TrendingUp}
              />
            </>
          )}
        </div>

        {loadingProgress ? (
          <div className="mb-8">
            <StatsCardSkeleton />
          </div>
        ) : (
          progressData && (
            <div className="mb-8">
              <ProgressStats
                summary={progressData.summary}
                byDifficulty={progressData.byDifficulty}
              />
            </div>
          )
        )}

        <Card>
          <CardHeader>
            <CardTitle>Recent Submissions</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingSubmissions ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <SubmissionRowSkeleton key={i} />
                ))}
              </div>
            ) : submissionsError ? (
              <ErrorDisplay
                title="Failed to load submissions"
                message={submissionsError.message}
              />
            ) : recentSubmissions.length === 0 ? (
              <EmptyState
                title="No submissions yet"
                message="Start solving problems to see your submissions here!"
              />
            ) : (
              <div className="space-y-3">
                {recentSubmissions.map((submission) => (
                  <div
                    key={submission._id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover-elevate"
                    data-testid={`submission-${submission._id}`}
                  >
                    <div className="flex-1">
                      <p className="font-medium">
                        {submission.problemId?.title || "Problem"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Answer: {submission.submittedAnswer}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(submission.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">
                        {Math.round(submission.score * 100)}%
                      </span>
                      <Badge
                        className={
                          submission.isCorrect
                            ? "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]"
                            : "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]"
                        }
                      >
                        {submission.isCorrect ? "✓" : "✗"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
