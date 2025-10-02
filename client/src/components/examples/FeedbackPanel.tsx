import FeedbackPanel from '../FeedbackPanel';

export default function FeedbackPanelExample() {
  return (
    <div className="p-6 max-w-2xl space-y-4">
      <FeedbackPanel
        isCorrect={true}
        feedback="Great job! You correctly calculated 3 × 4 = 12"
        explanationSteps={[
          "Multiply baskets by apples per basket: 3 * 4",
          "3 * 4 = 12",
          "There are 12 apples in total"
        ]}
        score={1}
      />
      <FeedbackPanel
        isCorrect={false}
        feedback="The answer should be 12. Let's see how to solve it:"
        explanationSteps={[
          "Start with 3 baskets",
          "Each basket has 4 apples",
          "Multiply: 3 * 4 = 12"
        ]}
        score={0}
      />
    </div>
  );
}
