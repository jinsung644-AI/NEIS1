/**
 * Generates a standalone, ready-to-run index.html file string
 * suitable for CodePen, direct browser double-click, or static deployment.
 */
export function generateSingleHtmlCode(apiKey: string = "45622b85d2994e10826b9faada13d963"): string {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>나이스(NEIS) 학교 학사일정 달력</title>

  <!-- 1. Tailwind CSS CDN 연결 -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    // Tailwind Custom Configuration (Apple Style & Font Settings)
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro Text"', '"Pretendard"', 'sans-serif'],
          }
        }
      }
    }
  </script>

  <!-- 2. FullCalendar v6 CDN 연결 (JS & Core) -->
  <script src="https://cdn.jsdelivr.net/npm/fullcalendar@6.1.10/index.global.min.js"></script>
  <!-- FullCalendar 한국어 언어팩 CDN -->
  <script src="https://cdn.jsdelivr.net/npm/fullcalendar@6.1.10/locales/ko.global.min.js"></script>

  <style>
    /* 애플 스타일 스크롤바 및 기본 스타일 정의 */
    ::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
    ::-webkit-scrollbar-track {
      background: transparent;
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(156, 163, 175, 0.4);
      border-radius: 9999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: rgba(156, 163, 175, 0.7);
    }
    /* FullCalendar 커스텀 스타일링 */
    .fc {
      font-family: inherit;
    }
    .fc .fc-toolbar-title {
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .fc .fc-button-primary {
      background-color: #3b82f6;
      border-color: #3b82f6;
      border-radius: 0.5rem;
      font-weight: 500;
      padding: 0.4rem 0.8rem;
      transition: all 0.2s ease;
    }
    .fc .fc-button-primary:hover {
      background-color: #2563eb;
      border-color: #2563eb;
    }
    .fc .fc-daygrid-day-number {
      font-weight: 600;
      font-size: 0.875rem;
      padding: 4px 8px;
      color: currentColor;
    }
    .fc-theme-standard td, .fc-theme-standard th {
      border-color: rgba(229, 231, 235, 0.6);
    }
    .dark .fc-theme-standard td, .dark .fc-theme-standard th {
      border-color: rgba(55, 65, 81, 0.6);
    }
    .fc-event {
      border-radius: 0.375rem;
      padding: 2px 4px;
      font-size: 0.75rem;
      font-weight: 500;
      cursor: pointer;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
      border-width: 1px;
    }
  </style>
</head>
<body class="bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 min-h-screen transition-colors duration-200">

  <!-- ==========================================
       [상단 설정 영역] - NEIS OpenAPI 인증키
       ========================================== -->
  <script>
    /**
     * @description 나이스 OpenAPI 키 설정
     * 발급받으신 인증키를 아래 NEIS_API_KEY 변수에 넣어주세요.
     */
    const NEIS_API_KEY = "${apiKey}";
  </script>

  <!-- 메인 레이아웃 컨테이너 -->
  <div class="max-w-6xl mx-auto px-4 py-8 flex flex-col gap-6">

    <!-- Header & Theme Toggle -->
    <header class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-xl shadow-md shadow-blue-500/20">
          🏫
        </div>
        <div>
          <h1 class="text-2xl font-bold tracking-tight">나이스 학사일정 달력</h1>
          <p class="text-xs text-slate-500 dark:text-slate-400">전국 초·중·고등학교 학사일정을 애플 스타일로 깔끔하게 확인하세요.</p>
        </div>
      </div>

      <!-- 다크모드 토글 버튼 -->
      <button id="themeToggleBtn" onclick="toggleTheme()" class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition">
        🌙 다크모드
      </button>
    </header>

    <!-- 검색창 (화면 중앙 상단 배치) -->
    <section class="flex flex-col items-center justify-center gap-3">
      <div class="w-full max-w-xl relative">
        <div class="flex items-center bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200/80 dark:border-slate-700 p-1.5 transition-all focus-within:ring-2 focus-within:ring-blue-500/50">
          <span class="pl-3 text-slate-400">🔍</span>
          <input
            type="text"
            id="schoolSearchInput"
            placeholder="학교 이름을 입력하세요 (예: 서울고, 경기중, 신사초)"
            class="w-full bg-transparent px-3 py-2 text-sm focus:outline-none dark:text-white"
            onkeydown="if(event.key==='Enter') searchSchool()"
          />
          <button
            onclick="searchSchool()"
            class="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2.5 rounded-xl transition shadow-sm"
          >
            검색
          </button>
        </div>

        <!-- 학교 검색 결과 드롭다운 -->
        <div id="searchResultsDropdown" class="hidden absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 max-h-60 overflow-y-auto z-50 p-1">
        </div>
      </div>

      <!-- 범례 (카테고리별 색상 구분 안내) -->
      <div class="flex flex-wrap items-center justify-center gap-2 text-xs font-medium pt-2">
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-700">
          <span class="w-2 h-2 rounded-full bg-rose-500"></span> 시험 / 평가
        </span>
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span> 방학 / 휴업일
        </span>
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
          <span class="w-2 h-2 rounded-full bg-amber-500"></span> 공휴일 / 국경일
        </span>
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 border border-indigo-300 dark:border-indigo-700">
          <span class="w-2 h-2 rounded-full bg-indigo-500"></span> 학교 행사
        </span>
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200 border border-sky-300 dark:border-sky-700">
          <span class="w-2 h-2 rounded-full bg-sky-500"></span> 일반 학사
        </span>
      </div>
    </section>

    <!-- 현재 선택된 학교 정보 바 -->
    <div id="schoolInfoBar" class="hidden bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <h2 id="selectedSchoolName" class="text-lg font-bold text-slate-900 dark:text-white">학교명</h2>
          <span id="selectedSchoolKind" class="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">고등학교</span>
        </div>
        <p id="selectedSchoolAddress" class="text-xs text-slate-500 dark:text-slate-400 mt-1">소재지 주소</p>
      </div>
      <div id="selectedSchoolMeta" class="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-3">
      </div>
    </div>

    <!-- 로딩 스피너 -->
    <div id="loadingSpinner" class="hidden flex-col items-center justify-center py-12 gap-3">
      <div class="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p class="text-xs text-slate-500 dark:text-slate-400">학사일정 데이터를 가져오는 중입니다...</p>
    </div>

    <!-- 메인 달력 카드 -->
    <main class="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl border border-slate-200/80 dark:border-slate-700">
      <div id="calendar"></div>
    </main>

  </div>

  <!-- 일정 상세 모달 -->
  <div id="eventModal" class="hidden fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div class="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 max-w-sm w-full p-6 flex flex-col gap-4 animate-in fade-in zoom-in duration-150">
      <div class="flex items-start justify-between">
        <div>
          <span id="modalCategoryBadge" class="text-xs font-semibold px-2.5 py-1 rounded-lg">카테고리</span>
          <h3 id="modalEventTitle" class="text-xl font-bold mt-2 text-slate-900 dark:text-white">일정 제목</h3>
        </div>
        <button onclick="closeModal()" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xl font-bold p-1">✕</button>
      </div>
      <div class="space-y-2 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-700 pt-3">
        <p><strong>📅 날짜:</strong> <span id="modalEventDate"></span></p>
        <p><strong>🏫 학교:</strong> <span id="modalSchoolName"></span></p>
        <p><strong>📌 수업일수 포함 여부:</strong> <span id="modalSubtr"></span></p>
      </div>
      <button onclick="closeModal()" class="w-full bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-medium py-2 rounded-xl transition text-xs">
        확인
      </button>
    </div>
  </div>

  <!-- ==========================================
       [자바스크립트 로직 영역]
       ========================================== -->
  <script>
    let calendar = null;
    let currentSchool = null;

    // 키워드별 카테고리 색상 할당 함수
    function getCategoryInfo(eventName, sbtr) {
      const name = (eventName || '').toLowerCase();
      const s = (sbtr || '').toLowerCase();

      if (name.includes('시험') || name.includes('고사') || name.includes('평가') || name.includes('모의') || name.includes('중간') || name.includes('기말') || name.includes('수능')) {
        return { label: '시험 / 평가', bg: '#FFE4E6', text: '#9F1239', border: '#FDA4AF' };
      }
      if (name.includes('방학') || name.includes('휴업') || name.includes('개교기념') || name.includes('재량') || s.includes('휴업')) {
        return { label: '방학 / 휴업일', bg: '#D1FAE5', text: '#065F46', border: '#6EE7B7' };
      }
      if (name.includes('삼일절') || name.includes('어린이날') || name.includes('석가') || name.includes('부처') || name.includes('현충일') || name.includes('광복절') || name.includes('개천절') || name.includes('한글날') || name.includes('성탄절') || name.includes('설날') || name.includes('추석') || s.includes('공휴일')) {
        return { label: '공휴일 / 국경일', bg: '#FEF3C7', text: '#92400E', border: '#FCD34D' };
      }
      if (name.includes('입학') || name.includes('졸업') || name.includes('체험') || name.includes('수련') || name.includes('체육') || name.includes('축제') || name.includes('동아리') || name.includes('총회')) {
        return { label: '학교 행사', bg: '#E0E7FF', text: '#3730A3', border: '#A5B4FC' };
      }
      return { label: '일반 학사일정', bg: '#E0F2FE', text: '#075985', border: '#7DD3FC' };
    }

    // 1. 학교 검색 API 호출 (https://open.neis.go.kr/hub/schoolInfo)
    async function searchSchool() {
      const input = document.getElementById('schoolSearchInput');
      const dropdown = document.getElementById('searchResultsDropdown');
      const schoolName = input.value.trim();

      if (!schoolName) {
        alert('학교 이름을 입력해주세요.');
        return;
      }

      dropdown.innerHTML = '<div class="p-3 text-xs text-slate-500 text-center">검색 중...</div>';
      dropdown.classList.remove('hidden');

      try {
        const url = \`https://open.neis.go.kr/hub/schoolInfo?KEY=\${NEIS_API_KEY}&Type=json&pIndex=1&pSize=20&SCHUL_NM=\${encodeURIComponent(schoolName)}\`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.schoolInfo && data.schoolInfo[1] && data.schoolInfo[1].row) {
          const schools = data.schoolInfo[1].row;
          dropdown.innerHTML = '';
          schools.forEach(school => {
            const item = document.createElement('div');
            item.className = 'p-3 hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded-xl cursor-pointer flex items-center justify-between border-b border-slate-100 dark:border-slate-700/50 last:border-0';
            item.innerHTML = \`
              <div>
                <div class="text-sm font-bold text-slate-800 dark:text-slate-100">\${school.SCHUL_NM}</div>
                <div class="text-xs text-slate-500">\${school.ATPT_OFCDC_SC_NM} | \${school.ORG_RDNMA || school.LCTN_SC_NM}</div>
              </div>
              <span class="text-xs px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 font-medium">\${school.SCHUL_KND_SC_NM}</span>
            \`;
            item.onclick = () => selectSchool(school);
            dropdown.appendChild(item);
          });
        } else {
          dropdown.innerHTML = '<div class="p-3 text-xs text-slate-500 text-center">검색 결과가 없습니다.</div>';
        }
      } catch (err) {
        console.error(err);
        dropdown.innerHTML = '<div class="p-3 text-xs text-rose-500 text-center">학교 검색 중 오류가 발생했습니다.</div>';
      }
    }

    // 2. 학교 선택 시 학사일정 API 호출 (https://open.neis.go.kr/hub/SchoolSchedule)
    async function selectSchool(school) {
      currentSchool = school;
      document.getElementById('searchResultsDropdown').classList.add('hidden');
      
      // 학교 정보 바 표시
      document.getElementById('schoolInfoBar').classList.remove('hidden');
      document.getElementById('selectedSchoolName').innerText = school.SCHUL_NM;
      document.getElementById('selectedSchoolKind').innerText = school.SCHUL_KND_SC_NM;
      document.getElementById('selectedSchoolAddress').innerText = school.ORG_RDNMA || school.LCTN_SC_NM;
      document.getElementById('selectedSchoolMeta').innerHTML = \`
        <span>교육청: \${school.ATPT_OFCDC_SC_NM}</span>
        \${school.ORG_TELNO ? \`<span>전화: \${school.ORG_TELNO}</span>\` : ''}
      \`;

      // 학사일정 불러오기
      await loadSchoolSchedule(school.ATPT_OFCDC_SC_CODE, school.SD_SCHUL_CODE);
    }

    async function loadSchoolSchedule(atptCode, schoolCode) {
      const spinner = document.getElementById('loadingSpinner');
      spinner.classList.remove('hidden');

      const currentYear = new Date().getFullYear();
      const fromYmd = \`\${currentYear - 1}0301\`;
      const toYmd = \`\${currentYear + 1}0228\`;

      try {
        const url = \`https://open.neis.go.kr/hub/SchoolSchedule?KEY=\${NEIS_API_KEY}&Type=json&pIndex=1&pSize=1000&ATPT_OFCDC_SC_CODE=\${atptCode}&SD_SCHUL_CODE=\${schoolCode}&AA_FROM_YMD=\${fromYmd}&AA_TO_YMD=\${toYmd}\`;
        const res = await fetch(url);
        const data = await res.json();

        let events = [];

        if (data.SchoolSchedule && data.SchoolSchedule[1] && data.SchoolSchedule[1].row) {
          const rows = data.SchoolSchedule[1].row;
          events = rows.map(row => {
            const isoDate = \`\${row.AA_YMD.substring(0,4)}-\${row.AA_YMD.substring(4,6)}-\${row.AA_YMD.substring(6,8)}\`;
            const cat = getCategoryInfo(row.EVENT_NM, row.SBTR_DD_SC_NM);
            return {
              title: row.EVENT_NM,
              start: isoDate,
              backgroundColor: cat.bg,
              textColor: cat.text,
              borderColor: cat.border,
              extendedProps: {
                categoryLabel: cat.label,
                sbtr: row.SBTR_DD_SC_NM,
                raw: row
              }
            };
          });
        }

        // FullCalendar 데이터 업데이트
        if (calendar) {
          calendar.removeAllEvents();
          calendar.addEventSource(events);
        }
      } catch (err) {
        console.error(err);
        alert('학사일정을 가져오는 도중 오류가 발생했습니다.');
      } finally {
        spinner.classList.add('hidden');
      }
    }

    // 3. FullCalendar 초기화
    document.addEventListener('DOMContentLoaded', function() {
      const calendarEl = document.getElementById('calendar');
      calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        locale: 'ko',
        headerToolbar: {
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,listMonth'
        },
        buttonText: {
          today: '오늘',
          month: '월간',
          list: '목록'
        },
        events: [],
        eventClick: function(info) {
          showEventModal(info.event);
        }
      });
      calendar.render();
    });

    // 4. 모달 팝업 제어
    function showEventModal(event) {
      document.getElementById('eventModal').classList.remove('hidden');
      document.getElementById('modalEventTitle').innerText = event.title;
      document.getElementById('modalEventDate').innerText = event.startStr;
      document.getElementById('modalSchoolName').innerText = currentSchool ? currentSchool.SCHUL_NM : '학교';
      document.getElementById('modalCategoryBadge').innerText = event.extendedProps.categoryLabel || '학사일정';
      document.getElementById('modalSubtr').innerText = event.extendedProps.sbtr || '정보없음';
    }

    function closeModal() {
      document.getElementById('eventModal').classList.add('hidden');
    }

    // 5. 다크모드 토글
    function toggleTheme() {
      document.documentElement.classList.toggle('dark');
      const btn = document.getElementById('themeToggleBtn');
      if (document.documentElement.classList.contains('dark')) {
        btn.innerText = '☀️ 라이트모드';
      } else {
        btn.innerText = '🌙 다크모드';
      }
    }
  </script>
</body>
</html>`;
}
