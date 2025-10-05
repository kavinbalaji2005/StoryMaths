import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  Star,
  Trophy,
} from "lucide-react";
import { motion } from "framer-motion";

/**
 * ProgressStats Component
 * Displays user's learning progress and achievements
 */
export default function ProgressStats({ summary, byDifficulty = [] }) {
  if (!summary) {
    return null;
  }

  const {
    totalProblems = 0,
    solvedProblems = 0,
  } = summary;

  // Calculate achievements
  const achievements = [];
  if (solvedProblems >= 1)
    achievements.push({
      icon: CheckCircle2,
      label: "First Solve!",
      color: "text-blue-500",
    });
  if (solvedProblems >= 5)
    achievements.push({
      icon: CheckCircle2,
      label: "5 Problems",
      color: "text-green-500",
    });
  if (solvedProblems >= 10)
    achievements.push({
      icon: Trophy,
      label: "10 Problems",
      color: "text-yellow-500",
    });
  if (solvedProblems >= 25)
    achievements.push({
      icon: Star,
      label: "25 Problems",
      color: "text-purple-500",
    });

  // Difficulty colors
  const difficultyColors = {
    easy: "bg-green-500",
    medium: "bg-yellow-500",
    hard: "bg-red-500",
  };

  return (
    <div className="space-y-6">
      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 max-w-md gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Problems Solved
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{solvedProblems}</div>
              <p className="text-xs text-muted-foreground">
                out of {totalProblems} attempted
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Progress by Difficulty */}
      {byDifficulty.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Progress by Difficulty</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {byDifficulty.map((diff) => {
                  const percentage =
                    diff.total > 0
                      ? (diff.solved / diff.total) * 100
                      : 0;

                  return (
                    <div key={diff._id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge
                            className={`${
                              difficultyColors[diff._id] || "bg-gray-500"
                            } capitalize`}
                          >
                            {diff._id}
                          </Badge>
                          <span className="text-sm font-medium">
                            {diff.solved} / {diff.total} solved
                          </span>
                          {diff.attempted > 0 && (
                            <span className="text-xs text-muted-foreground">
                              ({diff.attempted} attempted)
                            </span>
                          )}
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {percentage.toFixed(0)}%
                        </span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {achievements.map((achievement, index) => (
                  <motion.div
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    className="flex items-center gap-2 bg-secondary/50 rounded-lg px-3 py-2"
                  >
                    <achievement.icon
                      className={`h-5 w-5 ${achievement.color}`}
                    />
                    <span className="text-sm font-medium">
                      {achievement.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
