import React from 'react';
import { Sun, Moon, Key, Code, School, Sparkles, BookOpen, Github } from 'lucide-react';
import { AppSettings } from '../types';

interface HeaderProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onOpenExportModal: () => void;
  onOpenSettingsModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onUpdateSettings,
  onOpenExportModal,
  onOpenSettingsModal,
}) => {
  const toggleTheme = () => {
    const nextTheme = settings.theme === 'light' ? 'dark' : 'light';
    onUpdateSettings({ theme: nextTheme });
  };

  return (
    <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30 border-b border-gray-200 dark:border-slate-800 transition-colors shrink-0">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm text-white shrink-0">
            <School className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-[#1D1D1F] dark:text-white">
                나이스 학사일정 시스템
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                <Sparkles className="w-2.5 h-2.5 mr-0.5" /> NEIS OpenAPI
              </span>
            </div>
          </div>
        </div>

        {/* Top Right Action Buttons */}
        <div className="flex items-center gap-2.5">
          {/* GitHub & Vercel Deployment Guide Button */}
          <button
            onClick={onOpenExportModal}
            title="GitHub 커밋 및 Vercel 배포 안내"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-[#1D1D1F] dark:text-slate-200 text-xs font-medium transition-colors border border-gray-200/60 dark:border-slate-700 shadow-sm"
          >
            <Github className="w-3.5 h-3.5 text-black dark:text-white" />
            <span className="hidden sm:inline">GitHub / Vercel 배포</span>
          </button>

          {/* API Key Settings Button */}
          <button
            onClick={onOpenSettingsModal}
            title="API 키 및 설정"
            className="p-2.5 rounded-full bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-[#1D1D1F] dark:text-slate-200 transition-colors border border-gray-200/60 dark:border-slate-700"
          >
            <Key className="w-4 h-4" />
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            title={settings.theme === 'light' ? '다크모드로 전환' : '라이트모드로 전환'}
            className="p-2.5 rounded-full bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-[#1D1D1F] dark:text-slate-200 transition-colors border border-gray-200/60 dark:border-slate-700"
          >
            {settings.theme === 'light' ? (
              <Moon className="w-4 h-4 text-slate-700" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

