import { useEffect, useState } from 'react';

export interface TimetableCell {
  label: string;
  colSpan?: number;
  tone?: 'lab' | 'muted' | 'accent' | 'default';
}

export type DayCode = 'SUN' | 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT';
export type SectionCode = 'CS2A' | 'CS2B' | 'CS2C';

export interface SectionTimetableData {
  section: SectionCode;
  room: string;
  coordinator: string;
  mentors: string;
  subjectLeads: string;
  rows: Array<{
    day: Exclude<DayCode, 'SUN' | 'SAT'>;
    morning: TimetableCell[];
    midday: TimetableCell[];
    afternoon: TimetableCell[];
  }>;
  saturday: TimetableCell[];
}

export const SECTION_TIMETABLES: Record<SectionCode, SectionTimetableData> = {
  CS2A: {
    section: 'CS2A',
    room: 'C-213',
    coordinator: 'Mr. Adithya M.S',
    mentors: 'T1: Ms. Ranjitha J · T2: Ms. Shalini M R',
    subjectLeads:
      'DCS: Mrs. Savitha K C · COA: Mr. Ravinandan R Jannu · OOPS: Mr. Adithya M S · OS: Mrs. Sindhu R.R',
    rows: [
      {
        day: 'MON',
        morning: [{ label: 'DSC (T)' }, { label: 'COA (L)' }],
        midday: [{ label: 'OOPS-PBL' }, { label: 'OS (L)' }, { label: 'Library Visit', tone: 'muted' }],
        afternoon: [{ label: 'Yoga / Gymnasium', colSpan: 3 }],
      },
      {
        day: 'TUE',
        morning: [{ label: 'OOPS(L)' }, { label: 'DSC(L)' }],
        midday: [
          { label: 'OOPS Lab -B2 / OS Lab -B1', colSpan: 2, tone: 'lab' },
          { label: 'Library Visit', tone: 'muted' },
        ],
        afternoon: [{ label: 'GMU Student Affairs Club Activities', colSpan: 3 }],
      },
      {
        day: 'WED',
        morning: [{ label: 'COA (L)' }, { label: 'OOPS(L)' }],
        midday: [
          { label: 'DSC(T)' },
          { label: 'OOPS Lab -B1 / OS Lab -B2', colSpan: 2, tone: 'lab' },
        ],
        afternoon: [{ label: 'Mentor / Mentee Interaction', colSpan: 3 }],
      },
      {
        day: 'THU',
        morning: [{ label: 'COA-PBL' }, { label: 'OOPS(T)' }],
        midday: [{ label: 'DSC(L)' }, { label: 'OOPS (T)' }, { label: 'COA-PBL' }],
        afternoon: [{ label: 'OS(L)' }, { label: 'COA(L)' }, { label: 'OS-PBL' }],
      },
      {
        day: 'FRI',
        morning: [{ label: 'OS-PBL' }, { label: 'DSC(L)' }],
        midday: [{ label: 'OOPS-PBL' }, { label: 'COA(L)' }, { label: 'OS(L)' }],
        afternoon: [{ label: 'Yoga / Sport / Club Activity', colSpan: 3 }],
      },
    ],
    saturday: [
      { label: '—', tone: 'muted' },
      { label: 'LS (L)' },
      { label: 'TC — Technical Skills (Ms. Sanjana A T)', colSpan: 4, tone: 'accent' },
      { label: 'Half-Day Schedule', colSpan: 4, tone: 'muted' },
    ],
  },
  CS2B: {
    section: 'CS2B',
    room: 'C-214',
    coordinator: 'Ms. Latha K B',
    mentors: 'T1: Ms. Deepthi H G · T2: Ms. Shalini M R',
    subjectLeads:
      'DCS: Mrs. Savitha K C · COA: Mr. Ravinandan R Jannu · OOPS: Ms. Latha K B · OS: Mrs. Sindhu R.R',
    rows: [
      {
        day: 'MON',
        morning: [{ label: 'OOPS Lab-B2 / OS Lab-B1', colSpan: 2, tone: 'lab' }],
        midday: [{ label: 'DSC(L)' }, { label: 'COA(L)' }, { label: 'Library Visit', tone: 'muted' }],
        afternoon: [
          { label: 'OOPS Lab-B1 / OS Lab-B2', colSpan: 2, tone: 'lab' },
          { label: 'Mentors Mentees', tone: 'muted' },
        ],
      },
      {
        day: 'TUE',
        morning: [{ label: 'OS(L)' }, { label: 'COA(L)' }],
        midday: [{ label: 'OOPS-PBL' }, { label: 'DSC(L)' }, { label: 'OOPS(L)' }],
        afternoon: [{ label: 'DSC(L)', colSpan: 2 }, { label: 'Yoga/Gym' }],
      },
      {
        day: 'WED',
        morning: [{ label: 'DSC(L)' }, { label: 'OS-PBL' }],
        midday: [{ label: 'COA(L)' }, { label: 'OOPS-PBL' }, { label: 'COA-PBL' }],
        afternoon: [{ label: 'OOPS(T)' }, { label: 'GMU Student Affairs Club', colSpan: 2 }],
      },
      {
        day: 'THU',
        morning: [{ label: 'OOPS(T)' }, { label: 'OS(L)' }],
        midday: [{ label: 'COA-PBL' }, { label: 'OS-PBL' }, { label: 'DSC(T)' }],
        afternoon: [{ label: 'ACM Student Chapter (SIH / Falcon Bakes)', colSpan: 3 }],
      },
      {
        day: 'FRI',
        morning: [{ label: 'COA(L)' }, { label: 'LS(L)' }],
        midday: [{ label: 'OS(L)' }, { label: 'OOPS(L)' }, { label: 'Library Visit', tone: 'muted' }],
        afternoon: [{ label: 'Yoga / Sports / Club Activity', colSpan: 3 }],
      },
    ],
    saturday: [
      { label: 'TC — Technical Skills (Ms. Sanjana A T)', colSpan: 6, tone: 'accent' },
      { label: 'Half-Day Schedule', colSpan: 4, tone: 'muted' },
    ],
  },
  CS2C: {
    section: 'CS2C',
    room: 'C-215',
    coordinator: 'Ms. Harshitha H.V',
    mentors: 'T1: Ms. Deepthi H G · T2: Mrs. Supriya M K',
    subjectLeads:
      'DCS: Mrs. Savitha K C · COA: Ms. Saima Anjum · OOPS: Ms. Harshitha H.V · OS: Dr. Shivanagowda G M',
    rows: [
      {
        day: 'MON',
        morning: [{ label: 'OOPS(L)' }, { label: 'COA (L)' }],
        midday: [{ label: 'OS (L)' }, { label: 'COA-PBL' }, { label: 'DSC(L)' }],
        afternoon: [{ label: 'Mentora / GMUTutor / Lakshya / AI Tutor Activity', colSpan: 3 }],
      },
      {
        day: 'TUE',
        morning: [{ label: 'OOPS(T)' }, { label: 'OS-PBL' }],
        midday: [{ label: 'OOPS(T)' }, { label: 'COA (L)' }, { label: 'Library Visit', tone: 'muted' }],
        afternoon: [{ label: 'GMU Student Affairs Club Activities', colSpan: 3 }],
      },
      {
        day: 'WED',
        morning: [{ label: 'OS (L)' }, { label: 'OOPS-PBL' }],
        midday: [{ label: 'OS-PBL' }, { label: 'COA (L)' }, { label: 'DSC(L)' }],
        afternoon: [
          { label: 'OOPS LAB - B1 / OS LAB - B2', colSpan: 2, tone: 'lab' },
          { label: 'Library Visit', tone: 'muted' },
        ],
      },
      {
        day: 'THU',
        morning: [{ label: 'DSC(T)' }, { label: 'OOPS-PBL' }],
        midday: [{ label: 'OS(L)' }, { label: 'COA-PBL' }, { label: 'Library Visit', tone: 'muted' }],
        afternoon: [{ label: 'COA(L)' }, { label: 'DSC(T)' }, { label: 'OOPS(L)' }],
      },
      {
        day: 'FRI',
        morning: [{ label: 'OOPS Lab - B2 / OS Lab - B1', colSpan: 2, tone: 'lab' }],
        midday: [{ label: 'LS (L)' }, { label: 'DSC(L)' }, { label: 'Club Activity' }],
        afternoon: [{ label: 'YOGA / SPORTS / CLUB ACTIVITY', colSpan: 3 }],
      },
    ],
    saturday: [
      { label: 'TC — Technical Skills (Ms. Sanjana A T)', colSpan: 6, tone: 'accent' },
      { label: 'Half-Day Schedule', colSpan: 4, tone: 'muted' },
    ],
  },
};

