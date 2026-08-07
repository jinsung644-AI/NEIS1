import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Loader2, Calendar, MapPin, Building2, Sparkles } from 'lucide-react';
import { SchoolInfo, EventCategory } from '../types';

interface SearchBarProps {
  onSearch: (query: string) => void;
  searchResults: SchoolInfo[];
  isSearching: boolean;
  onSelectSchool: (school: SchoolInfo) => void;
  selectedCategory: EventCategory | 'all';
  onSelectCategory: (cat: EventCategory | 'all') => void;
}

const QUICK_SCHOOLS = ['서울고등학교', '경기고등학교', '하남고등학교', '신사중학교', '서울초등학교'];

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  searchResults,
  isSearching,
  onSelectSchool,
  selectedCategory,
  onSelectCategory,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (val.trim().length >= 1) {
      onSearch(val);
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (query.trim()) {
        onSearch(query);
        setIsOpen(true);
      }
    }
  };

  const handleSelect = (school: SchoolInfo) => {
    setQuery(school.SCHUL_NM);
    setIsOpen(false);
    onSelectSchool(school);
  };

  const handleQuickClick = (schoolName: string) => {
    setQuery(schoolName);
    onSearch(schoolName);
    setIsOpen(true);
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-3 py-1" ref={containerRef}>
      {/* Search Input Box */}
      <div className="w-full relative">
        <div className="relative flex items-center bg-white dark:bg-slate-800/90 rounded-full shadow-sm border border-gray-200 dark:border-slate-700/80 p-1.5 transition-all focus-within:ring-2 focus-within:ring-blue-500">
          <div className="pl-3.5 pr-1 text-gray-400">
            {isSearching ? (
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            ) : (
              <Search className="w-4 h-4 text-gray-400" />
            )}
          </div>

          <input
            type="text"
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => query.trim() && setIsOpen(true)}
            placeholder="학교명을 입력하세요 (예: 서울고등학교, 경기고등학교)"
            className="w-full bg-transparent px-2 py-1.5 text-sm text-[#1D1D1F] dark:text-white placeholder:text-gray-400 focus:outline-none font-normal"
          />

          {query && (
            <button
              onClick={() => {
                setQuery('');
                setIsOpen(false);
              }}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => {
              if (query.trim()) {
                onSearch(query);
                setIsOpen(true);
              }
            }}
            className="ml-1 bg-black dark:bg-white text-white dark:text-black font-medium text-sm px-6 py-2 rounded-full hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors shadow-sm shrink-0 active:scale-95"
          >
            검색
          </button>
        </div>

        {/* Autocomplete / Search Dropdown */}
        {isOpen && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-white/95 dark:bg-slate-800/95 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-200 dark:border-slate-700 max-h-72 overflow-y-auto z-50 p-2 divide-y divide-gray-100 dark:divide-slate-700/50 animate-in fade-in slide-in-from-top-2 duration-150">
            {isSearching ? (
              <div className="p-6 text-center text-xs text-gray-500 flex flex-col items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                <span>나이스(NEIS) 학교 정보를 검색 중입니다...</span>
              </div>
            ) : searchResults.length > 0 ? (
              searchResults.map((school) => (
                <button
                  key={`${school.ATPT_OFCDC_SC_CODE}-${school.SD_SCHUL_CODE}`}
                  onClick={() => handleSelect(school)}
                  className="w-full p-3 text-left hover:bg-gray-100 dark:hover:bg-slate-700/60 rounded-xl transition flex items-center justify-between group"
                >
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#1D1D1F] dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {school.SCHUL_NM}
                      </span>
                      {school.ENG_SCHUL_NM && (
                        <span className="text-[11px] text-gray-400 hidden sm:inline">
                          ({school.ENG_SCHUL_NM})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-gray-400" />
                        {school.ATPT_OFCDC_SC_NM}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 truncate max-w-[200px]">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        {school.ORG_RDNMA || school.LCTN_SC_NM}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/60 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                    {school.SCHUL_KND_SC_NM}
                  </span>
                </button>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-gray-500 dark:text-slate-400">
                검색된 학교가 없습니다. 학교명을 다시 확인해주세요.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Search Recommendations */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
        <span className="font-medium text-gray-400 text-[11px]">추천:</span>
        {QUICK_SCHOOLS.map((school) => (
          <button
            key={school}
            onClick={() => handleQuickClick(school)}
            className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 text-gray-600 dark:text-slate-300 border border-gray-200/80 dark:border-slate-700/80 transition text-[11px] font-medium shadow-2xs"
          >
            {school}
          </button>
        ))}
      </div>

      {/* Category Filter Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
        <button
          onClick={() => onSelectCategory('all')}
          className={`px-3.5 py-1.5 rounded-full font-medium transition-colors border ${
            selectedCategory === 'all'
              ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white shadow-xs'
              : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:bg-gray-50'
          }`}
        >
          전체 보기
        </button>

        <button
          onClick={() => onSelectCategory('exam')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium transition-colors border ${
            selectedCategory === 'exam'
              ? 'bg-red-500 text-white border-red-500 shadow-xs'
              : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900/50 hover:bg-red-100'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
          시험 (중간/기말)
        </button>

        <button
          onClick={() => onSelectCategory('vacation')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium transition-colors border ${
            selectedCategory === 'vacation'
              ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
              : 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-900/50 hover:bg-orange-100'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-orange-400"></span>
          방학 / 개학
        </button>

        <button
          onClick={() => onSelectCategory('holiday')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium transition-colors border ${
            selectedCategory === 'holiday'
              ? 'bg-blue-500 text-white border-blue-500 shadow-xs'
              : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900/50 hover:bg-blue-100'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-blue-400"></span>
          공휴일 / 재량휴업
        </button>

        <button
          onClick={() => onSelectCategory('activity')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium transition-colors border ${
            selectedCategory === 'activity'
              ? 'bg-green-500 text-white border-green-500 shadow-xs'
              : 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 border-green-200 dark:border-green-900/50 hover:bg-green-100'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-green-400"></span>
          학교행사 / 대회
        </button>

        <button
          onClick={() => onSelectCategory('general')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium transition-colors border ${
            selectedCategory === 'general'
              ? 'bg-slate-600 text-white border-slate-600 shadow-xs'
              : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:bg-gray-200'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-gray-400"></span>
          일반 학사
        </button>
      </div>
    </div>
  );

};
