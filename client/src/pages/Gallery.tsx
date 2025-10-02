import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import ProblemCard from "@/components/ProblemCard";
import FilterSidebar from "@/components/FilterSidebar";
import applesImage from "@assets/generated_images/Apples_in_basket_illustration_1dfd91cd.png";
import pizzaImage from "@assets/generated_images/Pizza_fractions_illustration_dbe9367d.png";
import carsImage from "@assets/generated_images/Toy_cars_math_illustration_28ec80ea.png";
import balloonsImage from "@assets/generated_images/Balloons_counting_illustration_efc2832e.png";
import emptyStateImage from "@assets/generated_images/Empty_state_no_results_0e17454b.png";

const allProblems = [
  {
    id: "1",
    title: "Apples and Baskets",
    story: "Ravi has 3 baskets with 4 apples each. How many apples in total?",
    image: applesImage,
    difficulty: "easy" as const,
    tags: ["arithmetic", "multiplication"],
  },
  {
    id: "2",
    title: "Pizza Party",
    story: "A pizza is cut into 8 equal slices. If Sarah eats 3 slices, what fraction did she eat?",
    image: pizzaImage,
    difficulty: "medium" as const,
    tags: ["fractions", "division"],
  },
  {
    id: "3",
    title: "Toy Car Collection",
    story: "Mike has 5 rows of toy cars with 7 cars in each row. How many cars does he have?",
    image: carsImage,
    difficulty: "easy" as const,
    tags: ["multiplication", "word-problems"],
  },
  {
    id: "4",
    title: "Balloon Groups",
    story: "There are 4 groups of balloons. Each group has 6 balloons. How many balloons are there?",
    image: balloonsImage,
    difficulty: "easy" as const,
    tags: ["arithmetic", "multiplication"],
  },
  {
    id: "5",
    title: "Advanced Pizza Math",
    story: "If 3 pizzas are shared equally among 8 people, what fraction does each person get?",
    image: pizzaImage,
    difficulty: "hard" as const,
    tags: ["fractions", "division", "algebra"],
  },
  {
    id: "6",
    title: "Apple Distribution",
    story: "If 24 apples are divided equally into 6 baskets, how many apples per basket?",
    image: applesImage,
    difficulty: "medium" as const,
    tags: ["division", "word-problems"],
  },
];

export default function Gallery() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleClearFilters = () => {
    setSelectedDifficulty("all");
    setSelectedTags([]);
    setSearchQuery("");
  };

  const filteredProblems = allProblems.filter((problem) => {
    const matchesSearch =
      problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      problem.story.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty =
      selectedDifficulty === "all" || problem.difficulty === selectedDifficulty;
    const matchesTags =
      selectedTags.length === 0 || selectedTags.some((tag) => problem.tags.includes(tag));
    return matchesSearch && matchesDifficulty && matchesTags;
  });

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-serif font-bold text-3xl sm:text-4xl mb-4">Problem Gallery</h1>
          <p className="text-muted-foreground text-lg">
            Explore our collection of interactive math problems
          </p>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search problems..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-12"
            data-testid="input-search"
          />
        </div>

        <div className="grid lg:grid-cols-[280px_1fr] gap-8">
          <aside className="lg:sticky lg:top-24 h-fit">
            <FilterSidebar
              selectedDifficulty={selectedDifficulty}
              onDifficultyChange={setSelectedDifficulty}
              selectedTags={selectedTags}
              onTagToggle={handleTagToggle}
              onClearFilters={handleClearFilters}
            />
          </aside>

          <div>
            {filteredProblems.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {filteredProblems.map((problem) => (
                  <ProblemCard key={problem.id} {...problem} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <img
                  src={emptyStateImage}
                  alt="No problems found"
                  className="w-64 h-64 object-contain mb-6 opacity-80"
                />
                <h3 className="font-serif font-semibold text-xl mb-2">No problems found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your filters or search query
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