export const PERIOD_SLOTS = [
  { slotIndex: 0, hour: 1, periodLabel: '1st Hour', timeRange: '8:00 AM – 8:50 AM', startMin: 8 * 60, endMin: 8 * 60 + 50 },
  { slotIndex: 1, hour: 2, periodLabel: '2nd Hour', timeRange: '8:50 AM – 9:40 AM', startMin: 8 * 60 + 50, endMin: 9 * 60 + 40 },
  { slotIndex: 2, hour: 3, periodLabel: '3rd Hour', timeRange: '10:10 AM – 11:00 AM', startMin: 10 * 60 + 10, endMin: 11 * 60 },
  { slotIndex: 3, hour: 4, periodLabel: '4th Hour', timeRange: '11:00 AM – 11:50 AM', startMin: 11 * 60, endMin: 11 * 60 + 50 },
  { slotIndex: 4, hour: 5, periodLabel: '5th Hour', timeRange: '11:50 AM – 12:40 PM', startMin: 11 * 60 + 50, endMin: 12 * 60 + 40 },
  { slotIndex: 5, hour: 6, periodLabel: '6th Hour', timeRange: '1:40 PM – 2:30 PM', startMin: 13 * 60 + 40, endMin: 14 * 60 + 30 },
  { slotIndex: 6, hour: 7, periodLabel: '7th Hour', timeRange: '2:30 PM – 3:20 PM', startMin: 14 * 60 + 30, endMin: 15 * 60 + 20 },
  { slotIndex: 7, hour: 8, periodLabel: '8th Hour', timeRange: '3:20 PM – 4:10 PM', startMin: 15 * 60 + 20, endMin: 16 * 60 + 10 },
] as const;

