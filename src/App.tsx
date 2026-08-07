/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppSettings, SchoolInfo, NeisScheduleRow, CalendarEventItem, EventCategory, MealItem } from './types';
import { searchSchools, fetchSchoolSchedule, transformScheduleToEvents, fetchSchoolMeal } from './utils/scheduleHelper';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { SchoolInfoCard } from './components/SchoolInfoCard';
import { CalendarView } from './components/CalendarView';
import { MealView } from './components/MealView';
import { EventModal } from './components/EventModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { CodeExportModal } from './components/CodeExportModal';
import { Loader2, CalendarX, School, Calendar, Utensils } from 'lucide-react';

const DEFAULT_API_KEY = '45622b85d2994e10826b9faada13d963';

export default function App() {
  // 1. Settings state (with localStorage persistence)
  const [settings, setSettings] = useState<AppSettings>(() => {
    const savedKey = localStorage.getItem('neis_api_key') || DEFAULT_API_KEY;
    const savedTheme = (localStorage.getItem('neis_theme') as 'light' | 'dark') || 'light';
    return { apiKey: savedKey, theme: savedTheme };
  });

  // 2. Active Tab State: 'schedule' (학사일정 달력) | 'meal' (급식 식단표)
  const [activeTab, setActiveTab] = useState<'schedule' | 'meal'>('schedule');

  // 3. School and Search state
  const [currentSchool, setCurrentSchool] = useState<SchoolInfo | null>(null);
  const [searchResults, setSearchResults] = useState<SchoolInfo[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // 4. Schedule & Meal data state
  const [scheduleRows, setScheduleRows] = useState<NeisScheduleRow[]>([]);
  const [mealRows, setMealRows] = useState<MealItem[]>([]);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState<boolean>(false);
  const [isLoadingMeal, setIsLoadingMeal] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'all'>('all');

  // 5. Modals state
  const [selectedEventModal, setSelectedEventModal] = useState<CalendarEventItem | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);

  // Apply dark mode class to html document element
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('neis_theme', settings.theme);
  }, [settings.theme]);

  // Update Settings Handler
  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (newSettings.apiKey !== undefined) {
        localStorage.setItem('neis_api_key', updated.apiKey);
      }
      return updated;
    });
  };

  // Load Schedule and Meal for School
  const loadSchoolData = async (school: SchoolInfo, apiKey: string) => {
    setIsLoadingSchedule(true);
    setIsLoadingMeal(true);
    try {
      const currentYear = new Date().getFullYear();
      const fromYmd = `${currentYear - 1}0301`;
      const toYmd = `${currentYear + 1}0228`;

      // Fetch schedule & meal in parallel
      const [scheduleData, mealData] = await Promise.all([
        fetchSchoolSchedule(school.ATPT_OFCDC_SC_CODE, school.SD_SCHUL_CODE, apiKey, fromYmd, toYmd),
        fetchSchoolMeal(school.ATPT_OFCDC_SC_CODE, school.SD_SCHUL_CODE, apiKey, fromYmd, toYmd),
      ]);

      setScheduleRows(scheduleData);
      setMealRows(mealData);
    } catch (err) {
      console.error('Fetch school data error:', err);
    } finally {
      setIsLoadingSchedule(false);
      setIsLoadingMeal(false);
    }
  };

  // Initial load: Default search for "서울고등학교" so user sees immediate results!
  useEffect(() => {
    const initDefaultSchool = async () => {
      try {
        setIsSearching(true);
        const results = await searchSchools('서울고등학교', settings.apiKey);
        if (results.length > 0) {
          const defaultSchool = results[0];
          setCurrentSchool(defaultSchool);
          await loadSchoolData(defaultSchool, settings.apiKey);
        }
      } catch (err) {
        console.error('Initial default school load failed:', err);
      } finally {
        setIsSearching(false);
      }
    };

    initDefaultSchool();
  }, []);

  // Search Schools Function
  const handleSearchSchools = async (query: string) => {
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const results = await searchSchools(query, settings.apiKey);
      setSearchResults(results);
    } catch (err) {
      console.error('Search error:', err);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Select School Handler
  const handleSelectSchool = async (school: SchoolInfo) => {
    setCurrentSchool(school);
    setSearchResults([]);
    await loadSchoolData(school, settings.apiKey);
  };

  // Transform NEIS schedule rows to FullCalendar Event items
  const allEvents = transformScheduleToEvents(
    scheduleRows,
    settings.theme === 'dark'
  );

  // Filter events by selected category legend
  const filteredEvents =
    selectedCategory === 'all'
      ? allEvents
      : allEvents.filter((e) => e.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0d0d0e] text-[#1D1D1F] dark:text-[#f5f5f7] font-sans transition-colors duration-200 flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Top Navigation Header */}
      <Header
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
      />

      {/* Main Page Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        {/* Prominent Search Bar Section */}
        <section className="w-full flex flex-col items-center">
          <SearchBar
            onSearch={handleSearchSchools}
            searchResults={searchResults}
            isSearching={isSearching}
            onSelectSchool={handleSelectSchool}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </section>

        {/* Selected School Metadata Card */}
        {currentSchool && (
          <section className="w-full animate-in fade-in slide-in-from-top-2 duration-200">
            <SchoolInfoCard
              school={currentSchool}
              events={allEvents}
              meals={mealRows}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
            />
          </section>
        )}

        {/* Main Feature View Navigation Switcher (학사일정 vs 오늘의 급식) */}
        {currentSchool && (
          <div className="flex items-center justify-center sm:justify-start gap-2 border-b border-gray-200 dark:border-slate-800 pb-2">
            <button
              onClick={() => setActiveTab('schedule')}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'schedule'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>📅 학사일정 달력</span>
            </button>

            <button
              onClick={() => setActiveTab('meal')}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'meal'
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                  : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700'
              }`}
            >
              <Utensils className="w-4 h-4" />
              <span>🍱 학교 급식 식단표</span>
              {mealRows.length > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeTab === 'meal' ? 'bg-white/20 text-white' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/60 dark:text-orange-300'
                }`}>
                  {mealRows.length}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Main Content Section */}
        <section className="w-full flex-1 flex flex-col">
          {activeTab === 'schedule' ? (
            isLoadingSchedule ? (
              <div className="w-full bg-white dark:bg-slate-900 rounded-2xl p-16 border border-gray-200 dark:border-slate-800 shadow-xs flex flex-col items-center justify-center gap-4 text-center">
                <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-slate-200">
                    학사일정을 불러오는 중입니다
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    나이스 OPEN API에서 선택하신 학교의 데이터를 조회하고 있습니다.
                  </p>
                </div>
              </div>
            ) : currentSchool ? (
              scheduleRows.length > 0 ? (
                <CalendarView
                  events={filteredEvents}
                  isDarkMode={settings.theme === 'dark'}
                  onEventClick={(eventItem) => setSelectedEventModal(eventItem)}
                />
              ) : (
                <div className="w-full bg-white dark:bg-slate-900 rounded-2xl p-16 border border-gray-200 dark:border-slate-800 shadow-xs flex flex-col items-center justify-center gap-3 text-center">
                  <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-400 flex items-center justify-center">
                    <CalendarX className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-slate-200">
                    등록된 학사일정이 없습니다
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm">
                    해당 학교의 나이스 학사일정 데이터가 아직 등록되지 않았거나 조회 기간에 일정이 없습니다.
                  </p>
                </div>
              )
            ) : (
              <div className="w-full bg-white dark:bg-slate-900 rounded-2xl p-16 border border-gray-200 dark:border-slate-800 shadow-xs flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <School className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-slate-200">
                  학교를 검색하여 선택해주세요
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm">
                  상단 검색창에 학교명을 입력하시면 학사일정과 급식 식단표를 확인하실 수 있습니다.
                </p>
              </div>
            )
          ) : (
            /* Meal View Tab */
            currentSchool ? (
              <MealView school={currentSchool} meals={mealRows} isLoading={isLoadingMeal} />
            ) : (
              <div className="w-full bg-white dark:bg-slate-900 rounded-2xl p-16 border border-gray-200 dark:border-slate-800 shadow-xs flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-12 h-12 rounded-full bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                  <Utensils className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-slate-200">
                  학교를 먼저 검색해주세요
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm">
                  학교를 선택하시면 해당 학교의 조식, 중식, 석식 메뉴 및 알레르기 정보를 바로 확인할 수 있습니다.
                </p>
              </div>
            )
          )}
        </section>
      </main>

      {/* Footer / Status Bar */}
      <footer className="h-9 bg-white/70 dark:bg-slate-900/70 border-t border-gray-200 dark:border-slate-800 px-6 flex flex-wrap items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 shrink-0 mt-auto">
        <div className="flex items-center gap-2">
          <span>API 상태:</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold underline">ONLINE</span>
          <span className="hidden sm:inline">(NEIS OPEN API 학사일정 & 급식 연동 중)</span>
        </div>
        <div className="hidden md:block text-gray-400">
          NEIS API Key: {settings.apiKey.slice(0, 8)}...
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsExportModalOpen(true)}
            className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
          >
            GitHub / Vercel 배포 가이드
          </button>
          <button
            onClick={() => setIsSettingsModalOpen(true)}
            className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
          >
            API Key 설정
          </button>
          <span className="hidden sm:inline">© 2026 SchoolPlanner v1.1.0</span>
        </div>
      </footer>

      {/* Modals */}
      {selectedEventModal && (
        <EventModal
          event={selectedEventModal}
          school={currentSchool}
          meals={mealRows}
          onClose={() => setSelectedEventModal(null)}
        />
      )}

      {isSettingsModalOpen && (
        <ApiKeyModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setIsSettingsModalOpen(false)}
        />
      )}

      {isExportModalOpen && (
        <CodeExportModal
          apiKey={settings.apiKey}
          onClose={() => setIsExportModalOpen(false)}
        />
      )}
    </div>
  );
}
