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
import { Plus, X, Upload, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Create() {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [answerExpression, setAnswerExpression] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [solutionSteps, setSolutionSteps] = useState<string[]>([""]);

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleAddStep = () => {
    setSolutionSteps([...solutionSteps, ""]);
  };

  const handleUpdateStep = (index: number, value: string) => {
    const newSteps = [...solutionSteps];
    newSteps[index] = value;
    setSolutionSteps(newSteps);
  };

  const handleRemoveStep = (index: number) => {
    if (solutionSteps.length > 1) {
      setSolutionSteps(solutionSteps.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = () => {
    console.log("Creating problem:", {
      title,
      story,
      answerExpression,
      difficulty,
      tags,
      solutionSteps: solutionSteps.filter((s) => s.trim()),
    });

    toast({
      title: "Problem created!",
      description: "Your math problem has been successfully created.",
    });

    setTitle("");
    setStory("");
    setAnswerExpression("");
    setDifficulty("easy");
    setTags([]);
    setSolutionSteps([""]);
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-serif font-bold text-3xl sm:text-4xl mb-4">Create Problem</h1>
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
                  placeholder="Write an engaging story that presents the math problem..."
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  rows={6}
                  data-testid="textarea-story"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger id="difficulty" data-testid="select-difficulty">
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
                    placeholder="e.g., 3 * 4"
                    value={answerExpression}
                    onChange={(e) => setAnswerExpression(e.target.value)}
                    className="font-mono"
                    data-testid="input-answer-expression"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Image/Animation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover-elevate cursor-pointer">
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-2">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG, SVG or Lottie JSON (max. 5MB)
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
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
                <Button onClick={handleAddTag} variant="outline" data-testid="button-add-tag">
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
              <CardTitle>Solution Steps</CardTitle>
              <Button onClick={handleAddStep} variant="outline" size="sm" className="gap-2" data-testid="button-add-step">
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

          <Button
            size="lg"
            className="w-full gap-2"
            onClick={handleSubmit}
            disabled={!title || !story || !answerExpression}
            data-testid="button-create-problem"
          >
            <Save className="h-4 w-4" />
            Create Problem
          </Button>
        </div>
      </div>
    </div>
  );
}
