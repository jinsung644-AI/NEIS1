import React from 'react';
import { SchoolInfo, CalendarEventItem, MealItem } from '../types';
import { Building, MapPin, Phone, ExternalLink, Calendar, GraduationCap, Clock, Award, Utensils } from 'lucide-react';

interface SchoolInfoCardProps {
  school: SchoolInfo;
  events: CalendarEventItem[];
  meals?: MealItem[];
  activeTab?: 'schedule' | 'meal';
  onSelectTab?: (tab: 'schedule' | 'meal') => void;
}

export const SchoolInfoCard: React.FC<SchoolInfoCardProps> = ({
  school,
  events,
  meals = [],
  activeTab,
  onSelectTab,
}) => {
  const examEvents = events.filter((e) => e.category === 'exam');
  const totalEvents = events.length;

  // Today's meal count
  const todayIso = new Date().toISOString().split('T')[0];
  const todayMeals = meals.filter((m) => m.ymd === todayIso);

  // Find next upcoming event from today
  const upcomingEvents = events
    .filter((e) => e.date >= todayIso)
    .sort((a, b) => a.date.localeCompare(b.date));
  const nextEvent = upcomingEvents[0];

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6">
      {/* School Primary Details */}
      <div className="flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
            <GraduationCap className="w-3.5 h-3.5 mr-1" />
            {school.SCHUL_KND_SC_NM}
          </span>
          {school.COEDU_SC_NM && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300">
              {school.COEDU_SC_NM}
            </span>
          )}
          <span className="text-xs text-gray-400">교육청: {school.ATPT_OFCDC_SC_NM}</span>
        </div>

        <h2 className="text-xl font-bold tracking-tight text-[#1D1D1F] dark:text-white flex items-center gap-2">
          {school.SCHUL_NM}
          {school.ENG_SCHUL_NM && (
            <span className="text-sm font-normal text-gray-400 hidden sm:inline">
              ({school.ENG_SCHUL_NM})
            </span>
          )}
        </h2>

        <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-gray-500 dark:text-slate-400 pt-0.5">
          <div className="flex items-center gap-1">
            <Building className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span>{school.ATPT_OFCDC_SC_NM}</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="truncate max-w-xs">{school.ORG_RDNMA || school.LCTN_SC_NM}</span>
          </div>
          {school.ORG_TELNO && (
            <div className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span>{school.ORG_TELNO}</span>
            </div>
          )}
          {school.HMPG_ADRES && (
            <a
              href={
                school.HMPG_ADRES.startsWith('http')
                  ? school.HMPG_ADRES
                  : `http://${school.HMPG_ADRES}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>학교 홈페이지</span>
            </a>
          )}
        </div>
      </div>

      {/* Summary Stats Badges */}
      <div className="flex flex-wrap items-center gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 lg:border-l border-gray-100 dark:border-slate-800 lg:pl-6">
        <div className="flex items-center gap-3 bg-gray-50 dark:bg-slate-800/60 p-3 rounded-xl border border-gray-100 dark:border-slate-800">
          <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-gray-400 font-medium">등록 학사일정</div>
            <div className="text-base font-bold text-[#1D1D1F] dark:text-white">{totalEvents}개</div>
          </div>
        </div>

        {/* Meal Badge / Quick Access */}
        {onSelectTab && (
          <button
            onClick={() => onSelectTab('meal')}
            className={`flex items-center gap-3 p-3 rounded-xl border transition text-left cursor-pointer ${
              activeTab === 'meal'
                ? 'bg-orange-500 text-white border-orange-600 shadow-xs'
                : 'bg-orange-50/70 dark:bg-orange-950/30 hover:bg-orange-100/80 dark:hover:bg-orange-900/40 text-orange-900 dark:text-orange-200 border-orange-200 dark:border-orange-900/50'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold shrink-0 ${
                activeTab === 'meal'
                  ? 'bg-white/20 text-white'
                  : 'bg-orange-500 text-white'
              }`}
            >
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <div
                className={`text-[11px] font-medium ${
                  activeTab === 'meal' ? 'text-orange-100' : 'text-orange-700 dark:text-orange-300'
                }`}
              >
                오늘의 급식
              </div>
              <div className="text-base font-bold flex items-center gap-1">
                <span>{todayMeals.length > 0 ? `${todayMeals.length}개 식단` : '식단표 보기'}</span>
              </div>
            </div>
          </button>
        )}

        {nextEvent && (
          <div className="flex items-center gap-3 bg-blue-50/80 dark:bg-blue-950/40 p-3 rounded-xl border border-blue-100 dark:border-blue-900/50 max-w-xs">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <div className="text-[10px] text-blue-600 dark:text-blue-300 font-semibold uppercase tracking-wider">
                다가오는 일정
              </div>
              <div className="text-xs font-bold text-[#1D1D1F] dark:text-white truncate">
                {nextEvent.title}
              </div>
              <div className="text-[11px] text-gray-500 dark:text-slate-400">{nextEvent.date}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
