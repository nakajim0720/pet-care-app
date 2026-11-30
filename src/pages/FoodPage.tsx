import type { FC } from 'react';
import { FoodForm } from '../components/food/FoodForm';
import { FoodList } from '../components/food/FoodList';
import type { FoodCategory, PetFood } from '../types/pet';

interface FoodPageProps {
  foods: PetFood[];
  onAddFood: (params: {
    category: FoodCategory;
    name: string;
    baseGrams: number;
    baseKcal: number;
    gramsPerCup: number | null;
  }) => Promise<void>;
  onToggleActiveMain: (foodId: string) => Promise<void>;
  onChangeBlendRatio: (foodId: string, ratio: number) => Promise<void>;
  onDeleteFood: (foodId: string) => Promise<void>;
}

export const FoodPage: FC<FoodPageProps> = ({
  foods,
  onAddFood,
  onToggleActiveMain,
  onChangeBlendRatio,
  onDeleteFood,
}) => {
  return (
    <div className="space-y-4">
      <FoodForm onAddFood={onAddFood} />
      <FoodList
        foods={foods}
        onToggleActiveMain={onToggleActiveMain}
        onChangeBlendRatio={onChangeBlendRatio}
        onDeleteFood={onDeleteFood}
      />
    </div>
  );
};