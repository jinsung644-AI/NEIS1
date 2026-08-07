/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppSettings, SchoolInfo, NeisScheduleRow, CalendarEventItem, EventCategory } from './types';
import { searchSchools, fetchSchoolSchedule, transformScheduleToEvents } from './utils/scheduleHelper';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { SchoolInfoCard } from './components/SchoolInfoCard';
import { CalendarView } from './components/CalendarView';
import { EventModal } from './components/EventModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { CodeExportModal } from './components/CodeExportModal';
import { Loader2, CalendarX, School, Sparkles, BookOpen } from 'lucide-react';

const DEFAULT_API_KEY = '45622b85d2994e10826b9faada13d963';

export default function App() {
  // 1. Settings state (with localStorage persistence)
  const [settings, setSettings] = useState<AppSettings>(() => {
    const savedKey = localStorage.getItem('neis_api_key') || DEFAULT_API_KEY;
    const savedTheme = (localStorage.getItem('neis_theme') as 'light' | 'dark') || 'light';
    return { apiKey: savedKey, theme: savedTheme };
  });

  // 2. School and Search state
  const [currentSchool, setCurrentSchool] = useState<SchoolInfo | null>(null);
  const [searchResults, setSearchResults] = useState<SchoolInfo[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // 3. Schedule state
  const [scheduleRows, setScheduleRows] = useState<NeisScheduleRow[]>([]);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'all'>('all');

  // 4. Modals state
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

  // Initial load: Default search for "서울고등학교" so user sees immediate results!
  useEffect(() => {
    const initDefaultSchool = async () => {
      try {
        setIsSearching(true);
        const results = await searchSchools('서울고등학교', settings.apiKey);
        if (results.length > 0) {
          const defaultSchool = results[0];
          setCurrentSchool(defaultSchool);
          await loadScheduleForSchool(defaultSchool, settings.apiKey);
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

  // Load Schedule Function
  const loadScheduleForSchool = async (school: SchoolInfo, apiKey: string) => {
    setIsLoadingSchedule(true);
    try {
      const currentYear = new Date().getFullYear();
      const fromYmd = `${currentYear - 1}0301`;
      const toYmd = `${currentYear + 1}0228`;

      const rows = await fetchSchoolSchedule(
        school.ATPT_OFCDC_SC_CODE,
        school.SD_SCHUL_CODE,
        apiKey,
        fromYmd,
        toYmd
      );
      setScheduleRows(rows);
    } catch (err) {
      console.error('Fetch schedule error:', err);
      setScheduleRows([]);
    } finally {
      setIsLoadingSchedule(false);
    }
  };

  // Select School Handler
  const handleSelectSchool = async (school: SchoolInfo) => {
    setCurrentSchool(school);
    setSearchResults([]);
    await loadScheduleForSchool(school, settings.apiKey);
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
            <SchoolInfoCard school={currentSchool} events={allEvents} />
          </section>
        )}

        {/* Schedule Calendar Section */}
        <section className="w-full flex-1 flex flex-col">
          {isLoadingSchedule ? (
            <div className="w-full bg-white dark:bg-slate-900 rounded-2xl p-16 border border-gray-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center gap-4 text-center">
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
              <div className="w-full bg-white dark:bg-slate-900 rounded-2xl p-16 border border-gray-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center gap-3 text-center">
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
            <div className="w-full bg-white dark:bg-slate-900 rounded-2xl p-16 border border-gray-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center gap-3 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <School className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-slate-200">
                학교를 검색하여 선택해주세요
              </h3>
              <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm">
                상단 검색창에 학교명을 입력하시면 학사일정이 예쁜 달력으로 표시됩니다.
              </p>
            </div>
          )}
        </section>
      </main>

      {/* Footer / Status Bar */}
      <footer className="h-9 bg-white/70 dark:bg-slate-900/70 border-t border-gray-200 dark:border-slate-800 px-6 flex flex-wrap items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 shrink-0 mt-auto">
        <div className="flex items-center gap-2">
          <span>API 상태:</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold underline">ONLINE</span>
          <span className="hidden sm:inline">(NEIS OpenAPI 연동 중)</span>
        </div>
        <div className="hidden md:block text-gray-400">
          NEIS API Key: {settings.apiKey.slice(0, 8)}...
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsExportModalOpen(true)}
            className="hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            코드 내보내기
          </button>
          <button
            onClick={() => setIsSettingsModalOpen(true)}
            className="hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            API Key 설정
          </button>
          <span className="hidden sm:inline">© 2026 SchoolPlanner v1.0.2</span>
        </div>
      </footer>

      {/* Modals */}
      {selectedEventModal && (
        <EventModal
          event={selectedEventModal}
          school={currentSchool}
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
