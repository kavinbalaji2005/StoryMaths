import ProblemCard from '../ProblemCard';
import { Router } from 'wouter';
import applesImage from '@assets/generated_images/Apples_in_basket_illustration_1dfd91cd.png';

export default function ProblemCardExample() {
  return (
    <Router>
      <div className="p-6 max-w-sm">
        <ProblemCard
          id="1"
          title="Apples and Baskets"
          story="Ravi has 3 baskets with 4 apples each. How many apples in total?"
          image={applesImage}
          difficulty="easy"
          tags={["arithmetic", "multiplication"]}
        />
      </div>
    </Router>
  );
}
