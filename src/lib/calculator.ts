import type {
  FeedingCalculationResult,
  FoodAllocationItem,
  PetFood,
  PetMeal,
  PetProfile,
} from '../types/pet';

export const getKcalPerGram = (food: PetFood | null): number => {
  if (!food || food.baseGrams <= 0 || food.baseKcal <= 0) {
    return 0;
  }
  return food.baseKcal / food.baseGrams;
};

export const calculateFoodKcal = (food: PetFood, grams: number): number => {
  const perGram = getKcalPerGram(food);
  return Math.round(perGram * grams * 10) / 10;
};

export const calculateFeedingSummary = (params: {
  latestWeightKg: number;
  profile: PetProfile;
  activeMainFoods: PetFood[];
  todayMeals: PetMeal[];
}): FeedingCalculationResult => {
  const { latestWeightKg, profile, activeMainFoods, todayMeals } = params;

  const safeWeight = latestWeightKg > 0 ? latestWeightKg : 3.0;
  const rerKcal = 70 * Math.pow(safeWeight, 0.75);
  const derKcal = rerKcal * profile.activityFactor;

  const treatLimitKcal = derKcal * (profile.treatLimitPercent / 100);

  let todayTreatKcal = 0;
  let todayMainKcal = 0;
  let completedMainMeals = 0;

  for (const meal of todayMeals) {
    if (meal.mealType === 'treat') {
      todayTreatKcal += meal.kcal;
    } else {
      todayMainKcal += meal.kcal;
      completedMainMeals += 1;
    }
  }

  const todayTotalKcal = todayTreatKcal + todayMainKcal;
  const isTreatOverLimit = todayTreatKcal > treatLimitKcal + 0.5;
  const treatOverKcal = Math.max(0, todayTreatKcal - treatLimitKcal);

  // DERからおやつ分を差し引いた1日の主食許容カロリー
  const allowedDailyMainKcal = Math.max(0, derKcal - todayTreatKcal);
  // さらに本日すでに食べた主食カロリーも差し引いた残り許容カロリー
  const remainingMainKcal = Math.max(0, allowedDailyMainKcal - todayMainKcal);

  const validFoods = activeMainFoods.filter((f) => getKcalPerGram(f) > 0);
  const totalWeightRatio = validFoods.reduce(
    (sum, f) => sum + (f.blendRatio > 0 ? f.blendRatio : 1),
    0
  );

  const mealsPerDay = profile.mealsPerDay;
  const remainingMealsCount = Math.max(1, mealsPerDay - completedMainMeals);

  const allocations: FoodAllocationItem[] = validFoods.map((food) => {
    const rawRatio = food.blendRatio > 0 ? food.blendRatio : 1;
    const share = totalWeightRatio > 0 ? rawRatio / totalWeightRatio : 1;
    const kcalPerGram = getKcalPerGram(food);

    const dailyGramsRaw = (allowedDailyMainKcal * share) / kcalPerGram;
    const perMealGramsRaw = dailyGramsRaw / mealsPerDay;
    const nextMealGramsRaw =
      (remainingMainKcal * share) / kcalPerGram / remainingMealsCount;

    const dailyCups =
      food.gramsPerCup && food.gramsPerCup > 0
        ? Math.round((dailyGramsRaw / food.gramsPerCup) * 10) / 10
        : null;

    return {
      food,
      normalizedPercent: Math.round(share * 1000) / 10,
      dailyGrams: Math.round(dailyGramsRaw * 10) / 10,
      dailyCups,
      perMealGrams: Math.round(perMealGramsRaw * 10) / 10,
      nextMealGrams: Math.round(nextMealGramsRaw * 10) / 10,
    };
  });

  const dailyTotalGrams =
    Math.round(allocations.reduce((s, a) => s + a.dailyGrams, 0) * 10) / 10;
  const perMealTotalGrams =
    Math.round(allocations.reduce((s, a) => s + a.perMealGrams, 0) * 10) / 10;
  const nextMealTotalGrams =
    Math.round(allocations.reduce((s, a) => s + a.nextMealGrams, 0) * 10) / 10;

  return {
    latestWeightKg: safeWeight,
    rerKcal: Math.round(rerKcal),
    derKcal: Math.round(derKcal),
    treatLimitKcal: Math.round(treatLimitKcal),
    todayTreatKcal: Math.round(todayTreatKcal),
    todayMainKcal: Math.round(todayMainKcal),
    todayTotalKcal: Math.round(todayTotalKcal),
    isTreatOverLimit,
    treatOverKcal: Math.round(treatOverKcal),
    remainingMainKcal: Math.round(remainingMainKcal),
    allocations,
    dailyTotalGrams,
    perMealTotalGrams,
    remainingMealsCount,
    nextMealTotalGrams,
  };
};