import React, { useMemo, useState } from 'react';
import type {
  ActiveAccountInfo,
  AnnouncementItem,
  AssignmentItem,
  FacultyStudent,
  LostFoundItem,
  ResourceBookingItem,
  UserProfileSettings,
} from '../types/campus';
import { ScheduleRow, StatCard, StatusBadge, TiltCard } from './PortalUI';
import {
  AnnouncementsView,
  FacultyAllTimetablesView,
  LostFoundView,
  ProfileView,
  ResourceBookingView,
} from './SharedViews';
import {
  formatDurationCompact,
  getActiveFacultyClass,
  getCoursesForFaculty,
  getCurrentPeriodSlot,
  getFacultyDayDisplay,
  getSectionCourses,
  getTimeGreeting,
} from '../utils/facultySchedule';

export function FacultyPortal({
  account,
  now,
  activeSection,
  onSwitchSection,
  onOpenCreateAssignment,
  onOpenEditAssignment,
  students,
  hourlyAttendance,
  savedAttendanceHours,
  onMarkAttendance,
  onSaveAttendance,
  assignments,
  announcements,
  onAddAnnouncement,
  onDeleteAnnouncement,
  lostFoundItems,
  onOpenReportLost,
  onToggleLostFoundClaim,
  onViewLostItem,
  bookings,
  onAddBooking,
  profileSettings,
  onUpdateProfileSettings,
  onNotify,
}: {
  account: ActiveAccountInfo;
  now: Date;
  activeSection: string;
  onSwitchSection: (section: string) => void;
  onOpenCreateAssignment: () => void;
  onOpenEditAssignment: (assignment: AssignmentItem) => void;
  students: FacultyStudent[];
  hourlyAttendance: Record<string, 'Present' | 'Late' | 'Absent'>;
  savedAttendanceHours: Record<string, boolean>;
  onMarkAttendance: (usn: string, hour: number, status: 'Present' | 'Late' | 'Absent') => void;
  onSaveAttendance: (section: 'CS2A' | 'CS2B' | 'CS2C', hour: number) => void;
  assignments: AssignmentItem[];
  announcements: AnnouncementItem[];
  onAddAnnouncement: (
    title: string,
    message: string,
    targetSections: Array<'CS2A' | 'CS2B' | 'CS2C'>,
    priority: 'Normal' | 'Important'
  ) => void;
  onDeleteAnnouncement: (id: string) => void;
  lostFoundItems: LostFoundItem[];
  onOpenReportLost: () => void;
  onToggleLostFoundClaim: (id: string) => void;
  onViewLostItem: (item: LostFoundItem) => void;
  bookings: ResourceBookingItem[];
  onAddBooking: (resource: string, date: string, timeSlot: string, purpose: string) => void;
  profileSettings: UserProfileSettings;
  onUpdateProfileSettings: (updates: Partial<UserProfileSettings>) => void;
  onNotify: (msg: string) => void;
}) {
  const [rosterQuery, setRosterQuery] = useState('');
  const [selectedStudentSection, setSelectedStudentSection] = useState<'CS2A' | 'CS2B' | 'CS2C' | null>(null);
  const [selectedAttendanceSection, setSelectedAttendanceSection] = useState<'CS2A' | 'CS2B' | 'CS2C' | null>(null);
  const [selectedAttendanceHour, setSelectedAttendanceHour] = useState<number | null>(null);

  const sectionOrder: Array<'CS2A' | 'CS2B' | 'CS2C'> = ['CS2A', 'CS2B', 'CS2C'];

  const hourSlots = [
    { hour: 1, label: '1st Hour', shortLabel: '1st Hr', time: '08:00 AM – 08:50 AM' },
    { hour: 2, label: '2nd Hour', shortLabel: '2nd Hr', time: '08:50 AM – 09:40 AM' },
    { hour: 3, label: '3rd Hour', shortLabel: '3rd Hr', time: '10:10 AM – 11:00 AM' },
    { hour: 4, label: '4th Hour', shortLabel: '4th Hr', time: '11:00 AM – 11:50 AM' },
    { hour: 5, label: '5th Hour', shortLabel: '5th Hr', time: '11:50 AM – 12:40 PM' },
    { hour: 6, label: '6th Hour', shortLabel: '6th Hr', time: '01:40 PM – 02:30 PM' },
    { hour: 7, label: '7th Hour', shortLabel: '7th Hr', time: '02:30 PM – 03:20 PM' },
    { hour: 8, label: '8th Hour', shortLabel: '8th Hr', time: '03:20 PM – 04:10 PM' },
    { hour: 9, label: '9th Hour', shortLabel: '9th Hr', time: 'Extra / Lab Session 1' },
    { hour: 10, label: '10th Hour', shortLabel: '10th Hr', time: 'Extra / Lab Session 2' },
  ];

  const sectionMeta: Record<'CS2A' | 'CS2B' | 'CS2C', { room: string; coordinator: string }> = {
    CS2A: { room: 'C-213', coordinator: 'Mr. Adithya M.S' },
    CS2B: { room: 'C-214', coordinator: 'Ms. Latha K B' },
    CS2C: { room: 'C-215', coordinator: 'Ms. Harshitha H.V' },
  };

  const indexedStudents = useMemo(
    () => students.map((student, originalIndex) => ({ student, originalIndex })),
    [students]
  );

  const activeClassResult = useMemo(() => getActiveFacultyClass(account.id, now), [account.id, now]);
  const dayDisplay = useMemo(() => getFacultyDayDisplay(account.id, now), [account.id, now]);
  const myCourses = useMemo(() => getCoursesForFaculty(account.id), [account.id]);
  const currentPeriodSlot = useMemo(() => getCurrentPeriodSlot(now), [now]);

  if (activeSection === 'dashboard') {
    const scheduleToShow = dayDisplay.sessions;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const mySectionSet = new Set<'CS2A' | 'CS2B' | 'CS2C'>();
    myCourses.forEach((c) => {
      c.coordinators.forEach((entry) => {
        if (entry.facultyIds.includes(account.id.toUpperCase())) {
          mySectionSet.add(entry.section);
        }
      });
    });
    const handledSections = Array.from(mySectionSet);
    const primarySection: 'CS2A' | 'CS2B' | 'CS2C' = handledSections[0] ?? 'CS2B';
    const handledStudents = students.filter((s) => mySectionSet.has(s.section));
    const avgAttendance =
      handledStudents.length > 0
        ? Math.round(handledStudents.reduce((acc, s) => acc + s.attendance, 0) / handledStudents.length)
        : 0;
    const lowAttCount = handledStudents.filter((s) => s.attendance < 75).length;
    const primarySectionCourses = getSectionCourses(primarySection);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
              {getTimeGreeting(now)}, {account.name}
            </h2>
            <p className="text-[14px] leading-[20px] text-text-muted mt-1">
              {account.id} · {account.roleLine}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSwitchSection('attendance')}
              className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined">fact_check</span>
              <span>Mark Attendance</span>
            </button>
            <button
              type="button"
              onClick={onOpenCreateAssignment}
              className="btn-3d-box px-4 py-2 rounded-lg text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined">add_task</span>
              <span>Create Assignment</span>
            </button>
          </div>
        </div>

        {activeClassResult && (
          <TiltCard
            className={`p-5 border-2 ${
              activeClassResult.isLiveNow
                ? 'border-amber-500/70 bg-amber-400/10 dark:bg-amber-500/10'
                : 'border-primary-border bg-primary-subtle/30'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                    activeClassResult.isLiveNow
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-primary text-on-primary'
                  }`}
                >
                  <span className="material-symbols-outlined">
                    {activeClassResult.isLiveNow ? 'notifications_active' : 'schedule'}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-headline text-[17px] leading-[22px] font-bold text-text-primary">
                      {activeClassResult.isTodaySession
                        ? 'You have a Class to take!'
                        : 'No class right now — Next Scheduled Class'}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        activeClassResult.isLiveNow
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-primary-subtle text-accent-cobalt border border-primary-border'
                      }`}
                    >
                      {activeClassResult.badgeText}
                    </span>
                  </div>
                  <p className="text-[14px] text-text-secondary mt-1">
                    in <strong className="text-text-primary">{activeClassResult.session.section}</strong> (
                    <strong className="text-text-primary">{activeClassResult.session.label}</strong>) · Room{' '}
                    <strong className="text-text-primary">{activeClassResult.session.room}</strong> ·{' '}
                    {activeClassResult.session.periodLabel}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onSwitchSection('timetable')}
                  className="btn-3d-box px-3.5 py-2 rounded-lg text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 17 }}>
                    calendar_month
                  </span>
                  <span>View Timetable</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAttendanceSection(activeClassResult.session.section);
                    setSelectedAttendanceHour(currentPeriodSlot?.hour ?? null);
                    onSwitchSection('attendance');
                  }}
                  className="glossy-primary-btn px-3.5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 17 }}>
                    fact_check
                  </span>
                  <span>Mark {activeClassResult.session.section} Attendance</span>
                </button>
              </div>
            </div>
          </TiltCard>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Assigned Subjects"
            value={String(myCourses.length)}
            sub={`Sections: ${handledSections.join(', ') || primarySection}`}
            icon="menu_book"
          />
          <StatCard
            label="Assigned Students"
            value={String(handledStudents.length)}
            sub={`${lowAttCount} below 75% attendance`}
            icon="groups"
          />
          <StatCard
            label="Live Avg Attendance"
            value={`${avgAttendance}%`}
            sub={`Across ${handledSections.length || 1} section(s)`}
            icon="fact_check"
          />
          <StatCard
            label="Today's Sessions"
            value={String(dayDisplay.isActualToday ? scheduleToShow.length : 0)}
            sub={
              dayDisplay.isActualToday
                ? `${dayDisplay.displayDay} · ${scheduleToShow.length} scheduled`
                : `Next classes on ${dayDisplay.displayDay}`
            }
            icon="schedule"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TiltCard className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
                {dayDisplay.isActualToday
                  ? `Today's Classes (${dayDisplay.displayDay} · ${account.name})`
                  : `Next Scheduled Classes (${dayDisplay.displayDay} · ${account.name})`}
              </h3>
              <button
                type="button"
                onClick={() => onSwitchSection('timetable')}
                className="text-[13px] font-semibold text-accent-cobalt hover:underline whitespace-nowrap shrink-0"
              >
                Full Timetable →
              </button>
            </div>
            <div className="space-y-3">
              {scheduleToShow.map((sess) => {
                let badgeText = `Scheduled (${sess.day})`;
                let variant: 'completed' | 'ongoing' | 'upcoming' | 'scheduled' = 'scheduled';

                if (dayDisplay.isActualToday) {
                  if (currentMinutes >= sess.endMin) {
                    badgeText = 'Completed';
                    variant = 'completed';
                  } else if (currentMinutes >= sess.startMin && currentMinutes < sess.endMin) {
                    badgeText = 'Live Now';
                    variant = 'ongoing';
                  } else {
                    badgeText = `In ${formatDurationCompact(sess.startMin - currentMinutes)}`;
                    variant = 'upcoming';
                  }
                }

                return (
                  <ScheduleRow
                    key={`${sess.section}-${sess.day}-${sess.startSlot}-${sess.label}`}
                    time={sess.timeRange.split('–')[0].trim()}
                    subject={`${sess.section} · ${sess.label}`}
                    meta={`Room ${sess.room} · ${sess.day} · ${sess.periodLabel}`}
                    badgeText={badgeText}
                    variant={variant}
                  />
                );
              })}
            </div>
          </TiltCard>

          <TiltCard className="p-6 space-y-4">
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
              Course Coordinators ({primarySection})
            </h3>
            <div className="space-y-1 text-[13px] leading-[20px]">
              {primarySectionCourses.map((c, idx) => {
                const isMine = c.coordinator.toLowerCase() === account.name.toLowerCase();
                return (
                  <div
                    key={c.code}
                    className={`flex justify-between py-1.5 gap-2 ${
                      idx < primarySectionCourses.length - 1 ? 'border-b border-border-light' : ''
                    }`}
                  >
                    <span className="font-medium text-text-primary">
                      {c.code} · {c.shortCode}
                    </span>
                    <span className={isMine ? 'text-accent-cobalt font-semibold' : 'text-text-secondary'}>
                      {c.coordinator}
                    </span>
                  </div>
                );
              })}
            </div>
          </TiltCard>
        </div>
      </div>
    );
  }

  if (activeSection === 'courses') {
    const myCourses = getCoursesForFaculty(account.id);
    const upperFacultyId = account.id.toUpperCase();

    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            My Courses — {account.name}
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            Showing your assigned subject allocation with course coordinators across CS2A, CS2B, and CS2C.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {myCourses.map((course) => {
            const mySections = course.coordinators
              .filter((c) => c.facultyIds.includes(upperFacultyId))
              .map((c) => c.section);

            return (
              <TiltCard key={course.code} className="p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-primary-subtle text-accent-cobalt text-[11px] font-bold border border-primary-border tracking-[0.25px]">
                      {course.code}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-light-background border border-border text-[12px] font-semibold text-text-primary tabular-nums">
                      {course.credits}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-headline text-[18px] leading-[24px] font-bold text-text-primary">
                      {course.name}
                    </h3>
                  </div>

                  <div className="pt-3 border-t border-border-light space-y-2">
                    <div className="text-[11px] font-semibold text-text-muted uppercase tracking-[0.25px]">
                      Course Coordinators (CS2A · CS2B · CS2C)
                    </div>
                    <div className="space-y-1.5">
                      {course.coordinators.map((entry) => {
                        const isMine = entry.facultyIds.includes(upperFacultyId);
                        return (
                          <div
                            key={entry.section}
                            className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-[13px] ${
                              isMine
                                ? 'bg-primary-subtle/80 border border-primary-border text-text-primary font-semibold'
                                : 'bg-light-background border border-border-light text-text-secondary'
                            }`}
                          >
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-bold text-accent-cobalt">{entry.section}</span>
                              {isMine && (
                                <span className="px-1.5 py-0.5 rounded bg-primary text-on-primary text-[10px] font-bold uppercase">
                                  You
                                </span>
                              )}
                            </div>
                            <span className="text-right truncate">{entry.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {mySections.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => {
                        setSelectedStudentSection(sec);
                        setRosterQuery('');
                        onSwitchSection('students');
                      }}
                      className="flex-1 min-w-[140px] py-2 px-3 rounded-lg border border-border text-[13px] font-semibold text-text-primary hover:bg-light-background hover:border-primary transition-colors"
                    >
                      View {sec} Students
                    </button>
                  ))}
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeSection === 'students') {
    if (!selectedStudentSection) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
              My Students
            </h2>
            <p className="text-[14px] leading-[20px] text-text-muted mt-1">
              Select a section card (CS2A, CS2B, or CS2C) to view enrolled student details.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sectionOrder.map((sec) => {
              const secStudents = students.filter((s) => s.section === sec);
              const lowCount = secStudents.filter((s) => s.attendance < 75).length;
              const meta = sectionMeta[sec];

              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setSelectedStudentSection(sec);
                    setRosterQuery('');
                  }}
                  className="text-left p-6 bg-light-surface border border-border rounded-xl shadow-sm hover:border-primary transition-colors flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-primary-subtle text-accent-cobalt border border-primary-border text-[12px] font-bold">
                        {sec}
                      </span>
                      <span className="text-[12px] font-medium text-text-muted">Room {meta.room}</span>
                    </div>
                    <div>
                      <h3 className="font-headline text-[20px] leading-[28px] font-bold text-text-primary">
                        Section {sec}
                      </h3>
                      <p className="text-[13px] text-text-secondary mt-0.5">
                        Coordinator: <strong className="text-text-primary">{meta.coordinator}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border-light flex items-center justify-between gap-2">
                    <div className="text-[13px] font-semibold text-text-primary tabular-nums">
                      {secStudents.length} Students
                      <span className="text-[12px] font-normal text-text-muted ml-2">
                        ({lowCount} low att.)
                      </span>
                    </div>
                    <span className="text-[12px] font-semibold text-accent-cobalt flex items-center gap-1">
                      View Details
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    const meta = sectionMeta[selectedStudentSection];
    const q = rosterQuery.trim().toLowerCase();
    const sectionRows = indexedStudents.filter(
      ({ student }) =>
        student.section === selectedStudentSection &&
        (!q ||
          student.name.toLowerCase().includes(q) ||
          student.usn.toLowerCase().includes(q) ||
          String(student.slNo).includes(q))
    );
    const totalInSection = students.filter((s) => s.section === selectedStudentSection).length;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedStudentSection(null);
                  setRosterQuery('');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-light-surface text-[12px] font-semibold text-text-secondary hover:text-text-primary hover:border-primary transition-colors"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                  arrow_back
                </span>
                <span>All Sections</span>
              </button>
              <span className="px-2.5 py-1 rounded-md bg-primary-subtle text-accent-cobalt border border-primary-border text-[12px] font-bold">
                {selectedStudentSection}
              </span>
            </div>
            <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary pt-1">
              Section {selectedStudentSection} Students ({totalInSection})
            </h2>
            <p className="text-[14px] leading-[20px] text-text-muted">
              Sem III · Room {meta.room} · Class Coordinator: {meta.coordinator} · OOPS (UE25CS2303)
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <span
              className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
              style={{ fontSize: 18 }}
            >
              search
            </span>
            <input
              type="text"
              value={rosterQuery}
              onChange={(e) => setRosterQuery(e.target.value)}
              placeholder="Filter by name or USN..."
              aria-label="Filter students by name or USN"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-light-surface text-[13px] text-text-primary focus:border-primary"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sectionOrder.map((sec) => {
            const active = selectedStudentSection === sec;
            const count = students.filter((s) => s.section === sec).length;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  setSelectedStudentSection(sec);
                  setRosterQuery('');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-light-surface text-text-secondary border-border hover:text-text-primary'
                }`}
              >
                {sec} ({count})
              </button>
            );
          })}
        </div>

        <div className="bg-light-surface border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-background border-b border-border text-[11px] font-semibold text-text-muted uppercase tracking-[0.25px]">
                <tr>
                  <th className="px-6 py-3 w-20">SL No</th>
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">USN</th>
                  <th className="px-6 py-3">Course</th>
                  <th className="px-6 py-3">Attendance</th>
                  <th className="px-6 py-3">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light text-[14px]">
                {sectionRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-text-muted text-[13px]">
                      No {selectedStudentSection} students match &ldquo;{rosterQuery}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  sectionRows.map(({ student: s }) => (
                    <tr key={s.usn} className="hover:bg-light-background/60">
                      <td className="px-6 py-3 tabular-nums text-text-muted font-medium">{s.slNo}</td>
                      <td className="px-6 py-3 font-medium text-text-primary">{s.name}</td>
                      <td className="px-6 py-3 tabular-nums text-text-secondary">{s.usn}</td>
                      <td className="px-6 py-3 text-text-secondary">{s.course}</td>
                      <td
                        className={`px-6 py-3 tabular-nums font-semibold ${
                          s.attendance < 75 ? 'text-error' : 'text-success'
                        }`}
                      >
                        {s.attendance}%
                      </td>
                      <td className="px-6 py-3">
                        <StatusBadge
                          text={s.attendance < 75 ? 'Low Attendance' : 'Good Standing'}
                          variant={s.attendance < 75 ? 'warning' : 'success'}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'attendance') {
    if (!selectedAttendanceSection) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
              Attendance Management
            </h2>
            <p className="text-[14px] leading-[20px] text-text-muted mt-1">
              Select a section card (CS2A, CS2B, or CS2C), then choose an hour (1st–10th Hour) to mark attendance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sectionOrder.map((sec) => {
              const secStudents = students.filter((s) => s.section === sec);
              const savedCount = hourSlots.filter(
                (h) => savedAttendanceHours[`${sec}:${h.hour}`]
              ).length;
              const meta = sectionMeta[sec];

              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setSelectedAttendanceSection(sec);
                    setSelectedAttendanceHour(null);
                    setRosterQuery('');
                  }}
                  className="text-left p-6 bg-light-surface border border-border rounded-xl shadow-sm hover:border-primary transition-colors flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-primary-subtle text-accent-cobalt border border-primary-border text-[12px] font-bold">
                        {sec}
                      </span>
                      <span className="text-[12px] font-medium text-text-muted">Room {meta.room}</span>
                    </div>
                    <div>
                      <h3 className="font-headline text-[20px] leading-[28px] font-bold text-text-primary">
                        Section {sec}
                      </h3>
                      <p className="text-[13px] text-text-secondary mt-0.5">
                        Coordinator: <strong className="text-text-primary">{meta.coordinator}</strong>
                      </p>
                    </div>
                    <div className="text-[12px] text-text-muted tabular-nums">
                      10 Hour Slots Available · <strong className="text-text-primary">{savedCount}/10</strong> Saved Today
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border-light flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-text-primary tabular-nums">
                      {secStudents.length} Students
                    </span>
                    <span className="text-[12px] font-semibold text-accent-cobalt flex items-center gap-1">
                      Select Hour
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    const meta = sectionMeta[selectedAttendanceSection];
    const secStudents = students.filter((s) => s.section === selectedAttendanceSection);

    if (selectedAttendanceHour === null) {
      return (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAttendanceSection(null);
                    setSelectedAttendanceHour(null);
                    setRosterQuery('');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-light-surface text-[12px] font-semibold text-text-secondary hover:text-text-primary hover:border-primary transition-colors"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    arrow_back
                  </span>
                  <span>All Sections</span>
                </button>
                <span className="px-2.5 py-1 rounded-md bg-primary-subtle text-accent-cobalt border border-primary-border text-[12px] font-bold">
                  {selectedAttendanceSection}
                </span>
              </div>
              <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary pt-1">
                Section {selectedAttendanceSection} — Select Hour
              </h2>
              <p className="text-[14px] leading-[20px] text-text-muted">
                Room {meta.room} · Coordinator: {meta.coordinator} · Choose 1st Hour to 10th Hour to mark attendance.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {sectionOrder.map((sec) => {
              const active = selectedAttendanceSection === sec;
              const count = students.filter((s) => s.section === sec).length;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setSelectedAttendanceSection(sec);
                    setSelectedAttendanceHour(null);
                    setRosterQuery('');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-light-surface text-text-secondary border-border hover:text-text-primary'
                  }`}
                >
                  {sec} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {hourSlots.map((slot) => {
              const isSaved = Boolean(savedAttendanceHours[`${selectedAttendanceSection}:${slot.hour}`]);
              const isLiveHour = currentPeriodSlot?.hour === slot.hour;
              const presentCount = secStudents.filter(
                (s) => (hourlyAttendance[`${slot.hour}:${s.usn}`] ?? s.status) === 'Present'
              ).length;

              return (
                <button
                  key={slot.hour}
                  type="button"
                  onClick={() => {
                    setSelectedAttendanceHour(slot.hour);
                    setRosterQuery('');
                  }}
                  className={`text-left p-5 bg-light-surface rounded-xl shadow-sm transition-colors flex flex-col justify-between gap-4 ${
                    isLiveHour
                      ? 'border-2 border-amber-500 ring-2 ring-amber-400/20'
                      : 'border border-border hover:border-primary'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-primary-subtle text-accent-cobalt border border-primary-border text-[11px] font-bold">
                        Hour {slot.hour}
                      </span>
                      <div className="flex items-center gap-1">
                        {isLiveHour && <StatusBadge text="Current" variant="warning" />}
                        {isSaved && <StatusBadge text="Saved" variant="success" />}
                      </div>
                    </div>
                    <h3 className="font-headline text-[17px] font-bold text-text-primary">{slot.label}</h3>
                    <p className="text-[12px] text-text-muted tabular-nums">{slot.time}</p>
                  </div>

                  <div className="pt-3 border-t border-border-light flex items-center justify-between gap-2 text-[12px]">
                    <span className="text-text-secondary tabular-nums">
                      Present: <strong className="text-text-primary">{presentCount}/{secStudents.length}</strong>
                    </span>
                    <span className="font-semibold text-accent-cobalt flex items-center gap-0.5">
                      Mark
                      <span className="material-symbols-outlined" style={{ fontSize: 15 }}>
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    const activeHourSlot = hourSlots.find((h) => h.hour === selectedAttendanceHour) ?? hourSlots[0];
    const getStatusForHour = (s: FacultyStudent) =>
      hourlyAttendance[`${selectedAttendanceHour}:${s.usn}`] ?? s.status;

    const presentCount = secStudents.filter((s) => getStatusForHour(s) === 'Present').length;
    const lateCount = secStudents.filter((s) => getStatusForHour(s) === 'Late').length;
    const absentCount = secStudents.filter((s) => getStatusForHour(s) === 'Absent').length;
    const q = rosterQuery.trim().toLowerCase();
    const sectionRows = indexedStudents.filter(
      ({ student }) =>
        student.section === selectedAttendanceSection &&
        (!q ||
          student.name.toLowerCase().includes(q) ||
          student.usn.toLowerCase().includes(q) ||
          String(student.slNo).includes(q))
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedAttendanceSection(null);
                  setSelectedAttendanceHour(null);
                  setRosterQuery('');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-light-surface text-[12px] font-semibold text-text-secondary hover:text-text-primary hover:border-primary transition-colors"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                  grid_view
                </span>
                <span>All Sections</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedAttendanceHour(null);
                  setRosterQuery('');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-light-surface text-[12px] font-semibold text-text-secondary hover:text-text-primary hover:border-primary transition-colors"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                  arrow_back
                </span>
                <span>All Hours</span>
              </button>
              <span className="px-2.5 py-1 rounded-md bg-primary-subtle text-accent-cobalt border border-primary-border text-[12px] font-bold">
                {selectedAttendanceSection} · {activeHourSlot.label}
              </span>
            </div>
            <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary pt-1">
              {selectedAttendanceSection} — {activeHourSlot.label} Attendance
            </h2>
            <p className="text-[14px] leading-[20px] text-text-muted">
              {activeHourSlot.time} · Room {meta.room} · Present: {presentCount} · Late: {lateCount} · Absent: {absentCount}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-56">
              <span
                className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
                style={{ fontSize: 18 }}
              >
                search
              </span>
              <input
                type="text"
                value={rosterQuery}
                onChange={(e) => setRosterQuery(e.target.value)}
                placeholder="Search student or USN..."
                aria-label="Search attendance roster"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-light-surface text-[13px] text-text-primary focus:border-primary"
              />
            </div>
            <button
              type="button"
              onClick={() => onSaveAttendance(selectedAttendanceSection, selectedAttendanceHour)}
              className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-semibold whitespace-nowrap shrink-0"
            >
              Save {activeHourSlot.label}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {hourSlots.map((slot) => {
            const active = selectedAttendanceHour === slot.hour;
            const isSaved = Boolean(savedAttendanceHours[`${selectedAttendanceSection}:${slot.hour}`]);
            return (
              <button
                key={slot.hour}
                type="button"
                onClick={() => setSelectedAttendanceHour(slot.hour)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-light-surface text-text-secondary border-border hover:text-text-primary'
                }`}
              >
                <span>{slot.label}</span>
                {isSaved && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      active ? 'bg-on-primary' : 'bg-success'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="bg-light-surface border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-background border-b border-border text-[11px] font-semibold text-text-muted uppercase tracking-[0.25px]">
                <tr>
                  <th className="px-6 py-3 w-20">SL No</th>
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">USN</th>
                  <th className="px-6 py-3">Current %</th>
                  <th className="px-6 py-3">Mark Status ({activeHourSlot.shortLabel})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light text-[14px]">
                {sectionRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-text-muted text-[13px]">
                      No {selectedAttendanceSection} students match &ldquo;{rosterQuery}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  sectionRows.map(({ student: s }) => {
                    const effectiveStatus = getStatusForHour(s);
                    return (
                      <tr key={s.usn} className="hover:bg-light-background/60">
                        <td className="px-6 py-3 tabular-nums text-text-muted font-medium">{s.slNo}</td>
                        <td className="px-6 py-3 font-medium text-text-primary">{s.name}</td>
                        <td className="px-6 py-3 tabular-nums text-text-secondary">{s.usn}</td>
                        <td className="px-6 py-3 tabular-nums">{s.attendance}%</td>
                        <td className="px-6 py-3">
                          <div className="inline-flex rounded-lg border border-border overflow-hidden">
                            <button
                              type="button"
                              onClick={() =>
                                onMarkAttendance(s.usn, selectedAttendanceHour, 'Present')
                              }
                              className={`px-3 py-1 text-[12px] font-semibold transition-colors ${
                                effectiveStatus === 'Present'
                                  ? 'bg-primary text-on-primary'
                                  : 'bg-light-surface text-text-secondary hover:text-text-primary'
                              }`}
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onMarkAttendance(s.usn, selectedAttendanceHour, 'Late')
                              }
                              className={`px-3 py-1 text-[12px] font-semibold border-x border-border transition-colors ${
                                effectiveStatus === 'Late'
                                  ? 'bg-[#800020] text-on-primary'
                                  : 'bg-light-surface text-text-secondary hover:text-text-primary'
                              }`}
                            >
                              Late
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onMarkAttendance(s.usn, selectedAttendanceHour, 'Absent')
                              }
                              className={`px-3 py-1 text-[12px] font-semibold transition-colors ${
                                effectiveStatus === 'Absent'
                                  ? 'bg-error-border text-on-primary'
                                  : 'bg-light-surface text-text-secondary hover:text-text-primary'
                              }`}
                            >
                              Absent
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'timetable') {
    return (
      <FacultyAllTimetablesView
        facultyId={account.id}
        facultyName={account.name}
        onJumpToAttendance={(sec) => {
          setSelectedAttendanceSection(sec);
          setSelectedAttendanceHour(null);
          onSwitchSection('attendance');
        }}
      />
    );
  }

  if (activeSection === 'announcements') {
    return (
      <AnnouncementsView
        mode="faculty"
        announcements={announcements}
        facultyAccountId={account.id}
        onAddAnnouncement={onAddAnnouncement}
        onDeleteAnnouncement={onDeleteAnnouncement}
      />
    );
  }

  if (activeSection === 'lostfound') {
    return (
      <LostFoundView
        items={lostFoundItems}
        onOpenReportLost={onOpenReportLost}
        onViewLostItem={onViewLostItem}
        onToggleLostFoundClaim={onToggleLostFoundClaim}
      />
    );
  }

  if (activeSection === 'assignments') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
              Assignments &amp; Exams
            </h2>
            <p className="text-[14px] leading-[20px] text-text-muted mt-1">
              Publish coursework and review student submissions.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreateAssignment}
            className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold whitespace-nowrap shrink-0"
          >
            + Create Assignment
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.map((asn) => (
            <TiltCard key={asn.id} className="p-6 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-accent-cobalt bg-primary-subtle px-2 py-1 rounded border border-primary-border">
                    {asn.course.split(' · ')[0]}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] text-text-muted tabular-nums">Due {asn.dueDate}</span>
                    <button
                      type="button"
                      onClick={() => onOpenEditAssignment(asn)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-light-background text-[12px] font-semibold text-text-primary hover:border-primary hover:text-accent-cobalt transition-colors whitespace-nowrap shrink-0"
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                        edit
                      </span>
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
                <h3 className="text-[16px] leading-[24px] font-semibold text-text-primary">{asn.title}</h3>
                <p className="text-[12px] text-text-muted">
                  {asn.course} · {asn.pendingEvaluations ?? 0} pending evaluation
                </p>
              </div>

              <div className="pt-3 border-t border-border-light flex flex-wrap items-center gap-2">
                {asn.frontPageFile ? (
                  <a
                    href={asn.frontPageFile.dataUrl}
                    download={asn.frontPageFile.fileName}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary-subtle/70 border border-primary-border text-[11px] font-semibold text-accent-cobalt hover:bg-primary-subtle transition-colors max-w-full"
                    title={`Download Front Page: ${asn.frontPageFile.fileName}`}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                      article
                    </span>
                    <span className="truncate max-w-[150px]">
                      Front Page: {asn.frontPageFile.fileName}
                    </span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-background border border-border text-[11px] text-text-muted">
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                      article
                    </span>
                    <span>No Front Page</span>
                  </span>
                )}

                {asn.contentFile ? (
                  <a
                    href={asn.contentFile.dataUrl}
                    download={asn.contentFile.fileName}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary-subtle/70 border border-primary-border text-[11px] font-semibold text-accent-cobalt hover:bg-primary-subtle transition-colors max-w-full"
                    title={`Download Content: ${asn.contentFile.fileName}`}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                      upload_file
                    </span>
                    <span className="truncate max-w-[150px]">
                      Content: {asn.contentFile.fileName}
                    </span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-background border border-border text-[11px] text-text-muted">
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                      upload_file
                    </span>
                    <span>No Content File</span>
                  </span>
                )}
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    );
  }

  if (activeSection === 'booking') {
    return (
      <ResourceBookingView
        title="Faculty Resource Booking"
        bookings={bookings}
        requesterName={account.name}
        onAddBooking={onAddBooking}
      />
    );
  }

  return (
    <ProfileView
      name={account.name}
      id={account.id}
      email={account.email}
      dept={account.dept}
      roleLine={account.roleLine}
      restrictionNote="Role Restriction: Faculty accounts cannot create admin users or access campus-wide audit logs."
      profileSettings={profileSettings}
      onUpdateProfileSettings={onUpdateProfileSettings}
      onNotify={onNotify}
    />
  );
}
