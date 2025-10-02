import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Target } from "lucide-react";
import { Link } from "wouter";

interface ProblemCardProps {
  id: string;
  title: string;
  story: string;
  image: string;
  difficulty: "easy" | "medium" | "hard";
  tags: string[];
}

export default function ProblemCard({ id, title, story, image, difficulty, tags }: ProblemCardProps) {
  const difficultyColor = {
    easy: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]",
    medium: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]",
    hard: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]",
  };

  return (
    <Card className="overflow-hidden hover-elevate transition-all duration-200 group">
      <div className="aspect-video overflow-hidden bg-muted">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
        />
      </div>
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif font-semibold text-lg line-clamp-1" data-testid={`text-title-${id}`}>
            {title}
          </h3>
          <Badge className={`${difficultyColor[difficulty]} capitalize shrink-0`} data-testid={`badge-difficulty-${id}`}>
            {difficulty}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-story-${id}`}>
          {story}
        </p>
      </CardHeader>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs" data-testid={`badge-tag-${tag}`}>
              {tag}
            </Badge>
          ))}
        </div>
        <Link href={`/play/${id}`}>
          <Button size="sm" data-testid={`button-solve-${id}`}>
            Solve
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
