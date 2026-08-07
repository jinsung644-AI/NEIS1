import React, { useState } from 'react';
import { MealItem, SchoolInfo } from '../types';
import { ALLERGY_MAP, formatKoreanDate } from '../utils/scheduleHelper';
import { Utensils, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Flame, Info, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';

interface MealViewProps {
  school: SchoolInfo;
  meals: MealItem[];
  isLoading: boolean;
}

export const MealView: React.FC<MealViewProps> = ({ school, meals, isLoading }) => {
  // Selected date state (defaults to today ISO string YYYY-MM-DD)
  const todayIso = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [showAllergyGuide, setShowAllergyGuide] = useState<boolean>(false);
  const [expandedInfoMealId, setExpandedInfoMealId] = useState<string | null>(null);

  // Date Navigation
  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleToday = () => {
    setSelectedDate(todayIso);
  };

  // Filter meals for the selected date
  const dayMeals = meals.filter((m) => m.ymd === selectedDate);

  // Sort by meal code ("1": 조식, "2": 중식, "3": 석식)
  dayMeals.sort((a, b) => parseInt(a.mealCode, 10) - parseInt(b.mealCode, 10));

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 shadow-sm border border-gray-200 dark:border-slate-800 flex flex-col gap-6">
      {/* Date Header & Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-gray-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold shrink-0">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1D1D1F] dark:text-white flex items-center gap-2">
              <span>{school.SCHUL_NM} 급식 식단표</span>
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {formatKoreanDate(selectedDate)} 식단 정보
            </p>
          </div>
        </div>

        {/* Date Selector Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevDay}
            className="p-2 rounded-full bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 transition-colors"
            title="이전 날짜"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-gray-100 dark:bg-slate-800 text-xs font-semibold text-[#1D1D1F] dark:text-white border border-gray-200 dark:border-slate-700 focus:outline-none cursor-pointer"
          />

          <button
            onClick={handleNextDay}
            className="p-2 rounded-full bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 transition-colors"
            title="다음 날짜"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={handleToday}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
              selectedDate === todayIso
                ? 'bg-orange-500 text-white shadow-xs'
                : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200'
            }`}
          >
            오늘
          </button>

          <button
            onClick={() => setShowAllergyGuide(!showAllergyGuide)}
            className="p-2 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50 hover:bg-amber-100 transition-colors"
            title="알레르기 정보 표기 안내"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Allergy Map Guide Panel */}
      {showAllergyGuide && (
        <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40 space-y-2 text-xs text-amber-900 dark:text-amber-200 animate-in fade-in duration-150">
          <div className="font-bold flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>알레르기 유발물질 번호 안내 (메뉴 옆 숫자로 표시)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-1.5 pt-1 font-medium">
            {Object.entries(ALLERGY_MAP).map(([num, label]) => (
              <div key={num} className="flex items-center gap-1 bg-amber-100/60 dark:bg-amber-900/40 px-2 py-0.5 rounded text-[11px]">
                <span className="font-bold text-amber-700 dark:text-amber-300">{num}.</span>
                <span className="truncate">{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Daily Meals Content */}
      {isLoading ? (
        <div className="py-16 text-center text-xs text-gray-500 dark:text-slate-400 flex flex-col items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
          <span>급식 데이터를 불러오고 있습니다...</span>
        </div>
      ) : dayMeals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {dayMeals.map((meal) => {
            const isLunch = meal.mealCode === '2';
            const isBreakfast = meal.mealCode === '1';

            return (
              <div
                key={meal.id}
                className={`rounded-2xl p-5 border flex flex-col justify-between transition-all ${
                  isLunch
                    ? 'bg-orange-50/40 dark:bg-slate-800/80 border-orange-200 dark:border-orange-900/40 shadow-xs'
                    : isBreakfast
                    ? 'bg-amber-50/30 dark:bg-slate-800/60 border-amber-200/80 dark:border-amber-900/30'
                    : 'bg-indigo-50/30 dark:bg-slate-800/60 border-indigo-200/80 dark:border-indigo-900/30'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-200/60 dark:border-slate-700/60">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-2xs ${
                          isLunch
                            ? 'bg-orange-500'
                            : isBreakfast
                            ? 'bg-amber-500'
                            : 'bg-indigo-600'
                        }`}
                      >
                        {meal.mealName}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-slate-400 font-medium">
                        {meal.dishes.length}개 메뉴
                      </span>
                    </div>

                    {meal.calories && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-slate-600 shadow-2xs">
                        <Flame className="w-3.5 h-3.5" />
                        {meal.calories}
                      </span>
                    )}
                  </div>

                  {/* Dish List */}
                  <ul className="space-y-2.5">
                    {meal.dishes.map((dish, idx) => (
                      <li key={idx} className="flex items-start justify-between gap-2 text-sm text-[#1D1D1F] dark:text-slate-100 font-medium leading-snug">
                        <span className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0 mt-2" />
                          <span>{dish.name}</span>
                        </span>

                        {dish.allergies.length > 0 && (
                          <span className="text-[10px] text-gray-400 dark:text-slate-500 font-mono shrink-0 pt-0.5">
                            [{dish.allergies.join('.')}]
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Additional Info Dropdown (Origin & Nutrition) */}
                {(meal.origin || meal.nutrition) && (
                  <div className="mt-5 pt-3 border-t border-gray-200/50 dark:border-slate-700/50">
                    <button
                      onClick={() =>
                        setExpandedInfoMealId(
                          expandedInfoMealId === meal.id ? null : meal.id
                        )
                      }
                      className="text-xs text-gray-500 hover:text-orange-600 dark:text-slate-400 dark:hover:text-orange-400 font-medium flex items-center gap-1 transition-colors"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>
                        {expandedInfoMealId === meal.id
                          ? '원산지/영양 정보 접기'
                          : '원산지 및 영양 정보'}
                      </span>
                    </button>

                    {expandedInfoMealId === meal.id && (
                      <div className="mt-3 p-3 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-gray-200/60 dark:border-slate-700 text-xs text-gray-600 dark:text-slate-300 space-y-2 whitespace-pre-wrap leading-relaxed animate-in fade-in duration-150">
                        {meal.origin && (
                          <div>
                            <span className="font-bold text-[#1D1D1F] dark:text-white block mb-0.5">
                              🌾 원산지 정보:
                            </span>
                            {meal.origin}
                          </div>
                        )}
                        {meal.nutrition && (
                          <div>
                            <span className="font-bold text-[#1D1D1F] dark:text-white block mb-0.5">
                              🥗 영양 정보:
                            </span>
                            {meal.nutrition}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-16 bg-gray-50/50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-gray-200 dark:border-slate-800 text-center flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-400 flex items-center justify-center">
            <Utensils className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-base font-semibold text-[#1D1D1F] dark:text-slate-200">
              {formatKoreanDate(selectedDate)} 급식 정보가 없습니다
            </h4>
            <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm">
              주말, 공휴일, 방학 기간이거나 해당 날짜의 학교 급식 식단표가 아직 등록되지 않았습니다.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
