import type {
  FeedingCalculationResult,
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
  primaryFood: PetFood | null;
  secondaryFood: PetFood | null;
  todayMeals: PetMeal[];
}): FeedingCalculationResult => {
  const { latestWeightKg, profile, primaryFood, secondaryFood, todayMeals } =
    params;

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

  const primaryKcalPerGram = getKcalPerGram(primaryFood);
  const secondaryKcalPerGram = getKcalPerGram(secondaryFood);

  const hasValidBlend =
    primaryFood !== null &&
    secondaryFood !== null &&
    primaryKcalPerGram > 0 &&
    secondaryKcalPerGram > 0 &&
    primaryFood.blendRatio < 100;

  const primaryRatio = hasValidBlend
    ? Math.min(100, Math.max(10, primaryFood.blendRatio)) / 100
    : 1;
  const secondaryRatio = hasValidBlend ? 1 - primaryRatio : 0;

  let dailyPrimaryGrams = 0;
  let dailySecondaryGrams = 0;

  if (primaryKcalPerGram > 0) {
    dailyPrimaryGrams = (allowedDailyMainKcal * primaryRatio) / primaryKcalPerGram;
  }
  if (hasValidBlend && secondaryKcalPerGram > 0) {
    dailySecondaryGrams =
      (allowedDailyMainKcal * secondaryRatio) / secondaryKcalPerGram;
  }

  const dailyTotalGrams = dailyPrimaryGrams + dailySecondaryGrams;

  const dailyPrimaryCups =
    primaryFood && primaryFood.gramsPerCup && primaryFood.gramsPerCup > 0
      ? Math.round((dailyPrimaryGrams / primaryFood.gramsPerCup) * 10) / 10
      : null;

  const dailySecondaryCups =
    hasValidBlend &&
    secondaryFood &&
    secondaryFood.gramsPerCup &&
    secondaryFood.gramsPerCup > 0
      ? Math.round((dailySecondaryGrams / secondaryFood.gramsPerCup) * 10) / 10
      : null;

  const mealsPerDay = profile.mealsPerDay;
  const perMealPrimaryGrams = dailyPrimaryGrams / mealsPerDay;
  const perMealSecondaryGrams = dailySecondaryGrams / mealsPerDay;
  const perMealTotalGrams = dailyTotalGrams / mealsPerDay;

  const remainingMealsCount = Math.max(1, mealsPerDay - completedMainMeals);

  let nextMealPrimaryGrams = 0;
  let nextMealSecondaryGrams = 0;

  if (primaryKcalPerGram > 0) {
    nextMealPrimaryGrams =
      (remainingMainKcal * primaryRatio) /
      primaryKcalPerGram /
      remainingMealsCount;
  }
  if (hasValidBlend && secondaryKcalPerGram > 0) {
    nextMealSecondaryGrams =
      (remainingMainKcal * secondaryRatio) /
      secondaryKcalPerGram /
      remainingMealsCount;
  }

  const nextMealTotalGrams = nextMealPrimaryGrams + nextMealSecondaryGrams;

  const effectiveKcalPerGram =
    dailyTotalGrams > 0 ? allowedDailyMainKcal / dailyTotalGrams : primaryKcalPerGram;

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
    dailyPrimaryGrams: Math.round(dailyPrimaryGrams * 10) / 10,
    dailySecondaryGrams: Math.round(dailySecondaryGrams * 10) / 10,
    dailyTotalGrams: Math.round(dailyTotalGrams * 10) / 10,
    dailyPrimaryCups,
    dailySecondaryCups,
    perMealPrimaryGrams: Math.round(perMealPrimaryGrams * 10) / 10,
    perMealSecondaryGrams: Math.round(perMealSecondaryGrams * 10) / 10,
    perMealTotalGrams: Math.round(perMealTotalGrams * 10) / 10,
    remainingMealsCount,
    nextMealPrimaryGrams: Math.round(nextMealPrimaryGrams * 10) / 10,
    nextMealSecondaryGrams: Math.round(nextMealSecondaryGrams * 10) / 10,
    nextMealTotalGrams: Math.round(nextMealTotalGrams * 10) / 10,
    effectiveKcalPerGram: Math.round(effectiveKcalPerGram * 100) / 100,
  };
};