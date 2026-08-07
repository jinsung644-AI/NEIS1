import React from 'react';
import { CalendarEventItem, SchoolInfo, MealItem } from '../types';
import { formatKoreanDate } from '../utils/scheduleHelper';
import { X, Calendar as CalendarIcon, School, CheckCircle2, AlertCircle, ExternalLink, Utensils } from 'lucide-react';

interface EventModalProps {
  event: CalendarEventItem | null;
  school: SchoolInfo | null;
  meals?: MealItem[];
  onClose: () => void;
}

export const EventModal: React.FC<EventModalProps> = ({ event, school, meals = [], onClose }) => {
  if (!event) return null;

  const row = event.originalRow;
  const prettyDate = formatKoreanDate(event.date);

  // Find meals for this event's date
  const dayMeals = meals.filter((m) => m.ymd === event.date);

  // Grade targets list
  const targetGrades: string[] = [];
  if (row.ONE_GRADE_EVENT_YN === 'Y') targetGrades.push('1학년');
  if (row.TW_GRADE_EVENT_YN === 'Y') targetGrades.push('2학년');
  if (row.THREE_GRADE_EVENT_YN === 'Y') targetGrades.push('3학년');
  if (row.FR_GRADE_EVENT_YN === 'Y') targetGrades.push('4학년');
  if (row.FIV_GRADE_EVENT_YN === 'Y') targetGrades.push('5학년');
  if (row.SIX_GRADE_EVENT_YN === 'Y') targetGrades.push('6학년');

  // Generate Google Calendar Link
  const gcalTitle = encodeURIComponent(`[${school?.SCHUL_NM || '학사일정'}] ${event.title}`);
  const gcalDate = event.date.replace(/-/g, '');
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${gcalTitle}&dates=${gcalDate}/${gcalDate}&details=${encodeURIComponent(`나이스 학사일정: ${event.title} (${row.SBTR_DD_SC_NM})`)}`;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 max-w-md w-full p-6 flex flex-col gap-5 transform transition-all animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Close */}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span
              style={{
                backgroundColor: event.backgroundColor,
                color: event.textColor,
                borderColor: event.borderColor,
              }}
              className="inline-block text-xs font-bold px-3 py-1 rounded-full border shadow-xs"
            >
              {event.categoryLabel}
            </span>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white pt-1">
              {event.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-500 dark:text-slate-300 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Info List */}
        <div className="space-y-3 border-t border-b border-slate-100 dark:border-slate-700/80 py-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 font-medium">일정 날짜</div>
              <div className="font-bold text-slate-900 dark:text-white">{prettyDate}</div>
            </div>
          </div>

          {school && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                <School className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 font-medium">대상 학교</div>
                <div className="font-bold text-slate-900 dark:text-white">{school.SCHUL_NM}</div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 font-medium">수업일수 포함 여부</div>
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                {row.SBTR_DD_SC_NM || '기본 수업일'}
              </div>
            </div>
          </div>

          {targetGrades.length > 0 && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 font-medium">대상 학년</div>
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {targetGrades.map((g) => (
                    <span
                      key={g}
                      className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-[11px] font-semibold"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Day Meal Preview */}
          {dayMeals.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400 mb-2">
                <Utensils className="w-3.5 h-3.5" />
                <span>해당 날짜 급식 메뉴 ({dayMeals.length}개 식단)</span>
              </div>
              <div className="space-y-2">
                {dayMeals.map((meal) => (
                  <div key={meal.id} className="p-2.5 rounded-xl bg-orange-50/60 dark:bg-slate-700/50 border border-orange-100 dark:border-slate-600 text-xs">
                    <div className="font-bold text-orange-900 dark:text-orange-200 flex items-center justify-between mb-1">
                      <span>[{meal.mealName}]</span>
                      {meal.calories && <span className="font-normal text-[11px] text-orange-700 dark:text-orange-300">{meal.calories}</span>}
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-snug">
                      {meal.dishes.map((d) => d.name).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <a
            href={gcalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl transition text-xs shadow-md shadow-blue-500/20"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>구글 캘린더에 추가</span>
          </a>

          <button
            onClick={onClose}
            className="bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-semibold py-2.5 px-5 rounded-xl transition text-xs"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
