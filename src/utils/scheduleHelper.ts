import { NeisScheduleRow, CalendarEventItem, EventCategory, SchoolInfo, NeisMealRow, MealItem, DishInfo } from '../types';

export const ALLERGY_MAP: Record<number, string> = {
  1: '난류(계란)',
  2: '우유',
  3: '메밀',
  4: '땅콩',
  5: '대두(콩)',
  6: '밀',
  7: '고등어',
  8: '게',
  9: '새우',
  10: '돼지고기',
  11: '복숭아',
  12: '토마토',
  13: '아황산류',
  14: '호두',
  15: '닭고기',
  16: '쇠고기',
  17: '오징어',
  18: '조개류(굴/전복/홍합)',
  19: '잣',
};

// Parse dish string like "차돌된장찌개 (5.6.13.16)<br/>돈육불고기 (1.5.6.10)"
export function parseDishes(rawDishStr: string): DishInfo[] {
  if (!rawDishStr) return [];

  // Replace <br/>, <br>, \n with newlines
  const lines = rawDishStr
    .replace(/<br\s*\/?>/gi, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line) => {
    // Extract allergy numbers inside parentheses e.g. (1.5.6.10) or (5,6,13)
    const match = line.match(/\(([\d\.\,\s]+)\)/);
    let allergies: number[] = [];

    if (match) {
      const numbersStr = match[1];
      allergies = numbersStr
        .split(/[\.\,]/)
        .map((num) => parseInt(num.trim(), 10))
        .filter((num) => !isNaN(num) && num >= 1 && num <= 19);
    }

    // Clean dish name by removing parentheses with numbers
    const cleanName = line.replace(/\(([\d\.\,\s]+)\)/, '').trim();

    return {
      name: cleanName,
      allergies,
    };
  });
}

// Transform NEIS Meal rows to MealItem objects
export function transformMealRows(rows: NeisMealRow[]): MealItem[] {
  return rows.map((row) => {
    const isoDate = formatYmdToIso(row.MLSV_YMD);
    const parsedDishes = parseDishes(row.DDISH_NM);

    return {
      id: `${row.MLSV_YMD}-${row.MMEAL_SC_CODE}`,
      ymd: isoDate,
      rawYmd: row.MLSV_YMD,
      mealCode: row.MMEAL_SC_CODE,
      mealName: row.MMEAL_SC_NM || (row.MMEAL_SC_CODE === '1' ? '조식' : row.MMEAL_SC_CODE === '2' ? '중식' : '석식'),
      dishes: parsedDishes,
      rawDishes: row.DDISH_NM,
      calories: row.CAL_INFO,
      origin: row.ORGC_INFO ? row.ORGC_INFO.replace(/<br\s*\/?>/gi, '\n') : undefined,
      nutrition: row.NTR_INFO ? row.NTR_INFO.replace(/<br\s*\/?>/gi, '\n') : undefined,
    };
  });
}

// Fetch Meal from API
export async function fetchSchoolMeal(
  atptCode: string,
  schoolCode: string,
  apiKey: string,
  fromYmd: string,
  toYmd: string
): Promise<MealItem[]> {
  try {
    const url = `/api/neis/meal?atptCode=${encodeURIComponent(atptCode)}&schoolCode=${encodeURIComponent(schoolCode)}&fromYmd=${fromYmd}&toYmd=${toYmd}&apiKey=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }
    const data = await response.json();

    if (data.mealServiceDietInfo && data.mealServiceDietInfo[1] && data.mealServiceDietInfo[1].row) {
      return transformMealRows(data.mealServiceDietInfo[1].row as NeisMealRow[]);
    }

    return [];
  } catch (err) {
    console.warn('Backend proxy meal fetch failed, attempting direct fetch:', err);
    const directUrl = `https://open.neis.go.kr/hub/mealServiceDietInfo?KEY=${encodeURIComponent(apiKey)}&Type=json&pIndex=1&pSize=1000&ATPT_OFCDC_SC_CODE=${encodeURIComponent(atptCode)}&SD_SCHUL_CODE=${encodeURIComponent(schoolCode)}&MLSV_FROM_YMD=${fromYmd}&MLSV_TO_YMD=${toYmd}`;
    const resp = await fetch(directUrl);
    const data = await resp.json();

    if (data.mealServiceDietInfo && data.mealServiceDietInfo[1] && data.mealServiceDietInfo[1].row) {
      return transformMealRows(data.mealServiceDietInfo[1].row as NeisMealRow[]);
    }
    return [];
  }
}

