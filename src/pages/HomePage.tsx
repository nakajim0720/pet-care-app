import type { FC } from 'react';
import { BlendSlider } from '../components/home/BlendSlider';
import { CalorieDashboard } from '../components/home/CalorieDashboard';
import { MealQuickAction } from '../components/home/MealQuickAction';
import type {
  FeedingCalculationResult,
  MealType,
  PetFood,
  PetMeal,
  PetProfile,
} from '../types/pet';

interface HomePageProps {
  summary: FeedingCalculationResult;
  profile: PetProfile;
  treats: PetFood[];
  todayMeals: PetMeal[];
  onGoToFood: () => void;
  onChangeFoodRatio: (foodId: string, newRatio: number) => Promise<void>;
  onRecordMeal: (params: {
    mealType: MealType;
    foodName: string;
    grams: number;
    kcal: number;
  }) => Promise<void>;
  onDeleteMeal: (mealId: string) => Promise<void>;
}

export const HomePage: FC<HomePageProps> = ({
  summary,
  profile,
  treats,
  todayMeals,
  onGoToFood,
  onChangeFoodRatio,
  onRecordMeal,
  onDeleteMeal,
}) => {
  return (
    <div className="space-y-4">
      <CalorieDashboard
        summary={summary}
        profile={profile}
        onGoToFood={onGoToFood}
      />

      <BlendSlider
        allocations={summary.allocations}
        onChangeFoodRatio={onChangeFoodRatio}
      />

      <MealQuickAction
        profile={profile}
        summary={summary}
        treats={treats}
        todayMeals={todayMeals}
        onGoToFood={onGoToFood}
        onRecordMeal={onRecordMeal}
        onDeleteMeal={onDeleteMeal}
      />
    </div>
  );
};