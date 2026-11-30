import React, { useEffect, useRef, useState } from 'react';
import type { AnnouncementItem, LostFoundItem, ResourceBookingItem, UserProfileSettings } from '../types/campus';
import {
  doesFacultyTeachCell,
  getActiveFacultyClass,
  getCurrentPeriodSlot,
  getDayCode,
  getLocalDateInputValue,
  SECTION_TIMETABLES,
  useLiveClock,
  type FacultyClassSession,
  type SectionTimetableData,
  type TimetableCell,
} from '../utils/facultySchedule';
import { StatusBadge, TiltCard } from './PortalUI';

function cellToneClass(tone: TimetableCell['tone'], isToday?: boolean, isFirst?: boolean): string {
  if (tone === 'lab') return 'bg-info-subtle/40 font-medium text-text-primary';
  if (tone === 'accent') return 'bg-primary-subtle/40 font-medium text-accent-cobalt';
  if (tone === 'muted') return 'text-text-muted';
  if (isToday && isFirst) return 'font-semibold text-accent-cobalt';
  return '';
}

function SectionTimetableBlock({
  data,
  now,
  facultyId,
  activeSession,
  isActiveSessionLive,
}: {
  data: SectionTimetableData;
  now: Date;
  facultyId?: string;
  activeSession?: FacultyClassSession | null;
  isActiveSessionLive?: boolean;
}) {
  const todayCode = getDayCode(now);
  const currentSlot = getCurrentPeriodSlot(now);

  const renderRowCells = (
    cells: TimetableCell[],
    startOffset: number,
    rowDay: string,
    isToday: boolean,
    keyPrefix: string
  ) => {
    let cursor = startOffset;
    return cells.map((cell, i) => {
      const span = cell.colSpan ?? 1;
      const cellStartSlot = cursor;
      const cellEndSlot = cursor + span - 1;
      cursor += span;

      const isMyClass = doesFacultyTeachCell(facultyId, data.section, cell.label);
      const isStudentLivePeriod =
        !facultyId &&
        isToday &&
        currentSlot !== null &&
        currentSlot.slotIndex >= cellStartSlot &&
        currentSlot.slotIndex <= cellEndSlot &&
        cell.label !== '—' &&
        !/Half-Day/i.test(cell.label);

      const isFacultyActivePeriod =
        Boolean(facultyId) &&
        Boolean(activeSession) &&
        activeSession!.section === data.section &&
        activeSession!.day === rowDay &&
        activeSession!.startSlot === cellStartSlot;

      const isLiveHighlight = isStudentLivePeriod || (isFacultyActivePeriod && isActiveSessionLive);
      const isNextHighlight = isFacultyActivePeriod && !isActiveSessionLive;

      let highlightClass = cellToneClass(cell.tone, isToday, keyPrefix === 'm' && i === 0);
      if (isLiveHighlight) {
        highlightClass =
          'bg-amber-400/25 dark:bg-amber-500/20 ring-2 ring-inset ring-amber-500 font-bold text-text-primary shadow-[inset_0_0_18px_rgba(245,158,11,0.25)]';
      } else if (isNextHighlight) {
        highlightClass =
          'bg-amber-400/15 dark:bg-amber-500/10 ring-1 ring-inset ring-amber-500/70 font-semibold text-text-primary';
      } else if (isMyClass) {
        highlightClass =
          'bg-primary-subtle/80 border border-primary-border/60 font-semibold text-accent-cobalt';
      }

      return (
        <td
          key={`${keyPrefix}-${i}`}
          colSpan={cell.colSpan}
          className={`px-3 py-3 transition-colors ${highlightClass}`}
        >
          <div className="flex flex-col items-center justify-center gap-1">
            <span>{cell.label}</span>
            {isLiveHighlight && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold uppercase tracking-wide shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-pulse" />
                Live Now
              </span>
            )}
            {isNextHighlight && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/40 text-[10px] font-bold uppercase tracking-wide">
                Next Class
              </span>
            )}
          </div>
        </td>
      );
    });
  };

  const isSatToday = todayCode === 'SAT';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-md bg-primary-subtle text-accent-cobalt border border-primary-border text-[12px] font-bold tracking-[0.25px]">
            Section {data.section}
          </span>
          <h3 className="font-headline text-[18px] leading-[24px] font-bold text-text-primary">
            Sem III · {data.section} (Room {data.room})
          </h3>
        </div>
        <div className="text-[12px] text-text-muted">
          Class Coordinator: <strong className="text-text-primary">{data.coordinator}</strong> · {data.mentors}
        </div>
      </div>

      <TiltCard className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[960px]">
          <thead className="bg-light-background border-b border-border text-[11px] leading-[14px] font-semibold text-text-muted uppercase tracking-[0.25px]">
            <tr>
              <th className="px-3 py-3">Day</th>
              <th className="px-3 py-3 tabular-nums">8:00–8:50</th>
              <th className="px-3 py-3 tabular-nums">8:50–9:40</th>
              <th className="px-3 py-3 tabular-nums">9:40–10:10</th>
              <th className="px-3 py-3 tabular-nums">10:10–11:00</th>
              <th className="px-3 py-3 tabular-nums">11:00–11:50</th>
              <th className="px-3 py-3 tabular-nums">11:50–12:40</th>
              <th className="px-3 py-3 tabular-nums">12:40–1:40</th>
              <th className="px-3 py-3 tabular-nums">1:40–2:30</th>
              <th className="px-3 py-3 tabular-nums">2:30–3:20</th>
              <th className="px-3 py-3 tabular-nums">3:20–4:10</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light text-[12px] leading-[16px] text-center">
            {data.rows.map((row, rowIdx) => {
              const isToday = todayCode === row.day;
              return (
                <tr key={row.day} className={isToday ? 'bg-primary-subtle/35' : ''}>
                  <td
                    className={`px-3 py-3 text-left whitespace-nowrap ${
                      isToday ? 'font-bold text-accent-cobalt' : 'font-semibold text-text-primary'
                    }`}
                  >
                    {isToday ? `${row.day} (Today)` : row.day}
                  </td>
                  {renderRowCells(row.morning, 0, row.day, isToday, 'm')}
                  {rowIdx === 0 && (
                    <td
                      rowSpan={5}
                      className="px-2 py-3 bg-light-background text-text-muted text-[11px] font-semibold"
                    >
                      TEA
                      <br />
                      BREAK
                    </td>
                  )}
                  {renderRowCells(row.midday, 2, row.day, isToday, 'mid')}
                  {rowIdx === 0 && (
                    <td
                      rowSpan={5}
                      className="px-2 py-3 bg-light-background text-text-muted text-[11px] font-semibold"
                    >
                      LUNCH
                      <br />
                      BREAK
                    </td>
                  )}
                  {renderRowCells(row.afternoon, 5, row.day, isToday, 'a')}
                </tr>
              );
            })}
            <tr className={isSatToday ? 'bg-primary-subtle/35' : ''}>
              <td
                className={`px-3 py-3 text-left whitespace-nowrap ${
                  isSatToday ? 'font-bold text-accent-cobalt' : 'font-semibold text-text-primary'
                }`}
              >
                {isSatToday ? 'SAT (Today)' : 'SAT'}
              </td>
              {renderRowCells(data.saturday, 0, 'SAT', isSatToday, 'sat')}
            </tr>
          </tbody>
        </table>
      </TiltCard>

      <p className="text-[12px] text-text-muted">{data.subjectLeads}</p>
    </div>
  );
}

