import React, { useState } from 'react';
import { X, Key, Check, RotateCcw, ShieldCheck, Info } from 'lucide-react';
import { AppSettings } from '../types';

interface ApiKeyModalProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState(settings.apiKey);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const DEFAULT_KEY = '45622b85d2994e10826b9faada13d963';

  const handleSave = () => {
    const trimmed = apiKeyInput.trim() || DEFAULT_KEY;
    onUpdateSettings({ apiKey: trimmed });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  const handleReset = () => {
    setApiKeyInput(DEFAULT_KEY);
    onUpdateSettings({ apiKey: DEFAULT_KEY });
  };

  return (
    <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div
        class="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 max-w-lg w-full p-6 flex flex-col gap-5 transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div class="flex items-start justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold">
              <Key class="w-5 h-5" />
            </div>
            <div>
              <h3 class="text-lg font-bold text-slate-900 dark:text-white">
                나이스(NEIS) OpenAPI 키 설정
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                교육청 나이스 대국민서비스에서 발급받은 개인 API 키를 등록합니다.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            class="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-500 dark:text-slate-300 transition"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        {/* Input Form */}
        <div class="space-y-3">
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">
            현재 사용 중인 OPEN API KEY
          </label>
          <div class="flex items-center gap-2">
            <input
              type="text"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="API 키를 입력하세요"
              class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleReset}
              title="기본 인증키로 초기화"
              class="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs font-semibold shrink-0 flex items-center gap-1"
            >
              <RotateCcw class="w-3.5 h-3.5" />
              <span>기본키</span>
            </button>
          </div>

          <div class="p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 text-xs text-blue-900 dark:text-blue-200 space-y-1">
            <div class="font-bold flex items-center gap-1.5">
              <ShieldCheck class="w-4 h-4 text-blue-600" />
              보안 및 도메인 바인딩 안내
            </div>
            <p class="text-[11px] leading-relaxed text-blue-800 dark:text-blue-300">
              공공데이터 나이스 OPEN API 개발자 센터 포털(open.neis.go.kr)에서 발급받으신 키를 등록하실 때, 코드펜(CodePen)이나 개인 웹서버의 도메인 URL을 승인 IP/도메인으로 등록해두시면 해당 URL에서만 안전하게 호출됩니다.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div class="flex items-center justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            class="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-semibold text-xs transition"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            class="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20 flex items-center gap-1.5"
          >
            {savedSuccess ? (
              <>
                <Check class="w-4 h-4" />
                <span>저장 완료!</span>
              </>
            ) : (
              <span>설정 저장</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
