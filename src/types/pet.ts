export type NavTab = 'home' | 'weight' | 'food' | 'settings';

export type FoodCategory = 'main' | 'treat';

export type MealType = 'morning' | 'noon' | 'evening' | 'treat';

export type MealsPerDay = 2 | 3;

export type BlendMode = 'ratio' | 'fixed_grams';

export interface PetMember {
  uid: string;
  displayName: string;
  createdAtMs: number;
  lastAccessAtMs: number;
}

export interface PetProfile {
  name: string;
  breed: string;
  birthDate: string;
  isNeutered: boolean;
  activityFactor: number;
  targetWeightKg: number | null;
  treatLimitPercent: number;
  mealsPerDay: MealsPerDay;
  updatedAtMs: number;
}

export interface PetFood {
  id: string;
  category: FoodCategory;
  name: string;
  baseGrams: number;
  baseKcal: number;
  gramsPerCup: number | null;
  isPrimary: boolean;
  isSecondary?: boolean;
  blendMode?: BlendMode;
  blendRatio: number;
  fixedDailyGrams?: number;
  usualPerMealGrams?: number | null; // 普段1回あたりに与えている「いつもの量(g)」
  createdAtMs: number;
}

export interface PetWeight {
  id: string;
  dateJst: string;
  weightKg: number;
  memo: string;
  recordedBy: string;
  createdAtMs: number;
}

export interface PetMeal {
  id: string;
  dateJst: string;
  mealType: MealType;
  foodName: string;
  grams: number;
  kcal: number;
  recordedBy: string;
  recordedTimeJst: string;
  createdAtMs: number;
}

export interface FoodAllocationItem {
  food: PetFood;
  mode: BlendMode;
  normalizedPercent: number;
  dailyGrams: number;
  dailyCups: number | null;
  perMealGrams: number;
  nextMealGrams: number;
  usualMealGrams: number; // 設定済みの「いつもの1回量(g)」
}

export interface FeedingCalculationResult {
  latestWeightKg: number;
  rerKcal: number;
  derKcal: number;
  treatLimitKcal: number;
  todayTreatKcal: number;
  todayMainKcal: number;
  todayTotalKcal: number;
  isTreatOverLimit: boolean;
  treatOverKcal: number;
  remainingMainKcal: number;
  allocations: FoodAllocationItem[];
  dailyTotalGrams: number;
  perMealTotalGrams: number;
  remainingMealsCount: number;
  nextMealTotalGrams: number;
  usualMealTotalGrams: number; // 1回あたりの「いつもの量」合計(g)
  hasCustomUsualGrams: boolean; // 「いつもの量」が手動設定されているか
}

export const ACTIVITY_FACTOR_OPTIONS: ReadonlyArray<{
  value: number;
  label: string;
  description: string;
}> = [
  { value: 2.0, label: '子犬（成長期）', description: '係数 2.0' },
  { value: 1.8, label: '成犬（避妊・去勢なし）', description: '係数 1.8' },
  { value: 1.6, label: '成犬（避妊・去勢済み）', description: '係数 1.6・標準' },
  { value: 1.4, label: 'シニア・運動少なめ', description: '係数 1.4' },
  { value: 1.0, label: 'ダイエット（減量中）', description: '係数 1.0' },
];