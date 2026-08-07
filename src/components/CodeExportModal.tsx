import React, { useState } from 'react';
import { X, Copy, Check, Download, ExternalLink, Code2, ShieldAlert, Sparkles, Github, Rocket, CheckCircle2 } from 'lucide-react';
import { generateSingleHtmlCode } from '../utils/singleHtmlExporter';

interface CodeExportModalProps {
  apiKey: string;
  onClose: () => void;
}

export const CodeExportModal: React.FC<CodeExportModalProps> = ({ apiKey, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'vercel_guide' | 'code'>('vercel_guide');

  const htmlCode = generateSingleHtmlCode(apiKey);

  const handleCopy = () => {
    navigator.clipboard.writeText(htmlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([htmlCode], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'neis_school_calendar.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-bold shadow-sm">
              <Github className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                GitHub 커밋 & Vercel 배포 가이드
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                GitHub 레포지토리에 푸시하여 Vercel에 자동 배포하는 완벽한 설정 가이드입니다.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-500 dark:text-slate-300 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 pt-2 gap-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('vercel_guide')}
            className={`pb-2.5 px-3 border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'vercel_guide'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Rocket className="w-4 h-4 text-blue-600" />
            <span>GitHub & Vercel 배포 순서</span>
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`pb-2.5 px-3 border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'code'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>단일 HTML 소스 다운로드 (선택)</span>
          </button>
        </div>

        {/* Tab Content 1: Vercel & GitHub Guide */}
        {activeTab === 'vercel_guide' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            {/* Vercel Ready Banner */}
            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-blue-900 dark:text-blue-200">
                  Vercel Serverless 서버 구성 완료!
                </div>
                <p className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
                  프로젝트에 <code className="bg-blue-100 dark:bg-blue-900/80 px-1.5 py-0.5 rounded font-mono">vercel.json</code> 및 <code className="bg-blue-100 dark:bg-blue-900/80 px-1.5 py-0.5 rounded font-mono">/api/index.ts</code> Serverless Function 설정이 추가되었습니다. GitHub에 커밋 후 Vercel 연결만 하면 즉시 정상 작동합니다.
                </p>
              </div>
            </div>

            {/* Step 1: GitHub Commit */}
            <div className="space-y-3 bg-slate-50 dark:bg-slate-900/60 p-4.5 rounded-2xl border border-slate-200 dark:border-slate-700">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Github className="w-4 h-4 text-black dark:text-white" /> 1단계: GitHub 저장소(Repository) 생성 & 커밋 (Push)
              </h4>
              <ol className="list-decimal list-inside space-y-2 leading-relaxed text-slate-600 dark:text-slate-300 pl-1 text-xs">
                <li>
                  <a
                    href="https://github.com/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 underline font-bold"
                  >
                    GitHub.com
                  </a>
                  에 로그인하여 새 레포지토리(New Repository)를 만듭니다.
                </li>
                <li>
                  내 로컬 프로젝트 터미널에서 아래 명령어로 GitHub에 코드를 푸시합니다:
                  <div className="mt-2 bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-[11px] overflow-x-auto space-y-1 border border-slate-800">
                    <div>git init</div>
                    <div>git add .</div>
                    <div>git commit -m "feat: 나이스 학사일정 Vercel 배포 준비"</div>
                    <div>git branch -M main</div>
                    <div>git remote add origin https://github.com/사용자ID/레포지토리명.git</div>
                    <div>git push -u origin main</div>
                  </div>
                </li>
              </ol>
            </div>

            {/* Step 2: Vercel Import & Env Var */}
            <div className="space-y-3 bg-slate-50 dark:bg-slate-900/60 p-4.5 rounded-2xl border border-slate-200 dark:border-slate-700">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Rocket className="w-4 h-4 text-blue-600" /> 2단계: Vercel에서 GitHub 연동 및 Environment Variable 설정
              </h4>
              <ol className="list-decimal list-inside space-y-2 leading-relaxed text-slate-600 dark:text-slate-300 pl-1 text-xs">
                <li>
                  <a
                    href="https://vercel.com/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 underline font-bold"
                  >
                    Vercel Dashboard
                  </a>
                  에 접속한 후 <strong>"Add New..." &gt; "Project"</strong>를 선택합니다.
                </li>
                <li>
                  1단계에서 방금 푸시한 GitHub 레포지토리를 <strong>Import</strong>합니다.
                </li>
                <li>
                  <strong>Environment Variables</strong> 항목을 펼치고 아래 환경 변수를 입력합니다:
                  <div className="mt-2 bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-[11px] flex items-center justify-between border border-slate-800">
                    <div>
                      <span className="text-blue-400 font-bold">Key:</span> NEIS_API_KEY<br />
                      <span className="text-emerald-400 font-bold">Value:</span> {apiKey}
                    </div>
                  </div>
                </li>
                <li>
                  <strong>Deploy</strong> 버튼을 누르면 1분 이내에 자동 빌드되며 무료 SSL 도메인(<code className="text-blue-600 dark:text-blue-400">https://프로젝트.vercel.app</code>)이 생성됩니다!
                </li>
              </ol>
            </div>

            {/* Step 3: Domain Locking Security */}
            <div className="space-y-3 bg-amber-50/70 dark:bg-amber-950/40 p-4 rounded-2xl border border-amber-200 dark:border-amber-900/60">
              <h4 className="font-bold text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600" /> 3단계: (선택) 나이스 OPEN API 포털 도메인 제한 설정
              </h4>
              <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                나이스 개발자 포털(<a href="https://open.neis.go.kr/" target="_blank" rel="noopener noreferrer" className="underline font-bold">open.neis.go.kr</a>) 마이페이지에서 서비스 URL에 생성된 Vercel 도메인(<code className="bg-amber-100 dark:bg-amber-900/80 px-1 rounded">https://your-app.vercel.app</code>)을 등록하면 타인의 API 키 무단 도용을 완전 방지할 수 있습니다.
              </p>
            </div>
          </div>
        )}

        {/* Tab Content 2: Single HTML Export */}
        {activeTab === 'code' && (
          <div className="flex-1 flex flex-col overflow-hidden p-5 gap-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                NEIS API 키가 포함된 무설치 단일 HTML 파일
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-sm"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? '복사되었습니다!' : '전체 코드 복사'}</span>
                </button>
                <button
                  onClick={handleDownload}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold text-xs transition flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.html 파일 다운로드</span>
                </button>
              </div>
            </div>

            {/* Code Box */}
            <div className="flex-1 bg-slate-900 text-slate-100 rounded-2xl p-4 font-mono text-xs overflow-auto border border-slate-800 leading-relaxed">
              <pre><code>{htmlCode}</code></pre>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white font-semibold text-xs rounded-xl transition"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

