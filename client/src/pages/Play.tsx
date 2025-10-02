import { useState } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import FeedbackPanel from "@/components/FeedbackPanel";
import { motion } from "framer-motion";
import applesImage from "@assets/generated_images/Apples_in_basket_illustration_1dfd91cd.png";
import pizzaImage from "@assets/generated_images/Pizza_fractions_illustration_dbe9367d.png";
import carsImage from "@assets/generated_images/Toy_cars_math_illustration_28ec80ea.png";

const problemsData: Record<string, any> = {
  "1": {
    id: "1",
    title: "Apples and Baskets",
    story:
      "Ravi has 3 baskets with 4 apples each. He wants to know the total number of apples. Can you help him count all the apples?",
    image: applesImage,
    difficulty: "easy",
    tags: ["arithmetic", "multiplication"],
  },
  "2": {
    id: "2",
    title: "Pizza Party",
    story:
      "A delicious pizza is cut into 8 equal slices. Sarah is hungry and eats 3 slices. What fraction of the pizza did Sarah eat? Express your answer as a fraction.",
    image: pizzaImage,
    difficulty: "medium",
    tags: ["fractions", "division"],
  },
  "3": {
    id: "3",
    title: "Toy Car Collection",
    story:
      "Mike loves collecting toy cars! He arranges them in neat rows. He has 5 rows and puts exactly 7 cars in each row. How many toy cars does Mike have in total?",
    image: carsImage,
    difficulty: "easy",
    tags: ["multiplication", "word-problems"],
  },
};

export default function Play() {
  const [, params] = useRoute("/play/:id");
  const problemId = params?.id || "1";
  const problem = problemsData[problemId] || problemsData["1"];

  const [answer, setAnswer] = useState("");
  const [steps, setSteps] = useState("");
  const [feedback, setFeedback] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    console.log("Submit answer:", answer);
    setIsSubmitting(true);

    setTimeout(() => {
      const correctAnswers: Record<string, string> = {
        "1": "12",
        "2": "3/8",
        "3": "35",
      };

      const isCorrect = answer.trim() === correctAnswers[problemId];

      setFeedback({
        isCorrect,
        feedback: isCorrect
          ? `Excellent work! ${answer} is the correct answer.`
          : `Not quite. The correct answer is ${correctAnswers[problemId]}. Let's see how to solve it:`,
        explanationSteps:
          problemId === "1"
            ? [
                "Count the number of baskets: 3 baskets",
                "Count apples per basket: 4 apples",
                "Multiply: 3 × 4 = 12",
                "Total apples: 12",
              ]
            : problemId === "2"
            ? [
                "Total pizza slices: 8 slices",
                "Slices eaten by Sarah: 3 slices",
                "Fraction eaten: 3/8",
                "This fraction is already in simplest form",
              ]
            : [
                "Number of rows: 5 rows",
                "Cars per row: 7 cars",
                "Multiply: 5 × 7 = 35",
                "Total cars: 35",
              ],
        score: isCorrect ? 1 : 0,
      });
      setIsSubmitting(false);
    }, 800);
  };

  const difficultyColor = {
    easy: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]",
    medium: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]",
    hard: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]",
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/gallery">
          <Button variant="ghost" className="gap-2 mb-6" data-testid="button-back">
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
              <h1 className="font-serif font-bold text-3xl sm:text-4xl mb-3">{problem.title}</h1>
              <div className="flex flex-wrap gap-2">
                <Badge className={`${difficultyColor[problem.difficulty as keyof typeof difficultyColor]} capitalize`}>
                  {problem.difficulty}
                </Badge>
                {problem.tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-[1fr_400px] gap-8 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>The Story</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg leading-relaxed">{problem.story}</p>
              </CardContent>
            </Card>

            <div className="relative aspect-[4/3] lg:aspect-auto">
              <img
                src={problem.image}
                alt={problem.title}
                className="w-full h-full object-cover rounded-xl shadow-md"
              />
            </div>
          </div>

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

              <div className="space-y-2">
                <Label htmlFor="steps">Show Your Work (Optional)</Label>
                <Textarea
                  id="steps"
                  placeholder="Write out your steps here..."
                  value={steps}
                  onChange={(e) => setSteps(e.target.value)}
                  rows={4}
                  className="font-mono text-sm resize-none"
                  data-testid="textarea-steps"
                />
                <p className="text-xs text-muted-foreground">
                  Showing your work helps us understand your thinking!
                </p>
              </div>

              <Button
                size="lg"
                className="w-full h-12"
                onClick={handleSubmit}
                disabled={!answer.trim() || isSubmitting}
                data-testid="button-submit"
              >
                {isSubmitting ? "Checking..." : "Submit Answer"}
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
