import type { FC } from 'react';
import { WeightChart } from '../components/weight/WeightChart';
import { WeightRecorder } from '../components/weight/WeightRecorder';
import type { PetWeight } from '../types/pet';

interface WeightPageProps {
  weights: PetWeight[];
  targetWeightKg: number | null;
  onAddWeight: (params: {
    dateJst: string;
    weightKg: number;
    memo: string;
  }) => Promise<void>;
  onDeleteWeight: (id: string) => Promise<void>;
}

export const WeightPage: FC<WeightPageProps> = ({
  weights,
  targetWeightKg,
  onAddWeight,
  onDeleteWeight,
}) => {
  const latestWeightKg = weights.length > 0 ? weights[0].weightKg : null;

  return (
    <div className="space-y-4">
      <WeightRecorder
        latestWeightKg={latestWeightKg}
        onAddWeight={onAddWeight}
      />
      <WeightChart
        weights={weights}
        targetWeightKg={targetWeightKg}
        onDeleteWeight={onDeleteWeight}
      />
    </div>
  );
};