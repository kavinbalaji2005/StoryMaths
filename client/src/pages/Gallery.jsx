import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import ProblemCard from "@/components/ProblemCard";
import FilterSidebar from "@/components/FilterSidebar";
import { ProblemGridSkeleton } from "@/components/LoadingSkeleton";
import { ErrorDisplay, EmptyState } from "@/components/ErrorDisplay";
import { useProblems } from "@/hooks/useProblems";
import { useAuth } from "@/hooks/useAuth";

export default function Gallery() {
  const { isTeacher } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedTags, setSelectedTags] = useState([]);

  // Fetch problems from API with filters
  const { data, isLoading, error, refetch } = useProblems({
    q: searchQuery || undefined,
    difficulty: selectedDifficulty !== "all" ? selectedDifficulty : undefined,
    tag: selectedTags[0] || undefined,
    limit: 50,
  });

  const handleTagToggle = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleClearFilters = () => {
    setSelectedDifficulty("all");
    setSelectedTags([]);
    setSearchQuery("");
  };

  const problems = data?.problems || [];

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-serif font-bold text-3xl sm:text-4xl mb-4">
            Problem Gallery
          </h1>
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
            {isLoading ? (
              <ProblemGridSkeleton count={6} />
            ) : error ? (
              <ErrorDisplay
                title="Failed to load problems"
                message={
                  error.message || "Could not fetch problems from the server."
                }
                onRetry={refetch}
              />
            ) : problems.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {problems.map((problem) => (
                  <ProblemCard
                    key={problem._id}
                    {...problem}
                    isTeacher={isTeacher}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="text-8xl mb-6 opacity-60">🔍</div>
                <h3 className="font-serif font-semibold text-xl mb-2">
                  No problems found
                </h3>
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
