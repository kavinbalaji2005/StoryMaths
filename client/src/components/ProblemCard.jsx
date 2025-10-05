import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Target, CheckCircle2, Star } from "lucide-react";
import { Link } from "wouter";

export default function ProblemCard({
  _id,
  id,
  title,
  story,
  difficulty,
  tags,
  isSolved = false,
  isStarred = false,
  bestScore = null,
  isTeacher = false,
}) {
  // Support both _id (from MongoDB) and id (for backwards compatibility)
  const problemId = _id || id;

  const difficultyColor = {
    easy: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]",
    medium: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]",
    hard: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]",
  };

  return (
    <Card className="overflow-hidden hover-elevate transition-all duration-200 group relative">
      {isSolved && (
        <div
          className="absolute top-3 left-3 z-10 bg-green-500 text-white rounded-full p-1.5 shadow-lg"
          title="Solved!"
        >
          <CheckCircle2 className="h-5 w-5" />
        </div>
      )}

      {isStarred && (
        <div
          className="absolute top-3 right-3 z-10 bg-yellow-500 text-white rounded-full p-1.5 shadow-lg"
          title="Starred"
        >
          <Star className="h-5 w-5 fill-current" />
        </div>
      )}

      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3
            className="font-serif font-semibold text-lg line-clamp-1"
            data-testid={`text-title-${problemId}`}
          >
            {title}
          </h3>
          <Badge
            className={`${difficultyColor[difficulty]} capitalize shrink-0`}
            data-testid={`badge-difficulty-${problemId}`}
          >
            {difficulty}
          </Badge>
        </div>
        <p
          className="text-sm text-muted-foreground line-clamp-2"
          data-testid={`text-story-${problemId}`}
        >
          {story}
        </p>
        {bestScore !== null && (
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            <Target className="h-3 w-3" />
            Best Score: {(bestScore * 100).toFixed(0)}%
          </div>
        )}
      </CardHeader>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="text-xs"
              data-testid={`badge-tag-${tag}`}
            >
              {tag}
            </Badge>
          ))}
        </div>
        {isTeacher ? (
          <Button
            size="sm"
            variant="outline"
            disabled
            title="Teachers can only view and create problems"
            data-testid={`button-solve-${problemId}`}
          >
            View Only
          </Button>
        ) : (
          <Link href={`/play/${problemId}`}>
            <Button
              size="sm"
              variant={isSolved ? "secondary" : "default"}
              data-testid={`button-solve-${problemId}`}
            >
              {isSolved ? "Solve Again" : "Solve"}
            </Button>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
