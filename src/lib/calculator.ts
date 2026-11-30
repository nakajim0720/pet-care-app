import type {
  BlendMode,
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

  const allowedDailyMainKcal = Math.max(0, derKcal - todayTreatKcal);
  const remainingMainKcal = Math.max(0, allowedDailyMainKcal - todayMainKcal);

  const validFoods = activeMainFoods.filter((f) => getKcalPerGram(f) > 0);
  const mealsPerDay = profile.mealsPerDay;
  const remainingMealsCount = Math.max(1, mealsPerDay - completedMainMeals);

  let fixedDailyKcalTotal = 0;
  for (const food of validFoods) {
    const mode: BlendMode = food.blendMode ?? 'ratio';
    if (mode === 'fixed_grams') {
      const fixedG = Math.max(0, food.fixedDailyGrams ?? 0);
      fixedDailyKcalTotal += fixedG * getKcalPerGram(food);
    }
  }

  const variableDailyKcalPool = Math.max(
    0,
    allowedDailyMainKcal - fixedDailyKcalTotal
  );
  const ratioFoods = validFoods.filter(
    (f) => (f.blendMode ?? 'ratio') === 'ratio'
  );
  const totalWeightRatio = ratioFoods.reduce(
    (sum, f) => sum + (f.blendRatio > 0 ? f.blendRatio : 1),
    0
  );

  const rawEntries = validFoods.map((food) => {
    const mode: BlendMode = food.blendMode ?? 'ratio';
    const kcalPerGram = getKcalPerGram(food);

    let dailyGramsRaw = 0;
    if (mode === 'fixed_grams') {
      dailyGramsRaw = Math.max(0, food.fixedDailyGrams ?? 0);
    } else {
      const rawRatio = food.blendRatio > 0 ? food.blendRatio : 1;
      const share = totalWeightRatio > 0 ? rawRatio / totalWeightRatio : 1;
      dailyGramsRaw = (variableDailyKcalPool * share) / kcalPerGram;
    }

    const dailyKcalRaw = dailyGramsRaw * kcalPerGram;
    return {
      food,
      mode,
      dailyGramsRaw,
      dailyKcalRaw,
    };
  });

  const actualPlannedMainKcal = rawEntries.reduce(
    (sum, e) => sum + e.dailyKcalRaw,
    0
  );
  const remainingScale =
    actualPlannedMainKcal > 0
      ? Math.min(1, remainingMainKcal / actualPlannedMainKcal)
      : 0;

  let hasCustomUsualGrams = false;

  const allocations: FoodAllocationItem[] = rawEntries.map((entry) => {
    const { food, mode, dailyGramsRaw, dailyKcalRaw } = entry;
    const perMealGramsRaw = dailyGramsRaw / mealsPerDay;
    const nextMealGramsRaw =
      (dailyGramsRaw * remainingScale) / remainingMealsCount;

    const hasUsual =
      food.usualPerMealGrams !== undefined &&
      food.usualPerMealGrams !== null &&
      food.usualPerMealGrams >= 0;

    if (hasUsual) {
      hasCustomUsualGrams = true;
    }

    const usualMealGramsRaw = hasUsual
      ? Number(food.usualPerMealGrams)
      : perMealGramsRaw;

    const dailyCups =
      food.gramsPerCup && food.gramsPerCup > 0
        ? Math.round((dailyGramsRaw / food.gramsPerCup) * 10) / 10
        : null;

    const normalizedPercent =
      actualPlannedMainKcal > 0
        ? Math.round((dailyKcalRaw / actualPlannedMainKcal) * 1000) / 10
        : 0;

    return {
      food,
      mode,
      normalizedPercent,
      dailyGrams: Math.round(dailyGramsRaw * 10) / 10,
      dailyCups,
      perMealGrams: Math.round(perMealGramsRaw * 10) / 10,
      nextMealGrams: Math.round(nextMealGramsRaw * 10) / 10,
      usualMealGrams: Math.round(usualMealGramsRaw * 10) / 10,
    };
  });

  const dailyTotalGrams =
    Math.round(allocations.reduce((s, a) => s + a.dailyGrams, 0) * 10) / 10;
  const perMealTotalGrams =
    Math.round(allocations.reduce((s, a) => s + a.perMealGrams, 0) * 10) / 10;
  const nextMealTotalGrams =
    Math.round(allocations.reduce((s, a) => s + a.nextMealGrams, 0) * 10) / 10;
  const usualMealTotalGrams =
    Math.round(allocations.reduce((s, a) => s + a.usualMealGrams, 0) * 10) / 10;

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
    usualMealTotalGrams,
    hasCustomUsualGrams,
  };
};