export function getEventCategory(eventName: string, sbtrDdScNm: string = ''): {
  category: EventCategory;
  categoryLabel: string;
  lightBg: string;
  lightText: string;
  lightBorder: string;
  darkBg: string;
  darkText: string;
  darkBorder: string;
} {
  const name = eventName.toLowerCase();
  const sbtr = sbtrDdScNm.toLowerCase();

  // 1. 시험 / 평가 (Exam)
  if (
    name.includes('시험') ||
    name.includes('고사') ||
    name.includes('평가') ||
    name.includes('모의') ||
    name.includes('중간') ||
    name.includes('기말') ||
    name.includes('수능') ||
    name.includes('성취도')
  ) {
    return {
      category: 'exam',
      categoryLabel: '시험 / 평가',
      lightBg: '#FFE4E6', // rose-100
      lightText: '#9F1239', // rose-800
      lightBorder: '#FDA4AF', // rose-300
      darkBg: '#881337', // rose-900
      darkText: '#FECDD3', // rose-200
      darkBorder: '#F43F5E', // rose-500
    };
  }

  // 2. 방학 / 휴업 (Vacation & Days off)
  if (
    name.includes('방학') ||
    name.includes('휴업') ||
    name.includes('개교기념') ||
    name.includes('재량') ||
    name.includes('석면') ||
    sbtr.includes('휴업')
  ) {
    return {
      category: 'vacation',
      categoryLabel: '방학 / 휴업일',
      lightBg: '#D1FAE5', // emerald-100
      lightText: '#065F46', // emerald-800
      lightBorder: '#6EE7B7', // emerald-300
      darkBg: '#064E3B', // emerald-900
      darkText: '#A7F3D0', // emerald-200
      darkBorder: '#10B981', // emerald-500
    };
  }

  // 3. 공휴일 / 국경일 (National Holidays)
  if (
    name.includes('삼일절') ||
    name.includes('어린이날') ||
    name.includes('석가') ||
    name.includes('부처') ||
    name.includes('현충일') ||
    name.includes('광복절') ||
    name.includes('개천절') ||
    name.includes('한글날') ||
    name.includes('성탄절') ||
    name.includes('설날') ||
    name.includes('추석') ||
    name.includes('신정') ||
    name.includes('공휴일') ||
    sbtr.includes('공휴일')
  ) {
    return {
      category: 'holiday',
      categoryLabel: '공휴일 / 국경일',
      lightBg: '#FEF3C7', // amber-100
      lightText: '#92400E', // amber-800
      lightBorder: '#FCD34D', // amber-300
      darkBg: '#78350F', // amber-900
      darkText: '#FDE68A', // amber-200
      darkBorder: '#F59E0B', // amber-500
    };
  }

  // 4. 행사 / 수련 / 체육 (School Events & Activities)
  if (
    name.includes('입학') ||
    name.includes('졸업') ||
    name.includes('체험') ||
    name.includes('수련') ||
    name.includes('체육') ||
    name.includes('축제') ||
    name.includes('동아리') ||
    name.includes('총회') ||
    name.includes('대회') ||
    name.includes('오리엔테이션') ||
    name.includes('선거')
  ) {
    return {
      category: 'activity',
      categoryLabel: '학교 행사 / 체험',
      lightBg: '#E0E7FF', // indigo-100
      lightText: '#3730A3', // indigo-800
      lightBorder: '#A5B4FC', // indigo-300
      darkBg: '#312E81', // indigo-900
      darkText: '#C7D2FE', // indigo-200
      darkBorder: '#6366F1', // indigo-500
    };
  }

  // 5. 기타 일반 학사일정 (General)
  return {
    category: 'general',
    categoryLabel: '일반 학사일정',
    lightBg: '#E0F2FE', // sky-100
    lightText: '#075985', // sky-800
    lightBorder: '#7DD3FC', // sky-300
    darkBg: '#0C4A6E', // sky-900
    darkText: '#BAE6FD', // sky-200
    darkBorder: '#38BDF8', // sky-500
  };
}

// Convert YYYYMMDD to YYYY-MM-DD
export function formatYmdToIso(ymd: string): string {
  if (!ymd || ymd.length !== 8) return ymd;
  return `${ymd.substring(0, 4)}-${ymd.substring(4, 6)}-${ymd.substring(6, 8)}`;
}

