import type { FC } from 'react';
import { FoodForm } from '../components/food/FoodForm';
import { FoodList } from '../components/food/FoodList';
import type { BlendMode, FoodCategory, PetFood } from '../types/pet';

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
  onUpdateBlendConfig: (
    foodId: string,
    config: {
      blendMode?: BlendMode;
      blendRatio?: number;
      fixedDailyGrams?: number;
      usualPerMealGrams?: number | null;
    }
  ) => Promise<void>;
  onDeleteFood: (foodId: string) => Promise<void>;
}

export const FoodPage: FC<FoodPageProps> = ({
  foods,
  onAddFood,
  onToggleActiveMain,
  onUpdateBlendConfig,
  onDeleteFood,
}) => {
  return (
    <div className="space-y-4">
      <FoodForm onAddFood={onAddFood} />
      <FoodList
        foods={foods}
        onToggleActiveMain={onToggleActiveMain}
        onUpdateBlendConfig={onUpdateBlendConfig}
        onDeleteFood={onDeleteFood}
      />
    </div>
  );
};