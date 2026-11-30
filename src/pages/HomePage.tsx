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
  primaryFood: PetFood | null;
  secondaryFood: PetFood | null;
  treats: PetFood[];
  todayMeals: PetMeal[];
  onGoToFood: () => void;
  onChangeBlendRatio: (ratio: number) => Promise<void>;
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
  primaryFood,
  secondaryFood,
  treats,
  todayMeals,
  onGoToFood,
  onChangeBlendRatio,
  onRecordMeal,
  onDeleteMeal,
}) => {
  return (
    <div className="space-y-4">
      <CalorieDashboard
        summary={summary}
        profile={profile}
        primaryFood={primaryFood}
        secondaryFood={secondaryFood}
        onGoToFood={onGoToFood}
      />

      <BlendSlider
        primaryFood={primaryFood}
        secondaryFood={secondaryFood}
        onChangeBlendRatio={onChangeBlendRatio}
      />

      <MealQuickAction
        profile={profile}
        summary={summary}
        primaryFood={primaryFood}
        secondaryFood={secondaryFood}
        treats={treats}
        todayMeals={todayMeals}
        onRecordMeal={onRecordMeal}
        onDeleteMeal={onDeleteMeal}
      />
    </div>
  );
};