import FilterSidebar from '../FilterSidebar';
import { useState } from 'react';

export default function FilterSidebarExample() {
  const [difficulty, setDifficulty] = useState('all');
  const [tags, setTags] = useState<string[]>([]);

  const handleTagToggle = (tag: string) => {
    setTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleClearFilters = () => {
    setDifficulty('all');
    setTags([]);
  };

  return (
    <div className="p-6 max-w-xs">
      <FilterSidebar
        selectedDifficulty={difficulty}
        onDifficultyChange={setDifficulty}
        selectedTags={tags}
        onTagToggle={handleTagToggle}
        onClearFilters={handleClearFilters}
      />
    </div>
  );
}
