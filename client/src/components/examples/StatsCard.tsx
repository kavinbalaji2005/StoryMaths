import StatsCard from '../StatsCard';
import { CheckCircle2, XCircle, Clock, Target } from 'lucide-react';

export default function StatsCardExample() {
  return (
    <div className="p-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        title="Total Problems"
        value={125}
        icon={Target}
      />
      <StatsCard
        title="Solved"
        value={48}
        icon={CheckCircle2}
        trend={{ value: 12, isPositive: true }}
      />
      <StatsCard
        title="Accuracy"
        value="85%"
        icon={Target}
        trend={{ value: 5, isPositive: true }}
      />
      <StatsCard
        title="Avg Time"
        value="2.5m"
        icon={Clock}
        trend={{ value: 8, isPositive: false }}
      />
    </div>
  );
}
