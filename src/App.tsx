import { useEffect, useMemo, useState, type FC } from 'react';
import { onAuthStateChanged, signInAnonymously, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { BottomNav } from './components/layout/BottomNav';
import { Header } from './components/layout/Header';
import { sha256Hex } from './lib/authCrypto';
import { calculateFeedingSummary } from './lib/calculator';
import { getNowTimeJst, getTodayJst } from './lib/dateUtils';
import {
  auth,
  db,
  INITIAL_PASSPHRASE,
  initAuthPersistence,
} from './lib/firebase';
import { AuthGatePage } from './pages/AuthGatePage';
import { FoodPage } from './pages/FoodPage';
import { HomePage } from './pages/HomePage';
import { SettingsPage } from './pages/SettingsPage';
import { WeightPage } from './pages/WeightPage';
import type {
  BlendMode,
  FoodCategory,
  MealType,
  NavTab,
  PetFood,
  PetMeal,
  PetMember,
  PetProfile,
  PetWeight,
} from './types/pet';

const DEFAULT_PROFILE: PetProfile = {
  name: '愛犬',
  breed: '',
  birthDate: '',
  isNeutered: true,
  activityFactor: 1.6,
  targetWeightKg: null,
  treatLimitPercent: 10,
  mealsPerDay: 2,
  updatedAtMs: Date.now(),
};

export const App: FC = () => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [currentMember, setCurrentMember] = useState<PetMember | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [profile, setProfile] = useState<PetProfile>(DEFAULT_PROFILE);
  const [members, setMembers] = useState<PetMember[]>([]);
  const [foods, setFoods] = useState<PetFood[]>([]);
  const [weights, setWeights] = useState<PetWeight[]>([]);
  const [todayMeals, setTodayMeals] = useState<PetMeal[]>([]);

  // 1. 永続化初期化 & Auth状態監視
  useEffect(() => {
    let unsubscribeAuth: (() => void) | undefined;

    const setup = async (): Promise<void> => {
      await initAuthPersistence();
      unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
        setFirebaseUser(user);
        if (!user) {
          setCurrentMember(null);
          setAuthChecking(false);
          return;
        }
        try {
          const memberSnap = await getDoc(doc(db, 'pet_members', user.uid));
          if (memberSnap.exists()) {
            const data = memberSnap.data() as PetMember;
            setCurrentMember(data);
            void updateDoc(doc(db, 'pet_members', user.uid), {
              lastAccessAtMs: Date.now(),
            });
          } else {
            setCurrentMember(null);
          }
        } catch {
          setCurrentMember(null);
        } finally {
          setAuthChecking(false);
        }
      });
    };

    void setup();
    return () => {
      if (unsubscribeAuth) {
        unsubscribeAuth();
      }
    };
  }, []);

  // 2. 認証済みメンバー確立後のFirestoreリアルタイム購読
  useEffect(() => {
    if (!currentMember) {
      return;
    }

    const unsubProfile = onSnapshot(doc(db, 'pet_profiles', 'main'), (snap) => {
      if (snap.exists()) {
        setProfile(snap.data() as PetProfile);
      }
    });

    const unsubMembers = onSnapshot(
      query(collection(db, 'pet_members'), orderBy('createdAtMs', 'asc')),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as PetMember);
        setMembers(list);
        const self = list.find((m) => m.uid === currentMember.uid);
        if (!self) {
          setCurrentMember(null);
        } else if (
          self.displayName !== currentMember.displayName ||
          self.deviceLabel !== currentMember.deviceLabel
        ) {
          setCurrentMember(self);
        }
      }
    );

    const unsubFoods = onSnapshot(
      query(collection(db, 'pet_foods'), orderBy('createdAtMs', 'desc')),
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Omit<PetFood, 'id'>),
          id: d.id,
        }));
        setFoods(list);
      }
    );

    const unsubWeights = onSnapshot(
      query(collection(db, 'pet_weights'), orderBy('dateJst', 'desc')),
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Omit<PetWeight, 'id'>),
          id: d.id,
        }));
        list.sort(
          (a, b) =>
            b.dateJst.localeCompare(a.dateJst) || b.createdAtMs - a.createdAtMs
        );
        setWeights(list);
      }
    );

    const todayJst = getTodayJst();
    const unsubMeals = onSnapshot(
      query(collection(db, 'pet_meals'), where('dateJst', '==', todayJst)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Omit<PetMeal, 'id'>),
          id: d.id,
        }));
        list.sort((a, b) => a.createdAtMs - b.createdAtMs);
        setTodayMeals(list);
      }
    );

    return () => {
      unsubProfile();
      unsubMembers();
      unsubFoods();
      unsubWeights();
      unsubMeals();
    };
  }, [currentMember]);

  // 初回合言葉認証 & メンバー登録ハンドラ（台数上限なし）
  const handleVerifyAndJoin = async (params: {
    passphrase: string;
    displayName: string;
  }): Promise<void> => {
    let user = firebaseUser;
    if (!user) {
      const cred = await signInAnonymously(auth);
      user = cred.user;
    }

    const inputHash = await sha256Hex(params.passphrase);
    const secRef = doc(db, 'pet_config', 'security');
    const secSnap = await getDoc(secRef);

    if (!secSnap.exists()) {
      if (!INITIAL_PASSPHRASE) {
        throw new Error('初期合言葉（VITE_INITIAL_PASSPHRASE）が未設定です。');
      }
      const initialHash = await sha256Hex(INITIAL_PASSPHRASE);
      if (inputHash !== initialHash) {
        throw new Error('合言葉が正しくありません。');
      }
      await setDoc(secRef, {
        passphraseHash: initialHash,
        updatedAtMs: Date.now(),
      });
    } else {
      const storedHash = String(secSnap.data().passphraseHash ?? '');
      if (inputHash !== storedHash) {
        throw new Error('合言葉が正しくありません。');
      }
    }

    const now = Date.now();
    const newMember: PetMember = {
      uid: user.uid,
      displayName: params.displayName,
      deviceLabel: '',
      createdAtMs: now,
      lastAccessAtMs: now,
    };

    await setDoc(doc(db, 'pet_members', user.uid), {
      ...newMember,
      passphraseHash: inputHash,
    });

    const profileSnap = await getDoc(doc(db, 'pet_profiles', 'main'));
    if (!profileSnap.exists()) {
      await setDoc(doc(db, 'pet_profiles', 'main'), DEFAULT_PROFILE);
    }

    setCurrentMember(newMember);
  };

  // 使用中の主食フード一覧
  const activeMainFoods = useMemo(
    () =>
      foods.filter(
        (f) => f.category === 'main' && (f.isPrimary || Boolean(f.isSecondary))
      ),
    [foods]
  );

  const treats = useMemo(
    () => foods.filter((f) => f.category === 'treat'),
    [foods]
  );

  const latestWeightKg = weights.length > 0 ? weights[0].weightKg : 3.5;

  const summary = useMemo(
    () =>
      calculateFeedingSummary({
        latestWeightKg,
        profile,
        activeMainFoods,
        todayMeals,
      }),
    [latestWeightKg, profile, activeMainFoods, todayMeals]
  );

  // データ操作ハンドラ群
  const handleRecordMeal = async (params: {
    mealType: MealType;
    foodName: string;
    grams: number;
    kcal: number;
  }): Promise<void> => {
    if (!currentMember) {
      return;
    }
    await addDoc(collection(db, 'pet_meals'), {
      dateJst: getTodayJst(),
      mealType: params.mealType,
      foodName: params.foodName,
      grams: params.grams,
      kcal: params.kcal,
      recordedBy: currentMember.displayName,
      recordedTimeJst: getNowTimeJst(),
      createdAtMs: Date.now(),
    });
  };

  const handleDeleteMeal = async (mealId: string): Promise<void> => {
    await deleteDoc(doc(db, 'pet_meals', mealId));
  };

  const handleAddWeight = async (params: {
    dateJst: string;
    weightKg: number;
    memo: string;
  }): Promise<void> => {
    if (!currentMember) {
      return;
    }
    await addDoc(collection(db, 'pet_weights'), {
      dateJst: params.dateJst,
      weightKg: params.weightKg,
      memo: params.memo,
      recordedBy: currentMember.displayName,
      createdAtMs: Date.now(),
    });
  };

  const handleDeleteWeight = async (id: string): Promise<void> => {
    await deleteDoc(doc(db, 'pet_weights', id));
  };

  const handleAddFood = async (params: {
    category: FoodCategory;
    name: string;
    baseGrams: number;
    baseKcal: number;
    gramsPerCup: number | null;
  }): Promise<void> => {
    await addDoc(collection(db, 'pet_foods'), {
      category: params.category,
      name: params.name,
      baseGrams: params.baseGrams,
      baseKcal: params.baseKcal,
      gramsPerCup: params.gramsPerCup,
      isPrimary: params.category === 'main',
      isSecondary: false,
      blendMode: 'ratio',
      blendRatio: 50,
      fixedDailyGrams: 30,
      usualPerMealGrams: null,
      createdAtMs: Date.now(),
    });
  };

  const handleToggleActiveMain = async (foodId: string): Promise<void> => {
    const target = foods.find((f) => f.id === foodId);
    if (!target) {
      return;
    }
    const nextActive = !(target.isPrimary || Boolean(target.isSecondary));
    await updateDoc(doc(db, 'pet_foods', foodId), {
      isPrimary: nextActive,
      isSecondary: false,
      blendMode: target.blendMode ?? 'ratio',
      blendRatio: target.blendRatio > 0 ? target.blendRatio : 50,
      fixedDailyGrams: target.fixedDailyGrams ?? 30,
      usualPerMealGrams: target.usualPerMealGrams ?? null,
    });
  };

  const handleUpdateBlendConfig = async (
    foodId: string,
    config: {
      blendMode?: BlendMode;
      blendRatio?: number;
      fixedDailyGrams?: number;
      usualPerMealGrams?: number | null;
    }
  ): Promise<void> => {
    const payload: Record<string, string | number | null> = {};
    if (config.blendMode !== undefined) {
      payload.blendMode = config.blendMode;
    }
    if (config.blendRatio !== undefined) {
      payload.blendRatio = config.blendRatio;
    }
    if (config.fixedDailyGrams !== undefined) {
      payload.fixedDailyGrams = config.fixedDailyGrams;
    }
    if (config.usualPerMealGrams !== undefined) {
      payload.usualPerMealGrams = config.usualPerMealGrams;
    }
    await updateDoc(doc(db, 'pet_foods', foodId), payload);
  };

  const handleChangeFoodRatio = async (
    foodId: string,
    newRatio: number
  ): Promise<void> => {
    await updateDoc(doc(db, 'pet_foods', foodId), {
      blendMode: 'ratio',
      blendRatio: newRatio,
    });
  };

  const handleDeleteFood = async (foodId: string): Promise<void> => {
    await deleteDoc(doc(db, 'pet_foods', foodId));
  };

  const handleSaveProfile = async (updated: PetProfile): Promise<void> => {
    await setDoc(doc(db, 'pet_profiles', 'main'), updated);
  };

  const handleUpdateSelfMember = async (params: {
    displayName: string;
    deviceLabel: string;
  }): Promise<void> => {
    if (!currentMember) {
      return;
    }
    await updateDoc(doc(db, 'pet_members', currentMember.uid), {
      displayName: params.displayName,
      deviceLabel: params.deviceLabel,
    });
  };

  const handleRemoveMember = async (uid: string): Promise<void> => {
    await deleteDoc(doc(db, 'pet_members', uid));
  };

  const handleUpdatePassphrase = async (
    newPassphrase: string
  ): Promise<void> => {
    const newHash = await sha256Hex(newPassphrase);
    await updateDoc(doc(db, 'pet_config', 'security'), {
      passphraseHash: newHash,
      updatedAtMs: Date.now(),
    });
  };

  if (authChecking) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-50">
        <p className="text-base font-bold text-slate-600">読み込み中...</p>
      </div>
    );
  }

  if (!currentMember) {
    return <AuthGatePage onVerifyAndJoin={handleVerifyAndJoin} />;
  }

  return (
    <div className="min-h-dvh bg-slate-50 pb-24">
      <Header
        petName={profile.name}
        birthDate={profile.birthDate}
        memberName={currentMember.displayName}
      />

      <main className="mx-auto max-w-xl px-4 pt-4">
        {activeTab === 'home' && (
          <HomePage
            summary={summary}
            profile={profile}
            treats={treats}
            todayMeals={todayMeals}
            onGoToFood={() => setActiveTab('food')}
            onChangeFoodRatio={handleChangeFoodRatio}
            onRecordMeal={handleRecordMeal}
            onDeleteMeal={handleDeleteMeal}
          />
        )}

        {activeTab === 'weight' && (
          <WeightPage
            weights={weights}
            targetWeightKg={profile.targetWeightKg}
            onAddWeight={handleAddWeight}
            onDeleteWeight={handleDeleteWeight}
          />
        )}

        {activeTab === 'food' && (
          <FoodPage
            foods={foods}
            onAddFood={handleAddFood}
            onToggleActiveMain={handleToggleActiveMain}
            onUpdateBlendConfig={handleUpdateBlendConfig}
            onDeleteFood={handleDeleteFood}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPage
            profile={profile}
            currentUid={currentMember.uid}
            members={members}
            onSaveProfile={handleSaveProfile}
            onRemoveMember={handleRemoveMember}
            onUpdateSelfMember={handleUpdateSelfMember}
            onUpdatePassphrase={handleUpdatePassphrase}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
};

export default App;