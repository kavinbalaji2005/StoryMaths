import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import StatsCard from "@/components/StatsCard";
import { Target, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const recentSubmissions = [
  {
    id: "1",
    problem: "Apples and Baskets",
    status: "correct",
    score: 1,
    time: "2m 15s",
    date: "Today, 10:30 AM",
  },
  {
    id: "2",
    problem: "Pizza Party",
    status: "incorrect",
    score: 0,
    time: "3m 45s",
    date: "Today, 9:15 AM",
  },
  {
    id: "3",
    problem: "Toy Car Collection",
    status: "correct",
    score: 1,
    time: "1m 50s",
    date: "Yesterday, 4:20 PM",
  },
  {
    id: "4",
    problem: "Balloon Groups",
    status: "correct",
    score: 1,
    time: "2m 30s",
    date: "Yesterday, 3:10 PM",
  },
];

const topProblems = [
  { title: "Apples and Baskets", attempts: 145, avgScore: 0.89 },
  { title: "Pizza Party", attempts: 132, avgScore: 0.76 },
  { title: "Toy Car Collection", attempts: 128, avgScore: 0.92 },
  { title: "Balloon Groups", attempts: 115, avgScore: 0.85 },
];

export default function Dashboard() {
  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-serif font-bold text-3xl sm:text-4xl mb-4">Dashboard</h1>
          <p className="text-muted-foreground text-lg">
            Track your progress and performance
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Problems"
            value={125}
            icon={Target}
          />
          <StatsCard
            title="Solved"
            value={48}
            icon={CheckCircle2}
            trend={{ value: 12, isPositive: true }}
          />
          <StatsCard
            title="Accuracy"
            value="85%"
            icon={TrendingUp}
            trend={{ value: 5, isPositive: true }}
          />
          <StatsCard
            title="Avg Time"
            value="2.5m"
            icon={Clock}
            trend={{ value: 8, isPositive: false }}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Submissions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentSubmissions.map((submission) => (
                  <div
                    key={submission.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover-elevate"
                    data-testid={`submission-${submission.id}`}
                  >
                    <div className="flex-1">
                      <p className="font-medium">{submission.problem}</p>
                      <p className="text-xs text-muted-foreground mt-1">{submission.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">{submission.time}</span>
                      <Badge
                        className={
                          submission.status === "correct"
                            ? "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]"
                            : "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]"
                        }
                      >
                        {submission.status === "correct" ? "✓" : "✗"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Most Popular Problems</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topProblems.map((problem, index) => (
                  <div
                    key={problem.title}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    data-testid={`top-problem-${index}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-lg text-muted-foreground w-6">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-medium">{problem.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {problem.attempts} attempts
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-lg">
                        {Math.round(problem.avgScore * 100)}%
                      </p>
                      <p className="text-xs text-muted-foreground">avg score</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