export function WeeklyTimetableView({
  title,
  section = 'CS2B',
}: {
  title: string;
  section?: 'CS2A' | 'CS2B' | 'CS2C';
}) {
  const now = useLiveClock(15000);
  const data = SECTION_TIMETABLES[section];
  const currentSlot = getCurrentPeriodSlot(now);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            {title}
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            GM University · Sem III · Section {data.section} · Room {data.room} · Class Coordinator: {data.coordinator}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface border border-border text-[12px] font-semibold text-text-secondary tabular-nums">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>
            {currentSlot
              ? `Live Period: ${currentSlot.periodLabel} (${currentSlot.timeRange})`
              : `${getDayCode(now)} · Outside Class Hours`}
          </span>
        </div>
      </div>
      <SectionTimetableBlock data={data} now={now} />
    </div>
  );
}

export function FacultyAllTimetablesView({
  facultyId,
  facultyName,
  onJumpToAttendance,
}: {
  facultyId?: string;
  facultyName?: string;
  onJumpToAttendance?: (section: 'CS2A' | 'CS2B' | 'CS2C') => void;
}) {
  const now = useLiveClock(15000);
  const sections: Array<'CS2A' | 'CS2B' | 'CS2C'> = ['CS2A', 'CS2B', 'CS2C'];
  const activeClass = facultyId ? getActiveFacultyClass(facultyId, now) : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            Sem III CSE Timetables — CS2A, CS2B &amp; CS2C
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            GM University · Academic Year 2026-27 · Scheme 2026 ·{' '}
            {facultyName
              ? `Real-time schedule for ${facultyName} (${facultyId})`
              : 'All 3rd Semester CSE section schedules stacked sequentially.'}
          </p>
        </div>

        {facultyId && (
          <div className="flex flex-wrap items-center gap-3 text-[12px]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-500/60 text-text-primary font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              Live / Next Class
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-subtle border border-primary-border text-accent-cobalt font-semibold">
              <span className="w-2 h-2 rounded-full bg-primary" />
              Your Classes / Labs
            </span>
          </div>
        )}
      </div>

      {activeClass && (
        <div
          className={`p-4 sm:p-5 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${
            activeClass.isLiveNow
              ? 'bg-amber-400/15 dark:bg-amber-500/15 border-amber-500/60'
              : 'bg-light-surface border-border'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                activeClass.isLiveNow
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-primary-subtle text-accent-cobalt border border-primary-border'
              }`}
            >
              <span className="material-symbols-outlined">
                {activeClass.isLiveNow ? 'notifications_active' : 'schedule'}
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-bold text-text-primary">
                  {activeClass.isTodaySession
                    ? 'You have a Class to take!'
                    : 'No class right now — Next Scheduled Class'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    activeClass.isLiveNow
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-primary-subtle text-accent-cobalt border border-primary-border'
                  }`}
                >
                  {activeClass.badgeText}
                </span>
              </div>
              <p className="text-[13.5px] text-text-secondary mt-0.5">
                in <strong className="text-text-primary">{activeClass.session.section}</strong> ({activeClass.session.label}) · Room{' '}
                <strong className="text-text-primary">{activeClass.session.room}</strong> · {activeClass.session.periodLabel}
              </p>
            </div>
          </div>

          {onJumpToAttendance && (
            <button
              type="button"
              onClick={() => onJumpToAttendance(activeClass.session.section)}
              className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 17 }}>
                fact_check
              </span>
              <span>Take {activeClass.session.section} Attendance</span>
            </button>
          )}
        </div>
      )}

      <div className="space-y-10">
        {sections.map((sec) => (
          <SectionTimetableBlock
            key={sec}
            data={SECTION_TIMETABLES[sec]}
            now={now}
            facultyId={facultyId}
            activeSession={activeClass?.session ?? null}
            isActiveSessionLive={activeClass?.isLiveNow ?? false}
          />
        ))}
      </div>
    </div>
  );
}

export function ResourceBookingView({
  title,
  bookings,
  requesterName,
  onAddBooking,
}: {
  title: string;
  bookings: ResourceBookingItem[];
  requesterName: string;
  onAddBooking: (resource: string, date: string, timeSlot: string, purpose: string) => void;
}) {
  const [resource, setResource] = useState('Seminar Hall B (Capacity: 120)');
  const [date, setDate] = useState(() => getLocalDateInputValue());
  const [timeSlot, setTimeSlot] = useState('02:00 PM - 04:00 PM');
  const [purpose, setPurpose] = useState('Department Workshop');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanResource = resource.split(' (')[0];
    const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    onAddBooking(cleanResource, formattedDate, timeSlot, purpose.trim() || 'Academic Session');
  };

  const myBookings = bookings.filter(
    (b) => b.requestedBy.toLowerCase() === requesterName.toLowerCase() || b.id === 'bk-3'
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
          {title}
        </h2>
        <p className="text-[14px] leading-[20px] text-text-muted mt-1">
          Reserve eligible classrooms, laboratories, and seminar halls.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TiltCard className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-[16px] leading-[24px] font-semibold text-text-primary">Reserve a Resource</h3>
            <div>
              <label className="block text-[14px] leading-[20px] font-semibold text-text-secondary mb-1">
                Resource
              </label>
              <select
                value={resource}
                onChange={(e) => setResource(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary focus:border-primary"
              >
                <option>Seminar Hall B (Capacity: 120)</option>
                <option>Computing Lab 2 (60 Workstations)</option>
                <option>Classroom 204 (Projector + Audio)</option>
              </select>
            </div>
            <div>
              <label className="block text-[14px] leading-[20px] font-semibold text-text-secondary mb-1">
                Purpose
              </label>
              <input
                type="text"
                required
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g., Robotics Club Demo"
                className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary focus:border-primary"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[14px] leading-[20px] font-semibold text-text-secondary mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-[14px] leading-[20px] font-semibold text-text-secondary mb-1">
                  Time Slot
                </label>
                <input
                  type="text"
                  required
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary focus:border-primary"
                />
              </div>
            </div>
            <button
              type="submit"
              className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-semibold whitespace-nowrap shrink-0"
            >
              Submit Booking
            </button>
          </form>
        </TiltCard>

        <TiltCard className="p-6 space-y-3">
          <h3 className="text-[16px] leading-[24px] font-semibold text-text-primary">My Bookings</h3>
          {myBookings.length === 0 ? (
            <p className="text-[14px] text-text-muted py-4">No resource bookings submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {myBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="glossy-inset p-4 rounded-lg bg-light-background border border-border-light flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-text-primary truncate">
                      {booking.resource} · {booking.purpose}
                    </div>
                    <div className="text-[12px] text-text-muted tabular-nums mt-0.5">
                      {booking.date} · {booking.timeSlot}
                    </div>
                  </div>
                  <StatusBadge
                    text={booking.status}
                    variant={
                      booking.status === 'Confirmed'
                        ? 'success'
                        : booking.status === 'Declined'
                          ? 'error'
                          : 'warning'
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </TiltCard>
      </div>
    </div>
  );
}

export function ProfileView({
  name,
  id,
  email,
  dept,
  roleLine,
  restrictionNote,
  profileSettings,
  onUpdateProfileSettings,
  onNotify,
}: {
  name: string;
  id: string;
  email: string;
  dept: string;
  roleLine: string;
  restrictionNote: string;
  profileSettings: UserProfileSettings;
  onUpdateProfileSettings: (updates: Partial<UserProfileSettings>) => void;
  onNotify?: (msg: string) => void;
}) {
  const [phoneInput, setPhoneInput] = useState(profileSettings.phone);
  const [emergencyInput, setEmergencyInput] = useState(profileSettings.emergencyContact);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPhoneInput(profileSettings.phone);
    setEmergencyInput(profileSettings.emergencyContact);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordFeedback(null);
  }, [id, profileSettings.phone, profileSettings.emergencyContact]);

  const initials = name
    .split(' ')
    .filter((p) => p.length > 0 && !p.endsWith('.'))
    .map((p) => p[0])
    .slice(0, 2)
    .join('');

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify?.('Please select an image file for your profile photo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfileSettings({ photoUrl: reader.result });
        onNotify?.('Profile photo updated.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveContacts = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfileSettings({
      phone: phoneInput.trim(),
      emergencyContact: emergencyInput.trim(),
    });
    onNotify?.('Phone & Emergency Contact numbers saved.');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (currentPassword !== profileSettings.password) {
      setPasswordFeedback({
        type: 'error',
        text: 'Current password is incorrect.',
      });
      return;
    }
    if (newPassword.trim().length < 6) {
      setPasswordFeedback({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'New password and confirmation do not match.',
      });
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'New password must be different from your current password.',
      });
      return;
    }

    onUpdateProfileSettings({ password: newPassword });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordFeedback({
      type: 'success',
      text: 'Password changed successfully.',
    });
    onNotify?.('Password updated successfully.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
          My Profile
        </h2>
        <p className="text-[14px] leading-[20px] text-text-muted mt-1">
          Manage your profile photo, contact numbers, emergency contact, and account password.
        </p>
      </div>

      {/* Profile Header & Editable Photo */}
      <TiltCard className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              {profileSettings.photoUrl ? (
                <img
                  src={profileSettings.photoUrl}
                  alt={name}
                  className="w-20 h-20 rounded-full object-cover border-2 border-primary/50 shadow-sm"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-primary text-on-primary flex items-center justify-center text-[24px] font-bold shadow-sm">
                  {initials}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Edit profile photo"
                aria-label="Edit profile photo"
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary hover:bg-primary-hover text-on-primary border-2 border-light-surface flex items-center justify-center shadow-md transition-colors"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                  edit
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </div>

            <div className="min-w-0">
              <h3 className="font-headline text-[20px] leading-[26px] font-semibold text-text-primary truncate">
                {name}
              </h3>
              <p className="text-[14px] leading-[20px] text-text-muted mt-0.5">
                {roleLine} · {id}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg border border-border bg-light-background hover:border-primary text-[12px] font-semibold text-text-primary inline-flex items-center gap-1.5 transition-colors"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 15 }}>
                    photo_camera
                  </span>
                  <span>Edit Profile Photo</span>
                </button>
                {profileSettings.photoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProfileSettings({ photoUrl: undefined });
                      onNotify?.('Profile photo reset to initials.');
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-border text-[12px] font-semibold text-text-muted hover:text-error transition-colors"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border-light">
          <div>
            <div className="text-[11px] font-semibold text-text-muted uppercase tracking-[0.25px]">Email</div>
            <div className="text-[14px] text-text-primary mt-1">{email}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-text-muted uppercase tracking-[0.25px]">
              Department
            </div>
            <div className="text-[14px] text-text-primary mt-1">{dept}</div>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-info-subtle border border-info-border text-info text-[13px] leading-[19px]">
          {restrictionNote}
        </div>
      </TiltCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Numbers Card */}
        <TiltCard className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-accent-cobalt">call</span>
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
              Contact Details
            </h3>
          </div>
          <form onSubmit={handleSaveContacts} className="space-y-4">
            <div>
              <label
                htmlFor={`profile-phone-${id}`}
                className="block text-[13px] font-semibold text-text-secondary mb-1.5"
              >
                Phone No
              </label>
              <input
                id={`profile-phone-${id}`}
                type="tel"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+91 98450 11223"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary tabular-nums focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor={`profile-emergency-${id}`}
                className="block text-[13px] font-semibold text-text-secondary mb-1.5"
              >
                Emergency Contact No
              </label>
              <input
                id={`profile-emergency-${id}`}
                type="tel"
                required
                value={emergencyInput}
                onChange={(e) => setEmergencyInput(e.target.value)}
                placeholder="+91 98450 99887"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary tabular-nums focus:border-primary"
              />
            </div>

            <button
              type="submit"
              className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                save
              </span>
              <span>Save Contact Info</span>
            </button>
          </form>
        </TiltCard>

        {/* Change Password Card */}
        <TiltCard className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-accent-cobalt">lock_reset</span>
              <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
                Change Password
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="text-[12px] font-semibold text-accent-cobalt hover:underline inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                {showPasswords ? 'visibility_off' : 'visibility'}
              </span>
              <span>{showPasswords ? 'Hide' : 'Show'}</span>
            </button>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <div>
              <label
                htmlFor={`profile-cur-pw-${id}`}
                className="block text-[13px] font-semibold text-text-secondary mb-1"
              >
                Current Password
              </label>
              <input
                id={`profile-cur-pw-${id}`}
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor={`profile-new-pw-${id}`}
                className="block text-[13px] font-semibold text-text-secondary mb-1"
              >
                New Password
              </label>
              <input
                id={`profile-new-pw-${id}`}
                type={showPasswords ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor={`profile-confirm-pw-${id}`}
                className="block text-[13px] font-semibold text-text-secondary mb-1"
              >
                Confirm New Password
              </label>
              <input
                id={`profile-confirm-pw-${id}`}
                type={showPasswords ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary focus:border-primary"
              />
            </div>

            {passwordFeedback && (
              <div
                className={`px-3 py-2 rounded-lg text-[12px] font-medium border ${
                  passwordFeedback.type === 'error'
                    ? 'bg-error-subtle border-error-border text-error'
                    : 'bg-success-subtle border-success-border text-success'
                }`}
              >
                {passwordFeedback.text}
              </div>
            )}

            <button
              type="submit"
              className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                key
              </span>
              <span>Update Password</span>
            </button>
          </form>
        </TiltCard>
      </div>
    </div>
  );
}

export function LostFoundView({
  items,
  onOpenReportLost,
  onViewLostItem,
  onToggleLostFoundClaim,
}: {
  items: LostFoundItem[];
  onOpenReportLost: () => void;
  onViewLostItem: (item: LostFoundItem) => void;
  onToggleLostFoundClaim: (id: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            Lost &amp; Found
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            Report missing or found belongings with photos and details, inspect items, or submit an ownership claim.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenReportLost}
          className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined">add_a_photo</span>
          <span>Report Lost / Found Item</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {items.map((item) => (
          <SharedLostFoundCard
            key={item.id}
            item={item}
            onView={() => onViewLostItem(item)}
            onToggleClaim={() => onToggleLostFoundClaim(item.id)}
          />
        ))}
      </div>
    </div>
  );
}

function SharedLostFoundCard({
  item,
  onView,
  onToggleClaim,
}: {
  item: LostFoundItem;
  onView: () => void;
  onToggleClaim: () => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <TiltCard className="overflow-hidden flex flex-col justify-between">
      <div>
        <button
          type="button"
          onClick={onView}
          className="group relative block w-full aspect-[4/3] bg-light-background border-b border-border-light overflow-hidden text-left"
          aria-label={`View details for ${item.title}`}
        >
          {item.photoUrl && !imgError ? (
            <img
              src={item.photoUrl}
              alt={item.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-text-muted px-4 text-center">
              <span className="material-symbols-outlined text-accent-cobalt" style={{ fontSize: 32 }}>
                photo_camera
              </span>
              <span className="text-[12px] font-medium text-text-secondary truncate max-w-full">
                {item.title}
              </span>
            </div>
          )}
        </button>

        <div className="p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <StatusBadge
              text={item.claimedOrMatched ? 'Under Review' : item.type}
              variant={
                item.claimedOrMatched ? 'info' : item.type === 'Found' ? 'success' : 'error'
              }
            />
            <span className="text-[12px] text-text-muted tabular-nums">{item.date}</span>
          </div>
          <h3 className="text-[16px] leading-[22px] font-semibold text-text-primary">{item.title}</h3>
          <p className="text-[12px] text-text-muted flex items-center gap-1">
            <span className="material-symbols-outlined text-accent-cobalt shrink-0" style={{ fontSize: 15 }}>
              location_on
            </span>
            <span className="truncate">{item.location}</span>
          </p>
          <p className="text-[13px] leading-[19px] text-text-secondary line-clamp-2">
            {item.description}
          </p>
          {item.reportedBy && (
            <p className="text-[11px] text-text-muted pt-0.5 truncate">
              Reported by: <strong className="text-text-secondary">{item.reportedBy}</strong>
            </p>
          )}
        </div>
      </div>

      <div className="px-5 pb-5 pt-1 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onView}
          className="px-3.5 py-2 rounded-lg border border-border bg-light-background text-[13px] font-semibold text-text-primary hover:border-primary hover:text-accent-cobalt flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 17 }}>
            visibility
          </span>
          <span>View</span>
        </button>
        <button
          type="button"
          disabled={item.claimedOrMatched}
          onClick={onToggleClaim}
          className={`flex-1 py-2 px-3 rounded-lg text-[13px] font-semibold border transition-colors whitespace-nowrap truncate ${
            item.claimedOrMatched
              ? 'border-info-border bg-info-subtle text-info cursor-default'
              : item.type === 'Found'
                ? 'border-primary text-accent-cobalt hover:bg-primary-subtle'
                : 'border-border text-text-primary hover:bg-light-background'
          }`}
        >
          {item.claimedOrMatched
            ? 'Logged with Desk'
            : item.type === 'Found'
              ? 'Submit Claim'
              : 'I Found This'}
        </button>
      </div>
    </TiltCard>
  );
}

export function AnnouncementsView({
  mode,
  announcements,
  studentSection,
  facultyAccountId,
  onAddAnnouncement,
  onDeleteAnnouncement,
}: {
  mode: 'student' | 'faculty';
  announcements: AnnouncementItem[];
  studentSection?: 'CS2A' | 'CS2B' | 'CS2C';
  facultyAccountId?: string;
  onAddAnnouncement?: (
    title: string,
    message: string,
    targetSections: Array<'CS2A' | 'CS2B' | 'CS2C'>,
    priority: 'Normal' | 'Important'
  ) => void;
  onDeleteAnnouncement?: (id: string) => void;
}) {
  const allSections: Array<'CS2A' | 'CS2B' | 'CS2C'> = ['CS2A', 'CS2B', 'CS2C'];
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [selectedSections, setSelectedSections] = useState<Array<'CS2A' | 'CS2B' | 'CS2C'>>(['CS2B']);
  const [priority, setPriority] = useState<'Normal' | 'Important'>('Normal');
  const [filterSection, setFilterSection] = useState<'All' | 'CS2A' | 'CS2B' | 'CS2C'>('All');

  const toggleSection = (sec: 'CS2A' | 'CS2B' | 'CS2C') => {
    setSelectedSections((prev) => {
      if (prev.includes(sec)) {
        return prev.length > 1 ? prev.filter((s) => s !== sec) : prev;
      }
      return [...prev, sec];
    });
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim() || selectedSections.length === 0 || !onAddAnnouncement) return;
    const ordered = allSections.filter((s) => selectedSections.includes(s));
    onAddAnnouncement(title.trim(), message.trim(), ordered, priority);
    setTitle('');
    setMessage('');
    setPriority('Normal');
  };

  const visibleAnnouncements = announcements.filter((a) => {
    if (mode === 'student' && studentSection) {
      return a.targetSections.includes(studentSection);
    }
    if (mode === 'faculty' && filterSection !== 'All') {
      return a.targetSections.includes(filterSection);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            {mode === 'student' && studentSection
              ? `Announcements — Section ${studentSection}`
              : 'Campus & Section Announcements'}
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            {mode === 'faculty'
              ? 'Publish official notices targeted to CS2A, CS2B, or CS2C students.'
              : `Official notices raised by faculty and department coordinators for Section ${studentSection ?? 'CSE'}.`}
          </p>
        </div>

        {mode === 'faculty' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'CS2A', 'CS2B', 'CS2C'] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setFilterSection(sec)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border transition-colors ${
                  filterSection === sec
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-light-surface text-text-secondary border-border hover:text-text-primary'
                }`}
              >
                {sec === 'All' ? 'All Sections' : sec}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === 'faculty' && onAddAnnouncement && (
        <TiltCard className="p-6">
          <form onSubmit={handlePublish} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-accent-cobalt">campaign</span>
                <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
                  Post New Announcement
                </h3>
              </div>
              <span className="text-[12px] text-text-muted">
                Students in selected section(s) receive this immediately
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6">
                <label className="block text-[13px] font-semibold text-text-secondary mb-1.5">
                  Announcement Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., OOPS Lab Evaluation Batch B1 Schedule"
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary focus:border-primary"
                />
              </div>

              <div className="lg:col-span-4">
                <label className="block text-[13px] font-semibold text-text-secondary mb-1.5">
                  Target Section(s)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {allSections.map((sec) => {
                    const active = selectedSections.includes(sec);
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => toggleSection(sec)}
                        className={`px-3 py-2 rounded-lg text-[13px] font-semibold border transition-colors ${
                          active
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-light-background text-text-secondary border-border hover:text-text-primary'
                        }`}
                      >
                        {sec}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setSelectedSections(['CS2A', 'CS2B', 'CS2C'])}
                    className={`px-3 py-2 rounded-lg text-[12px] font-semibold border transition-colors ${
                      selectedSections.length === 3
                        ? 'bg-primary-subtle text-accent-cobalt border-primary-border'
                        : 'bg-light-background text-text-muted border-border hover:text-text-primary'
                    }`}
                  >
                    All
                  </button>
                </div>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[13px] font-semibold text-text-secondary mb-1.5">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'Normal' | 'Important')}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary focus:border-primary"
                >
                  <option value="Normal">Normal</option>
                  <option value="Important">Important</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-text-secondary mb-1.5">
                Message Details
              </label>
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write instructions, room details, or deadlines for students..."
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-[12px] text-text-muted">
                Publishing to:{' '}
                <strong className="text-text-primary">
                  {allSections.filter((s) => selectedSections.includes(s)).join(', ')}
                </strong>
              </div>
              <button
                type="submit"
                className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                  send
                </span>
                <span>Publish Announcement</span>
              </button>
            </div>
          </form>
        </TiltCard>
      )}

      {visibleAnnouncements.length === 0 ? (
        <TiltCard className="p-8 text-center text-text-muted text-[14px]">
          No announcements posted for this section yet.
        </TiltCard>
      ) : (
        <div className="space-y-4">
          {visibleAnnouncements.map((item) => {
            const isImportant = item.priority === 'Important';
            const canDelete =
              mode === 'faculty' &&
              onDeleteAnnouncement &&
              facultyAccountId &&
              item.postedById.toUpperCase() === facultyAccountId.toUpperCase();

            return (
              <TiltCard
                key={item.id}
                className={`p-6 space-y-3 ${
                  isImportant ? 'border-amber-500/50 bg-amber-400/5 dark:bg-amber-500/5' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        text={item.priority}
                        variant={isImportant ? 'warning' : 'info'}
                      />
                      {item.targetSections.map((sec) => (
                        <span
                          key={sec}
                          className="px-2 py-0.5 rounded bg-primary-subtle text-accent-cobalt border border-primary-border text-[11px] font-bold"
                        >
                          {sec}
                        </span>
                      ))}
                    </div>
                    <h3 className="font-headline text-[18px] leading-[24px] font-bold text-text-primary pt-1">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[12px] text-text-muted tabular-nums">{item.createdAt}</span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDeleteAnnouncement(item.id)}
                        title="Delete your announcement"
                        className="p-1.5 rounded-lg border border-border text-text-muted hover:text-error hover:border-error-border transition-colors"
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                          delete
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-[14px] leading-[22px] text-text-secondary whitespace-pre-line">
                  {item.message}
                </p>

                <div className="pt-3 border-t border-border-light flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <div className="flex items-center gap-2 text-text-secondary">
                    <span className="material-symbols-outlined text-accent-cobalt" style={{ fontSize: 16 }}>
                      person
                    </span>
                    <span>
                      Raised by <strong className="text-text-primary">{item.postedByName}</strong> (
                      <span className="tabular-nums">{item.postedById}</span>) · {item.postedByRole}
                    </span>
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
