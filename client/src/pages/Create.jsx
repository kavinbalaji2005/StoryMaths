import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Save, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCreateProblem } from "@/hooks/useProblems";
import { useAuth } from "@/hooks/useAuth";
import { EmptyState } from "@/components/ErrorDisplay";
import { useLocation } from "wouter";

export default function Create() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { isAuthenticated, isTeacher } = useAuth();
  const createProblem = useCreateProblem();
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [answerExpression, setAnswerExpression] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState("");
  const [solutionSteps, setSolutionSteps] = useState([""]);
  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };
  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };
  const handleAddStep = () => {
    setSolutionSteps([...solutionSteps, ""]);
  };
  const handleUpdateStep = (index, value) => {
    const newSteps = [...solutionSteps];
    newSteps[index] = value;
    setSolutionSteps(newSteps);
  };
  const handleRemoveStep = (index) => {
    if (solutionSteps.length > 1) {
      setSolutionSteps(solutionSteps.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async () => {
    if (!isAuthenticated || !isTeacher) {
      toast({
        variant: "destructive",
        title: "Permission denied",
        description: "Only teachers can create problems.",
      });
      return;
    }

    // Validate required fields
    if (!title.trim()) {
      toast({
        variant: "destructive",
        title: "Title required",
        description: "Please enter a problem title.",
      });
      return;
    }

    if (!story.trim()) {
      toast({
        variant: "destructive",
        title: "Story required",
        description: "Please write a story for the problem.",
      });
      return;
    }

    if (!answerExpression.trim()) {
      toast({
        variant: "destructive",
        title: "Answer expression required",
        description: "Please enter the answer expression.",
      });
      return;
    }

    try {
      await createProblem.mutateAsync({
        title: title.trim(),
        story: story.trim(),
        answerExpression: answerExpression.trim(),
        difficulty,
        tags,
        solutionSteps: solutionSteps.filter((s) => s.trim()),
      });

      toast({
        title: "Problem created!",
        description: "Your math problem has been successfully created.",
      });

      // Reset form
      setTitle("");
      setStory("");
      setAnswerExpression("");
      setDifficulty("easy");
      setTags([]);
      setSolutionSteps([""]);

      // Navigate to gallery
      setTimeout(() => navigate("/gallery"), 1000);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to create problem",
        description:
          error.message || "An error occurred while creating the problem.",
      });
    }
  };

  // Check authentication and teacher role
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <EmptyState
            icon={AlertCircle}
            title="Login required"
            message={
              <div className="space-y-4">
                <p>Please login to create problems.</p>
                <Button onClick={() => navigate("/login")}>Go to Login</Button>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  if (!isTeacher) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <EmptyState
            icon={AlertCircle}
            title="Teacher access required"
            message="Only teachers can create math problems."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-serif font-bold text-3xl sm:text-4xl mb-4">
            Create Problem
          </h1>
          <p className="text-muted-foreground text-lg">
            Design a new interactive math problem for students
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Problem Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Apples and Baskets"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  data-testid="input-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="story">Story</Label>
                <Textarea
                  id="story"
                  placeholder="Write an engaging story that presents the math problem. For example: 'Sarah has 3 baskets. Each basket contains 4 apples. How many apples does Sarah have in total?'"
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  rows={6}
                  data-testid="textarea-story"
                />
                <p className="text-xs text-muted-foreground">
                  Make the story engaging and relatable for students
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger
                      id="difficulty"
                      data-testid="select-difficulty"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="answer">Answer Expression</Label>
                  <Input
                    id="answer"
                    placeholder="e.g., 3 * 4, 12 + 8, 20 / 4"
                    value={answerExpression}
                    onChange={(e) => setAnswerExpression(e.target.value)}
                    className="font-mono"
                    data-testid="input-answer-expression"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter a mathematical expression. Use operators: +, -, *, /
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>



          <Card>
            <CardHeader>
              <div>
                <CardTitle>Tags</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Add tags to help students find this problem (e.g., addition,
                  multiplication, word problems)
                </p>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a tag..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAddTag()}
                  data-testid="input-tag"
                />
                <Button
                  onClick={handleAddTag}
                  variant="outline"
                  data-testid="button-add-tag"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-2">
                    {tag}
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-destructive"
                      onClick={() => handleRemoveTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
              <div>
                <CardTitle>Solution Steps (Optional)</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Break down the solution into clear steps for students
                </p>
              </div>
              <Button
                onClick={handleAddStep}
                variant="outline"
                size="sm"
                className="gap-2 shrink-0"
                data-testid="button-add-step"
              >
                <Plus className="h-4 w-4" />
                Add Step
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {solutionSteps.map((step, index) => (
                <div key={index} className="flex gap-2">
                  <div className="flex items-center justify-center w-8 h-10 text-sm font-medium text-muted-foreground shrink-0">
                    {index + 1}.
                  </div>
                  <Input
                    placeholder={`Step ${index + 1}`}
                    value={step}
                    onChange={(e) => handleUpdateStep(index, e.target.value)}
                    className="font-mono"
                    data-testid={`input-step-${index}`}
                  />
                  {solutionSteps.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveStep(index)}
                      data-testid={`button-remove-step-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-2">
            {(!title || !story || !answerExpression) && (
              <p className="text-sm text-muted-foreground text-center">
                Please fill in all required fields: Title, Story, and Answer
                Expression
              </p>
            )}
            <Button
              size="lg"
              className="w-full gap-2"
              onClick={handleSubmit}
              disabled={
                !title || !story || !answerExpression || createProblem.isPending
              }
              data-testid="button-create-problem"
            >
              <Save className="h-4 w-4" />
              {createProblem.isPending ? "Creating..." : "Create Problem"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
