import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen, Code, FileText, Calculator } from "lucide-react";
const sections = [
  {
    icon: BookOpen,
    title: "How It Works",
    content:
      "MathStory presents math problems as engaging stories with visual illustrations. Each problem includes a narrative context, making abstract concepts concrete and relatable. Students submit their answers and receive instant feedback with detailed explanations.",
  },
  {
    icon: Calculator,
    title: "Answer Formats",
    content:
      "Answers can be submitted in multiple formats: whole numbers (e.g., 12), fractions (e.g., 3/8), decimals (e.g., 0.375), or algebraic expressions (e.g., 3*4). Our system intelligently parses and evaluates mathematical equivalence.",
  },
  {
    icon: Code,
    title: "Variables & Randomization",
    content:
      "Some problems use variables to create infinite variations. For example, a problem might use {baskets} and {perBasket} to generate different scenarios each time, helping students practice the same concept in multiple contexts.",
  },
  {
    icon: FileText,
    title: "Creating Problems",
    content:
      "Teachers and admins can create new problems using our problem authoring interface. Define the story, upload illustrations or animations, set the answer expression, and provide step-by-step solution guides. Problems can be tagged by topic and difficulty level.",
  },
];
const exampleFormats = [
  {
    format: "12",
    description: "Whole number",
  },
  {
    format: "3/8",
    description: "Fraction",
  },
  {
    format: "0.375",
    description: "Decimal",
  },
  {
    format: "3 * 4",
    description: "Expression",
  },
  {
    format: "x + 5",
    description: "Algebraic",
  },
];
export default function About() {
  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-serif font-bold text-3xl sm:text-4xl mb-4">
            About MathStory
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            MathStory is an interactive learning platform that transforms
            traditional math problems into engaging story-based experiences. Our
            approach combines narrative context with visual illustrations to
            make math concepts more accessible and memorable.
          </p>
        </div>

        <div className="space-y-6 mb-12">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <Card key={section.title}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle>{section.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {section.content}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Supported Answer Formats</CardTitle>
            <CardDescription>
              Our system accepts answers in various mathematical formats
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-4">
              {exampleFormats.map((example) => (
                <div
                  key={example.format}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                >
                  <code className="font-mono font-semibold text-primary bg-primary/10 px-3 py-1 rounded">
                    {example.format}
                  </code>
                  <span className="text-sm text-muted-foreground">
                    {example.description}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="mt-12 p-6 rounded-lg bg-primary/5 border border-primary/20">
          <h3 className="font-serif font-semibold text-xl mb-2">Need Help?</h3>
          <p className="text-muted-foreground">
            If you have questions about using MathStory or authoring problems,
            please contact our support team or refer to our detailed
            documentation.
          </p>
        </div>
      </div>
    </div>
  );
}
