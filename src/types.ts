export interface SchoolInfo {
  ATPT_OFCDC_SC_CODE: string;
  ATPT_OFCDC_SC_NM: string;
  SD_SCHUL_CODE: string;
  SCHUL_NM: string;
  ENG_SCHUL_NM?: string;
  SCHUL_KND_SC_NM: string;
  LCTN_SC_NM: string;
  JU_ORG_NM?: string;
  ORG_TELNO?: string;
  HMPG_ADRES?: string;
  ORG_RDNMA?: string;
  COEDU_SC_NM?: string;
}

export interface NeisScheduleRow {
  ATPT_OFCDC_SC_CODE: string;
  ATPT_OFCDC_SC_NM: string;
  SD_SCHUL_CODE: string;
  SCHUL_NM: string;
  AY: string;
  AA_YMD: string; // YYYYMMDD
  EVENT_NM: string;
  EVENT_CNTNT?: string | null;
  ONE_GRADE_EVENT_YN?: string;
  TW_GRADE_EVENT_YN?: string;
  THREE_GRADE_EVENT_YN?: string;
  FR_GRADE_EVENT_YN?: string;
  FIV_GRADE_EVENT_YN?: string;
  SIX_GRADE_EVENT_YN?: string;
  SBTR_DD_SC_NM: string; // e.g. "수업일수포함", "휴업일", "공휴일"
}

export type EventCategory = 'exam' | 'vacation' | 'holiday' | 'activity' | 'general';

export interface CalendarEventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: EventCategory;
  categoryLabel: string;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  originalRow: NeisScheduleRow;
}

export interface AppSettings {
  apiKey: string;
  theme: 'light' | 'dark';
}

export interface NeisMealRow {
  ATPT_OFCDC_SC_CODE: string;
  ATPT_OFCDC_SC_NM: string;
  SD_SCHUL_CODE: string;
  SCHUL_NM: string;
  MMEAL_SC_CODE: string; // "1": 조식, "2": 중식, "3": 석식
  MMEAL_SC_NM: string;   // "조식", "중식", "석식"
  MLSV_YMD: string;      // YYYYMMDD
  MLSV_FND_YMD?: string;
  DDISH_NM: string;      // Menu html/text string e.g. "쌀밥<br/>차돌된장찌개 (5.6.13)<br/>..."
  ORGC_INFO?: string;    // 원산지 정보
  CAL_INFO?: string;     // 칼로리 정보 e.g. "650.5 Kcal"
  NTR_INFO?: string;     // 영양정보
}

export interface DishInfo {
  name: string;
  allergies: number[];
}

export interface MealItem {
  id: string;
  ymd: string;           // YYYY-MM-DD
  rawYmd: string;        // YYYYMMDD
  mealCode: string;      // "1", "2", "3"
  mealName: string;      // "조식", "중식", "석식"
  dishes: DishInfo[];    // Cleaned dish names with parsed allergy numbers
  rawDishes: string;     // Original string
  calories?: string;     // "650.5 Kcal"
  origin?: string;       // Origin info
  nutrition?: string;    // Nutrition info
}
