import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import FeedbackPanel from "@/components/FeedbackPanel";
import { motion } from "framer-motion";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import { useProblem, useSubmitAnswer } from "@/hooks/useProblems";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export default function Play() {
  const [, params] = useRoute("/play/:id");
  const [, navigate] = useLocation();
  const { isAuthenticated, isTeacher } = useAuth();
  const { toast } = useToast();
  const problemId = params?.id;

  const { data: problem, isLoading, error, refetch } = useProblem(problemId);
  const submitAnswer = useSubmitAnswer();

  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      toast({
        variant: "destructive",
        title: "Login required",
        description: "Please login to submit your answer.",
      });
      navigate("/login");
      return;
    }

    try {
      const result = await submitAnswer.mutateAsync({
        problemId,
        answerData: {
          submittedAnswer: answer,
        },
      });

      setFeedback({
        isCorrect: result.isCorrect,
        feedback: result.feedback,
        explanationSteps: result.explanationSteps || [],
        score: result.score,
      });

      toast({
        title: result.isCorrect ? "Correct!" : "Not quite",
        description: result.isCorrect
          ? "Great job! You got it right."
          : "Don't worry, check the explanation below.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission failed",
        description: error.message || "Failed to submit your answer.",
      });
    }
  };

  // Redirect teachers - they can only view/create problems, not solve them
  if (isTeacher) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href="/gallery">
            <Button variant="ghost" className="gap-2 mb-6">
              <ArrowLeft className="h-4 w-4" />
              Back to Gallery
            </Button>
          </Link>
          <ErrorDisplay
            title="Teachers cannot solve problems"
            message="As a teacher, you can view and create problems, but you cannot submit solutions. This feature is for students only."
          />
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-10 w-40 mb-6" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-64 w-full mb-6" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ErrorDisplay
            title="Problem not found"
            message={error.message || "Could not load this problem."}
            onRetry={refetch}
          />
        </div>
      </div>
    );
  }

  if (!problem) return null;

  const difficultyColor = {
    easy: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]",
    medium: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]",
    hard: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]",
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/gallery">
          <Button
            variant="ghost"
            className="gap-2 mb-6"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Gallery
          </Button>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h1 className="font-serif font-bold text-3xl sm:text-4xl mb-3">
                {problem.title}
              </h1>
              <div className="flex flex-wrap gap-2">
                <Badge
                  className={`${
                    difficultyColor[problem.difficulty]
                  } capitalize`}
                >
                  {problem.difficulty}
                </Badge>
                {problem.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>The Story</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg leading-relaxed">{problem.story}</p>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Your Answer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="answer">Final Answer</Label>
                <Input
                  id="answer"
                  type="text"
                  placeholder="Enter your answer (e.g., 12 or 3/8)"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="h-14 text-lg font-mono"
                  data-testid="input-answer"
                />
              </div>
              <Button
                size="lg"
                className="w-full h-12"
                onClick={handleSubmit}
                disabled={!answer.trim() || submitAnswer.isPending}
                data-testid="button-submit"
              >
                {submitAnswer.isPending ? "Checking..." : "Submit Answer"}
              </Button>
            </CardContent>
          </Card>

          {feedback && (
            <FeedbackPanel
              isCorrect={feedback.isCorrect}
              feedback={feedback.feedback}
              explanationSteps={feedback.explanationSteps}
              score={feedback.score}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}