// Pretty Korean date display e.g. 2026년 3월 2일 (월)
export function formatKoreanDate(isoOrYmd: string): string {
  let ymd = isoOrYmd.replace(/-/g, '');
  if (ymd.length !== 8) return isoOrYmd;
  const year = parseInt(ymd.substring(0, 4), 10);
  const month = parseInt(ymd.substring(4, 6), 10);
  const day = parseInt(ymd.substring(6, 8), 10);
  const dateObj = new Date(year, month - 1, day);
  const dayOfWeekNames = ['일', '월', '화', '수', '목', '금', '토'];
  const dayOfWeek = dayOfWeekNames[dateObj.getDay()];
  return `${year}년 ${month}월 ${day}일 (${dayOfWeek})`;
}

// Transform NEIS schedule rows to FullCalendar Event items
export function transformScheduleToEvents(
  rows: NeisScheduleRow[],
  isDarkMode: boolean
): CalendarEventItem[] {
  return rows.map((row, index) => {
    const isoDate = formatYmdToIso(row.AA_YMD);
    const catInfo = getEventCategory(row.EVENT_NM, row.SBTR_DD_SC_NM);

    const bg = isDarkMode ? catInfo.darkBg : catInfo.lightBg;
    const text = isDarkMode ? catInfo.darkText : catInfo.lightText;
    const border = isDarkMode ? catInfo.darkBorder : catInfo.lightBorder;

    return {
      id: `${row.AA_YMD}-${index}-${row.EVENT_NM}`,
      title: row.EVENT_NM,
      date: isoDate,
      category: catInfo.category,
      categoryLabel: catInfo.categoryLabel,
      backgroundColor: bg,
      borderColor: border,
      textColor: text,
      originalRow: row,
    };
  });
}

// Fetch Schools from API
export async function searchSchools(schoolName: string, apiKey: string): Promise<SchoolInfo[]> {
  const query = schoolName.trim();
  if (!query) return [];

  try {
    // Try Express backend endpoint
    const response = await fetch(`/api/neis/school-info?schoolName=${encodeURIComponent(query)}&apiKey=${encodeURIComponent(apiKey)}`);
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }
    const data = await response.json();

    if (data.schoolInfo && data.schoolInfo[1] && data.schoolInfo[1].row) {
      return data.schoolInfo[1].row as SchoolInfo[];
    }

    if (data.RESULT && data.RESULT.MESSAGE) {
      throw new Error(data.RESULT.MESSAGE);
    }

    return [];
  } catch (err) {
    console.warn('Backend proxy fetch failed, attempting client-side fetch:', err);
    // Fallback to client-side direct call
    const directUrl = `https://open.neis.go.kr/hub/schoolInfo?KEY=${encodeURIComponent(apiKey)}&Type=json&pIndex=1&pSize=50&SCHUL_NM=${encodeURIComponent(query)}`;
    const resp = await fetch(directUrl);
    const data = await resp.json();

    if (data.schoolInfo && data.schoolInfo[1] && data.schoolInfo[1].row) {
      return data.schoolInfo[1].row as SchoolInfo[];
    }
    return [];
  }
}

// Fetch Schedule from API
export async function fetchSchoolSchedule(
  atptCode: string,
  schoolCode: string,
  apiKey: string,
  fromYmd: string,
  toYmd: string
): Promise<NeisScheduleRow[]> {
  try {
    const url = `/api/neis/schedule?atptCode=${encodeURIComponent(atptCode)}&schoolCode=${encodeURIComponent(schoolCode)}&fromYmd=${fromYmd}&toYmd=${toYmd}&apiKey=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }
    const data = await response.json();

    if (data.SchoolSchedule && data.SchoolSchedule[1] && data.SchoolSchedule[1].row) {
      return data.SchoolSchedule[1].row as NeisScheduleRow[];
    }

    return [];
  } catch (err) {
    console.warn('Backend proxy schedule fetch failed, attempting direct fetch:', err);
    const directUrl = `https://open.neis.go.kr/hub/SchoolSchedule?KEY=${encodeURIComponent(apiKey)}&Type=json&pIndex=1&pSize=1000&ATPT_OFCDC_SC_CODE=${encodeURIComponent(atptCode)}&SD_SCHUL_CODE=${encodeURIComponent(schoolCode)}&AA_FROM_YMD=${fromYmd}&AA_TO_YMD=${toYmd}`;
    const resp = await fetch(directUrl);
    const data = await resp.json();

    if (data.SchoolSchedule && data.SchoolSchedule[1] && data.SchoolSchedule[1].row) {
      return data.SchoolSchedule[1].row as NeisScheduleRow[];
    }
    return [];
  }
}
