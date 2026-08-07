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
