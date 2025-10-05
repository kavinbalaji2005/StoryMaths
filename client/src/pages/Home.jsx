import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "wouter";
import {
  BookOpen,
  Target,
  Lightbulb,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import ProblemCard from "@/components/ProblemCard";
import { useProblems } from "@/hooks/useProblems";
import { useAuth } from "@/hooks/useAuth";
import { ProblemGridSkeleton } from "@/components/LoadingSkeleton";

const features = [
  {
    icon: BookOpen,
    title: "Story-Based Learning",
    description:
      "Math comes alive through engaging stories and colorful illustrations that make learning fun.",
  },
  {
    icon: Target,
    title: "Step-by-Step Solutions",
    description:
      "Get detailed explanations for every problem, helping you understand the process.",
  },
  {
    icon: Lightbulb,
    title: "Interactive Practice",
    description:
      "Submit your answers and receive instant feedback with helpful hints.",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    description:
      "Monitor your improvement and see your math skills grow over time.",
  },
];

export default function Home() {
  const { isTeacher } = useAuth();
  // Fetch featured problems from API (limit to 3, easy difficulty)
  const { data, isLoading } = useProblems({ limit: 3, difficulty: "easy" });
  const featuredProblems = data?.problems || [];

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <h1 className="font-serif font-bold text-4xl sm:text-5xl lg:text-6xl leading-tight">
                Learn Math Through
                <span className="text-primary"> Interactive Stories</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Transform math learning into an adventure! Solve problems
                through engaging stories, get instant feedback, and master math
                concepts step by step.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/gallery">
                  <Button
                    size="lg"
                    className="gap-2"
                    data-testid="button-get-started"
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button
                    size="lg"
                    variant="outline"
                    data-testid="button-learn-more"
                  >
                    Learn More
                  </Button>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative flex items-center justify-center"
            >
              <div className="text-center p-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border-2 border-primary/20 shadow-lg">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="font-serif font-bold text-2xl text-primary mb-2">
                  Interactive Learning
                </h3>
                <p className="text-muted-foreground">
                  Discover math through stories
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center space-y-4 mb-12"
          >
            <h2 className="font-serif font-bold text-3xl sm:text-4xl">
              Why MathStory?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We make math learning engaging, interactive, and effective for
              students of all ages.
            </p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="h-full hover-elevate transition-all duration-200">
                    <CardHeader>
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle className="text-xl">{feature.title}</CardTitle>
                      <CardDescription className="text-base leading-relaxed">
                        {feature.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-serif font-bold text-3xl sm:text-4xl">
                Featured Problems
              </h2>
              <p className="text-muted-foreground mt-2">
                Try these popular math challenges
              </p>
            </div>
            <Link href="/gallery">
              <Button
                variant="outline"
                className="gap-2"
                data-testid="button-view-all"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <div className="col-span-full">
                <ProblemGridSkeleton count={3} />
              </div>
            ) : featuredProblems.length > 0 ? (
              featuredProblems.map((problem, index) => (
                <motion.div
                  key={problem._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <ProblemCard
                    {...problem}
                    isTeacher={isTeacher}
                  />
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center py-8">
                <p className="text-muted-foreground">
                  No problems available yet. Check back soon!
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <h2 className="font-serif font-bold text-3xl sm:text-4xl">
              Ready to Start Your Math Journey?
            </h2>
            <p className="text-lg text-muted-foreground">
              Join thousands of students improving their math skills through
              interactive stories.
            </p>
            <Link href="/gallery">
              <Button
                size="lg"
                className="gap-2"
                data-testid="button-cta-start"
              >
                Start Learning Now
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
