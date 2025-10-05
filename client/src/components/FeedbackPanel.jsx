import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function FeedbackPanel({
  isCorrect,
  feedback,
  explanationSteps,
  score,
}) {
  const [showSolution, setShowSolution] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        className={`${
          isCorrect
            ? "border-l-4 border-l-[hsl(var(--success))] bg-[hsl(var(--success-light))] dark:bg-[hsl(var(--success-dark))]"
            : "border-l-4 border-l-[hsl(var(--destructive))] bg-[hsl(var(--destructive))]/5"
        }`}
      >
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-4">
          <div className="flex items-start gap-3">
            {isCorrect ? (
              <CheckCircle2 className="h-6 w-6 text-[hsl(var(--success))] shrink-0 mt-0.5" />
            ) : (
              <XCircle className="h-6 w-6 text-[hsl(var(--destructive))] shrink-0 mt-0.5" />
            )}
            <div>
              <CardTitle className="text-lg" data-testid="text-feedback-title">
                {isCorrect ? "Correct!" : "Not quite right"}
              </CardTitle>
              <p
                className="text-sm text-foreground/80 mt-1"
                data-testid="text-feedback-message"
              >
                {feedback}
              </p>
              {score !== undefined && (
                <p className="text-xs text-muted-foreground mt-1">
                  Score: {score}
                </p>
              )}
            </div>
          </div>
        </CardHeader>

        {explanationSteps.length > 0 && (
          <CardContent className="space-y-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSolution(!showSolution)}
              className="gap-2 w-full justify-between"
              data-testid="button-toggle-solution"
            >
              <span className="font-medium">View Step-by-Step Solution</span>
              {showSolution ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>

            <AnimatePresence>
              {showSolution && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-2 overflow-hidden"
                >
                  {explanationSteps.map((step, index) => (
                    <div
                      key={index}
                      className="flex gap-3 p-3 rounded-md bg-muted/50"
                      data-testid={`text-step-${index}`}
                    >
                      <span className="font-mono font-medium text-sm text-muted-foreground shrink-0">
                        {index + 1}.
                      </span>
                      <span className="font-mono text-sm">{step}</span>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        )}
      </Card>
    </motion.div>
  );
}
