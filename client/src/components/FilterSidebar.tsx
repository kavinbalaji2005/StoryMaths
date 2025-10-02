import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface FilterSidebarProps {
  selectedDifficulty: string;
  onDifficultyChange: (value: string) => void;
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  onClearFilters: () => void;
}

const difficulties = ["all", "easy", "medium", "hard"];
const availableTags = [
  "arithmetic",
  "multiplication",
  "division",
  "fractions",
  "algebra",
  "geometry",
  "word-problems",
];

export default function FilterSidebar({
  selectedDifficulty,
  onDifficultyChange,
  selectedTags,
  onTagToggle,
  onClearFilters,
}: FilterSidebarProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <CardTitle className="text-lg">Filters</CardTitle>
        {(selectedDifficulty !== "all" || selectedTags.length > 0) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="gap-2"
            data-testid="button-clear-filters"
          >
            <X className="h-3 w-3" />
            Clear
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label className="text-sm font-semibold uppercase tracking-wide">Difficulty</Label>
          <RadioGroup value={selectedDifficulty} onValueChange={onDifficultyChange}>
            {difficulties.map((difficulty) => (
              <div key={difficulty} className="flex items-center space-x-2">
                <RadioGroupItem
                  value={difficulty}
                  id={`difficulty-${difficulty}`}
                  data-testid={`radio-difficulty-${difficulty}`}
                />
                <Label
                  htmlFor={`difficulty-${difficulty}`}
                  className="capitalize cursor-pointer text-sm font-normal"
                >
                  {difficulty}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-semibold uppercase tracking-wide">Topics</Label>
          <div className="space-y-2">
            {availableTags.map((tag) => (
              <div key={tag} className="flex items-center space-x-2">
                <Checkbox
                  id={`tag-${tag}`}
                  checked={selectedTags.includes(tag)}
                  onCheckedChange={() => onTagToggle(tag)}
                  data-testid={`checkbox-tag-${tag}`}
                />
                <Label
                  htmlFor={`tag-${tag}`}
                  className="capitalize cursor-pointer text-sm font-normal"
                >
                  {tag.replace("-", " ")}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