const JS_DAY_TO_CODE: DayCode[] = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAY_ORDER: Array<Exclude<DayCode, 'SUN'>> = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export function useLiveClock(intervalMs = 15000): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}

export function getDayCode(now: Date = new Date()): DayCode {
  return JS_DAY_TO_CODE[now.getDay()] ?? 'MON';
}

export function getLocalDateInputValue(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTimeGreeting(now: Date = new Date()): string {
  const hr = now.getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatLiveHeaderTimestamp(now: Date = new Date()): string {
  const datePart = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
  });
  const timePart = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

export function formatDurationCompact(totalMinutes: number): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

export function getCurrentPeriodSlot(now: Date = new Date()) {
  const day = getDayCode(now);
  if (day === 'SUN') return null;
  const currentMin = now.getHours() * 60 + now.getMinutes();
  return (
    PERIOD_SLOTS.find((slot) => {
      if (day === 'SAT' && slot.slotIndex > 5) return false;
      return currentMin >= slot.startMin && currentMin < slot.endMin;
    }) ?? null
  );
}

interface FacultyRule {
  sections: SectionCode[];
  match: (label: string) => boolean;
}

const isOops = (label: string) => /\boops\b|oops-/i.test(label);
const isDsc = (label: string) => /\b(dsc|dcs)\b|dsc\(/i.test(label);
const isCoa = (label: string) => /\bcoa\b|coa-/i.test(label);
const isOs = (label: string) => /\bos\b|os-|os\(/i.test(label);
const isTc = (label: string) => /\btc\b|technical skills/i.test(label);
const isLs = (label: string) => /\bls\b|life-skills/i.test(label);
const isYg = (label: string) => /yoga|gym/i.test(label);
const isMentor = (label: string) => /mentor/i.test(label);

const FACULTY_SUBJECT_RULES: Record<string, FacultyRule> = {
  F25CS001: { sections: ['CS2B'], match: isOops },
  F25CS002: { sections: ['CS2A'], match: (l) => isOops(l) || isMentor(l) },
  F25CS003: { sections: ['CS2C'], match: isOops },
  F25CS004: { sections: ['CS2A', 'CS2B', 'CS2C'], match: isDsc },
  F25CS005: { sections: ['CS2A', 'CS2B'], match: isCoa },
  F25CS006: { sections: ['CS2C'], match: isCoa },
  F25CS007: { sections: ['CS2A', 'CS2B'], match: isOs },
  F25CS008: { sections: ['CS2C'], match: isOs },
  F25CS009: { sections: ['CS2A', 'CS2B', 'CS2C'], match: isTc },
  F25CS010: { sections: ['CS2A', 'CS2B', 'CS2C'], match: isLs },
  F25CS011: { sections: ['CS2A', 'CS2B', 'CS2C'], match: isYg },
  F25CS012: { sections: ['CS2A'], match: isMentor },
  F25CS013: { sections: ['CS2A', 'CS2B'], match: isMentor },
  F25CS014: { sections: ['CS2B', 'CS2C'], match: isMentor },
  F25CS015: { sections: ['CS2C'], match: isMentor },
};

export function doesFacultyTeachCell(
  facultyId: string | undefined,
  section: SectionCode,
  cellLabel: string
): boolean {
  if (!facultyId) return false;
  const rule = FACULTY_SUBJECT_RULES[facultyId.toUpperCase()];
  if (!rule) return false;
  if (!rule.sections.includes(section)) return false;
  return rule.match(cellLabel);
}

export interface FacultyClassSession {
  section: SectionCode;
  room: string;
  day: Exclude<DayCode, 'SUN'>;
  startSlot: number;
  endSlot: number;
  startMin: number;
  endMin: number;
  periodLabel: string;
  timeRange: string;
  label: string;
  isLab: boolean;
}

export function getFacultySessions(facultyId: string): FacultyClassSession[] {
  const sections: SectionCode[] = ['CS2A', 'CS2B', 'CS2C'];
  const result: FacultyClassSession[] = [];

  for (const sec of sections) {
    const tt = SECTION_TIMETABLES[sec];
    for (const row of tt.rows) {
      const blocks: Array<{ startOffset: number; cells: TimetableCell[] }> = [
        { startOffset: 0, cells: row.morning },
        { startOffset: 2, cells: row.midday },
        { startOffset: 5, cells: row.afternoon },
      ];

      for (const block of blocks) {
        let cursor = block.startOffset;
        for (const cell of block.cells) {
          const span = cell.colSpan ?? 1;
          const startSlot = cursor;
          const endSlot = Math.min(7, cursor + span - 1);
          cursor += span;

          if (doesFacultyTeachCell(facultyId, sec, cell.label)) {
            const firstMeta = PERIOD_SLOTS[startSlot];
            const lastMeta = PERIOD_SLOTS[endSlot];
            const startTimeStr = firstMeta.timeRange.split('–')[0].trim();
            const endTimeStr = lastMeta.timeRange.split('–')[1].trim();
            result.push({
              section: sec,
              room: tt.room,
              day: row.day,
              startSlot,
              endSlot,
              startMin: firstMeta.startMin,
              endMin: lastMeta.endMin,
              periodLabel:
                startSlot === endSlot
                  ? firstMeta.periodLabel
                  : `${firstMeta.periodLabel} – ${lastMeta.periodLabel}`,
              timeRange: `${startTimeStr} – ${endTimeStr}`,
              label: cell.label,
              isLab: cell.tone === 'lab' || /lab/i.test(cell.label),
            });
          }
        }
      }
    }

    let satCursor = 0;
    for (const cell of tt.saturday) {
      const span = cell.colSpan ?? 1;
      const startSlot = Math.min(7, satCursor);
      const endSlot = Math.min(7, satCursor + span - 1);
      satCursor += span;
      if (doesFacultyTeachCell(facultyId, sec, cell.label)) {
        const firstMeta = PERIOD_SLOTS[startSlot];
        const lastMeta = PERIOD_SLOTS[endSlot];
        const startTimeStr = firstMeta.timeRange.split('–')[0].trim();
        const endTimeStr = lastMeta.timeRange.split('–')[1].trim();
        result.push({
          section: sec,
          room: tt.room,
          day: 'SAT',
          startSlot,
          endSlot,
          startMin: firstMeta.startMin,
          endMin: lastMeta.endMin,
          periodLabel: 'Saturday Session',
          timeRange: `${startTimeStr} – ${endTimeStr}`,
          label: cell.label,
          isLab: false,
        });
      }
    }
  }

  return result;
}

export interface ActiveFacultyClassResult {
  session: FacultyClassSession;
  status: 'live' | 'upcoming' | 'next_day';
  badgeText: string;
  isLiveNow: boolean;
  isTodaySession: boolean;
}

export function getActiveFacultyClass(
  facultyId: string,
  now: Date = new Date()
): ActiveFacultyClassResult | null {
  const sessions = getFacultySessions(facultyId);
  if (sessions.length === 0) return null;

  const todayCode = getDayCode(now);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // 1. Live right now on today's real schedule
  if (todayCode !== 'SUN') {
    const liveNow = sessions.find(
      (s) => s.day === todayCode && currentMinutes >= s.startMin && currentMinutes < s.endMin
    );
    if (liveNow) {
      const minsLeft = liveNow.endMin - currentMinutes;
      return {
        session: liveNow,
        status: 'live',
        badgeText: `Live Now (${liveNow.day} · ${liveNow.timeRange} · ${formatDurationCompact(minsLeft)} left)`,
        isLiveNow: true,
        isTodaySession: true,
      };
    }

    // 2. Next upcoming class later today
    const todayUpcoming = sessions
      .filter((s) => s.day === todayCode && s.startMin > currentMinutes)
      .sort((a, b) => a.startMin - b.startMin)[0];
    if (todayUpcoming) {
      const minsUntil = todayUpcoming.startMin - currentMinutes;
      return {
        session: todayUpcoming,
        status: 'upcoming',
        badgeText: `Upcoming Today (${todayUpcoming.day} · ${todayUpcoming.timeRange} · in ${formatDurationCompact(minsUntil)})`,
        isLiveNow: false,
        isTodaySession: true,
      };
    }
  }

  // 3. Find the earliest next teaching day after today
  const jsDay = now.getDay(); // 0=SUN..6=SAT
  for (let offset = 1; offset <= 7; offset++) {
    const nextCode = JS_DAY_TO_CODE[(jsDay + offset) % 7];
    if (nextCode === 'SUN') continue;
    const nextDaySessions = sessions
      .filter((s) => s.day === nextCode)
      .sort((a, b) => a.startMin - b.startMin);
    if (nextDaySessions.length > 0) {
      const nextSession = nextDaySessions[0];
      const dayTag = offset === 1 ? `Tomorrow (${nextSession.day})` : nextSession.day;
      return {
        session: nextSession,
        status: 'next_day',
        badgeText: `Next Class: ${dayTag} · ${nextSession.timeRange}`,
        isLiveNow: false,
        isTodaySession: false,
      };
    }
  }

  const fallback = sessions[0];
  return {
    session: fallback,
    status: 'next_day',
    badgeText: `Next Class: ${fallback.day} · ${fallback.timeRange}`,
    isLiveNow: false,
    isTodaySession: false,
  };
}

export interface SectionCoordinatorEntry {
  section: SectionCode;
  facultyIds: string[];
  label: string;
}

export interface FacultyCourseAllocation {
  code: string;
  shortCode: string;
  name: string;
  credits: string;
  coordinators: SectionCoordinatorEntry[];
}

export const FACULTY_COURSE_ALLOCATIONS: FacultyCourseAllocation[] = [
  {
    code: 'UE25CS2301',
    shortCode: 'DCS',
    name: 'Discrete Structure for Computer Science (DCS)',
    credits: '4 Cr (L:3, T:2, P:0)',
    coordinators: [
      { section: 'CS2A', facultyIds: ['F25CS004'], label: 'Mrs. Savitha K C' },
      { section: 'CS2B', facultyIds: ['F25CS004'], label: 'Mrs. Savitha K C' },
      { section: 'CS2C', facultyIds: ['F25CS004'], label: 'Mrs. Savitha K C' },
    ],
  },
  {
    code: 'UE25CS2302',
    shortCode: 'COA',
    name: 'Computer Organization and Architecture (COA)',
    credits: '4 Cr (L:4, T:0, P:0)',
    coordinators: [
      { section: 'CS2A', facultyIds: ['F25CS005'], label: 'Mr. Ravinandan R Jannu' },
      { section: 'CS2B', facultyIds: ['F25CS005'], label: 'Mr. Ravinandan R Jannu' },
      { section: 'CS2C', facultyIds: ['F25CS006'], label: 'Ms. Saima Anjum' },
    ],
  },
  {
    code: 'UE25CS2303',
    shortCode: 'OOPS',
    name: 'Object Oriented Programming with Practice in Java (OOPS)',
    credits: '4 Cr (L:2, T:2, P:2)',
    coordinators: [
      { section: 'CS2A', facultyIds: ['F25CS002'], label: 'Mr. Adithya M.S' },
      { section: 'CS2B', facultyIds: ['F25CS001'], label: 'Ms. Latha K B' },
      { section: 'CS2C', facultyIds: ['F25CS003'], label: 'Ms. Harshitha H.V' },
    ],
  },
  {
    code: 'UE25CS2304',
    shortCode: 'OS',
    name: 'Operating System (OS)',
    credits: '4 Cr (L:3, T:0, P:2)',
    coordinators: [
      { section: 'CS2A', facultyIds: ['F25CS007'], label: 'Mrs. Sindhu R.R' },
      { section: 'CS2B', facultyIds: ['F25CS007'], label: 'Mrs. Sindhu R.R' },
      { section: 'CS2C', facultyIds: ['F25CS008'], label: 'Dr. Shivanagowda G M' },
    ],
  },
  {
    code: 'CS25TSCS03',
    shortCode: 'TC',
    name: 'Technical Skills (TC)',
    credits: '2 Cr (L:0, T:0, P:2)',
    coordinators: [
      { section: 'CS2A', facultyIds: ['F25CS009'], label: 'Ms. Sanjana A T' },
      { section: 'CS2B', facultyIds: ['F25CS009'], label: 'Ms. Sanjana A T' },
      { section: 'CS2C', facultyIds: ['F25CS009'], label: 'Ms. Sanjana A T' },
    ],
  },
  {
    code: 'PS25CASP02',
    shortCode: 'LS',
    name: 'Life-skills (LS)',
    credits: '1 Cr (L:1, T:0, P:0)',
    coordinators: [
      { section: 'CS2A', facultyIds: ['F25CS010'], label: 'Mr. Govinda Leeladhara Joshi' },
      { section: 'CS2B', facultyIds: ['F25CS010'], label: 'Mr. Govinda Leeladhara Joshi' },
      { section: 'CS2C', facultyIds: ['F25CS010'], label: 'Mr. Govinda Leeladhara Joshi' },
    ],
  },
  {
    code: 'SE25SADS01',
    shortCode: 'YG',
    name: 'Yoga / Gymnasium (YG)',
    credits: '1 Cr (L:0, T:0, P:2)',
    coordinators: [
      { section: 'CS2A', facultyIds: ['F25CS011'], label: 'Ms. Nanditha G' },
      { section: 'CS2B', facultyIds: ['F25CS011'], label: 'Ms. Nanditha G' },
      { section: 'CS2C', facultyIds: ['F25CS011'], label: 'Ms. Nanditha G' },
    ],
  },
  {
    code: 'MENTOR-III',
    shortCode: 'MENTOR',
    name: 'Student Mentorship & Academic Advising (Batches T1 & T2)',
    credits: 'Mentorship · Sem III',
    coordinators: [
      {
        section: 'CS2A',
        facultyIds: ['F25CS012', 'F25CS013'],
        label: 'T1: Ms. Ranjitha J · T2: Ms. Shalini M R',
      },
      {
        section: 'CS2B',
        facultyIds: ['F25CS014', 'F25CS013'],
        label: 'T1: Ms. Deepthi H G · T2: Ms. Shalini M R',
      },
      {
        section: 'CS2C',
        facultyIds: ['F25CS014', 'F25CS015'],
        label: 'T1: Ms. Deepthi H G · T2: Mrs. Supriya M K',
      },
    ],
  },
];

export function getCoursesForFaculty(facultyId: string): FacultyCourseAllocation[] {
  const upper = facultyId.trim().toUpperCase();
  const matched = FACULTY_COURSE_ALLOCATIONS.filter((course) =>
    course.coordinators.some((c) => c.facultyIds.includes(upper))
  );
  return matched.length > 0 ? matched : [FACULTY_COURSE_ALLOCATIONS[2]];
}

export function getSectionCourses(section: SectionCode) {
  return FACULTY_COURSE_ALLOCATIONS.filter((c) => c.code !== 'MENTOR-III').map((course) => {
    const coord = course.coordinators.find((c) => c.section === section);
    return {
      code: course.code,
      shortCode: course.shortCode,
      name: course.name,
      credits: course.credits,
      coordinator: coord?.label ?? 'Department Faculty',
    };
  });
}

function resolveCellLead(section: SectionCode, label: string, tt: SectionTimetableData): string {
  if (isOops(label) && isOs(label)) {
    const oopsLead = getSectionCourses(section).find((c) => c.shortCode === 'OOPS')?.coordinator;
    const osLead = getSectionCourses(section).find((c) => c.shortCode === 'OS')?.coordinator;
    return `${oopsLead ?? 'OOPS Faculty'} / ${osLead ?? 'OS Faculty'}`;
  }
  if (isOops(label)) {
    return `${getSectionCourses(section).find((c) => c.shortCode === 'OOPS')?.coordinator ?? tt.coordinator} · UE25CS2303`;
  }
  if (isDsc(label)) {
    return `${getSectionCourses(section).find((c) => c.shortCode === 'DCS')?.coordinator ?? 'Mrs. Savitha K C'} · UE25CS2301`;
  }
  if (isCoa(label)) {
    return `${getSectionCourses(section).find((c) => c.shortCode === 'COA')?.coordinator ?? 'COA Faculty'} · UE25CS2302`;
  }
  if (isOs(label)) {
    return `${getSectionCourses(section).find((c) => c.shortCode === 'OS')?.coordinator ?? 'OS Faculty'} · UE25CS2304`;
  }
  if (isTc(label)) return 'Ms. Sanjana A T · CS25TSCS03';
  if (isLs(label)) return 'Mr. Govinda Leeladhara Joshi · PS25CASP02';
  if (isYg(label)) return 'Ms. Nanditha G · SE25SADS01';
  if (isMentor(label)) return tt.mentors;
  return `Room ${tt.room} · ${section}`;
}

export interface StudentDayPeriod {
  startSlot: number;
  endSlot: number;
  startMin: number;
  endMin: number;
  time: string;
  periodLabel: string;
  subject: string;
  meta: string;
  variant: 'completed' | 'ongoing' | 'upcoming' | 'scheduled';
  badgeText: string;
}

export function getSectionDaySchedule(
  section: SectionCode,
  now: Date = new Date()
): {
  displayDay: Exclude<DayCode, 'SUN'>;
  isActualToday: boolean;
  periods: StudentDayPeriod[];
} {
  const tt = SECTION_TIMETABLES[section];
  const todayCode = getDayCode(now);
  const isActualToday = todayCode !== 'SUN';
  const displayDay: Exclude<DayCode, 'SUN'> = isActualToday ? todayCode : 'MON';
  const currentMin = now.getHours() * 60 + now.getMinutes();

  const rawPeriods: Array<{
    startSlot: number;
    endSlot: number;
    label: string;
    tone?: TimetableCell['tone'];
  }> = [];

  if (displayDay === 'SAT') {
    let cursor = 0;
    for (const cell of tt.saturday) {
      const span = cell.colSpan ?? 1;
      const startSlot = Math.min(7, cursor);
      const endSlot = Math.min(7, cursor + span - 1);
      cursor += span;
      if (cell.label !== '—' && !/Half-Day/i.test(cell.label)) {
        rawPeriods.push({ startSlot, endSlot, label: cell.label, tone: cell.tone });
      }
    }
  } else {
    const row = tt.rows.find((r) => r.day === displayDay) ?? tt.rows[0];
    const blocks: Array<{ startOffset: number; cells: TimetableCell[] }> = [
      { startOffset: 0, cells: row.morning },
      { startOffset: 2, cells: row.midday },
      { startOffset: 5, cells: row.afternoon },
    ];
    for (const block of blocks) {
      let cursor = block.startOffset;
      for (const cell of block.cells) {
        const span = cell.colSpan ?? 1;
        const startSlot = cursor;
        const endSlot = Math.min(7, cursor + span - 1);
        cursor += span;
        rawPeriods.push({ startSlot, endSlot, label: cell.label, tone: cell.tone });
      }
    }
  }

  let markedNextUpcoming = false;
  const periods: StudentDayPeriod[] = rawPeriods.map((item) => {
    const firstMeta = PERIOD_SLOTS[item.startSlot];
    const lastMeta = PERIOD_SLOTS[item.endSlot];
    const startTimeStr = firstMeta.timeRange.split('–')[0].trim();
    const endTimeStr = lastMeta.timeRange.split('–')[1].trim();

    let variant: StudentDayPeriod['variant'] = 'scheduled';
    let badgeText = isActualToday ? 'Scheduled' : `Scheduled (${displayDay})`;

    if (isActualToday) {
      if (currentMin >= lastMeta.endMin) {
        variant = 'completed';
        badgeText = 'Completed';
      } else if (currentMin >= firstMeta.startMin && currentMin < lastMeta.endMin) {
        variant = 'ongoing';
        badgeText = 'Ongoing Now';
      } else if (!markedNextUpcoming) {
        markedNextUpcoming = true;
        variant = 'upcoming';
        badgeText = `In ${formatDurationCompact(firstMeta.startMin - currentMin)}`;
      }
    }

    return {
      startSlot: item.startSlot,
      endSlot: item.endSlot,
      startMin: firstMeta.startMin,
      endMin: lastMeta.endMin,
      time: startTimeStr,
      periodLabel: `${startTimeStr} – ${endTimeStr}`,
      subject: item.label,
      meta: resolveCellLead(section, item.label, tt),
      variant,
      badgeText,
    };
  });

  return {
    displayDay,
    isActualToday,
    periods,
  };
}

export function getFacultyDayDisplay(
  facultyId: string,
  now: Date = new Date()
): {
  displayDay: Exclude<DayCode, 'SUN'>;
  isActualToday: boolean;
  sessions: FacultyClassSession[];
} {
  const all = getFacultySessions(facultyId);
  const todayCode = getDayCode(now);
  const isActualToday = todayCode !== 'SUN';

  if (isActualToday) {
    const todaySessions = all
      .filter((s) => s.day === todayCode)
      .sort((a, b) => a.startMin - b.startMin);
    if (todaySessions.length > 0) {
      return { displayDay: todayCode, isActualToday: true, sessions: todaySessions };
    }
  }

  const jsDay = now.getDay();
  for (let offset = 1; offset <= 7; offset++) {
    const candidate = JS_DAY_TO_CODE[(jsDay + offset) % 7];
    if (candidate === 'SUN') continue;
    const matched = all
      .filter((s) => s.day === candidate)
      .sort((a, b) => a.startMin - b.startMin);
    if (matched.length > 0) {
      return { displayDay: candidate, isActualToday: false, sessions: matched };
    }
  }

  const firstDay = DAY_ORDER.find((d) => all.some((s) => s.day === d)) ?? 'MON';
  return {
    displayDay: firstDay,
    isActualToday: todayCode === firstDay,
    sessions: all.filter((s) => s.day === firstDay).sort((a, b) => a.startMin - b.startMin),
  };
}
