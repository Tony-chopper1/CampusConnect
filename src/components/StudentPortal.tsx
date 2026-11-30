import React, { useState } from 'react';
import type {
  ActiveAccountInfo,
  AnnouncementItem,
  AssignmentItem,
  CampusEventItem,
  FacultyStudent,
  LostFoundItem,
  ResourceBookingItem,
  ServiceRequestItem,
  UserProfileSettings,
} from '../types/campus';
import { getSectionCourses, getSectionDaySchedule } from '../utils/facultySchedule';
import { ScheduleRow, StatCard, StatusBadge, TiltCard } from './PortalUI';
import {
  AnnouncementsView,
  LostFoundView,
  ProfileView,
  ResourceBookingView,
  WeeklyTimetableView,
} from './SharedViews';

const SECTION_ROOM_MAP: Record<'CS2A' | 'CS2B' | 'CS2C', { room: string; coordinator: string; mentors: string }> = {
  CS2A: {
    room: 'C-213',
    coordinator: 'Mr. Adithya M.S',
    mentors: 'Batch T1: Ms. Ranjitha J · Batch T2: Ms. Shalini M R',
  },
  CS2B: {
    room: 'C-214',
    coordinator: 'Ms. Latha K B',
    mentors: 'Batch T1: Ms. Deepthi H G · Batch T2: Ms. Shalini M R',
  },
  CS2C: {
    room: 'C-215',
    coordinator: 'Ms. Harshitha H.V',
    mentors: 'Batch T1: Ms. Deepthi H G · Batch T2: Mrs. Supriya M K',
  },
};

export function StudentPortal({
  account,
  now,
  students,
  announcements,
  activeSection,
  onSwitchSection,
  onOpenReportLost,
  assignments,
  onSubmitAssignment,
  lostFoundItems,
  onToggleLostFoundClaim,
  onViewLostItem,
  serviceRequests,
  onAddServiceRequest,
  bookings,
  onAddBooking,
  events,
  onToggleEventReg,
  profileSettings,
  onUpdateProfileSettings,
  onNotify,
}: {
  account: ActiveAccountInfo;
  now: Date;
  students: FacultyStudent[];
  announcements: AnnouncementItem[];
  activeSection: string;
  onSwitchSection: (section: string) => void;
  onOpenReportLost: () => void;
  assignments: AssignmentItem[];
  onSubmitAssignment: (id: string) => void;
  lostFoundItems: LostFoundItem[];
  onToggleLostFoundClaim: (id: string) => void;
  onViewLostItem: (item: LostFoundItem) => void;
  serviceRequests: ServiceRequestItem[];
  onAddServiceRequest: (category: string, location: string, description: string) => void;
  bookings: ResourceBookingItem[];
  onAddBooking: (resource: string, date: string, timeSlot: string, purpose: string) => void;
  events: CampusEventItem[];
  onToggleEventReg: (id: number) => void;
  profileSettings: UserProfileSettings;
  onUpdateProfileSettings: (updates: Partial<UserProfileSettings>) => void;
  onNotify: (msg: string) => void;
}) {
  const [svcCategory, setSvcCategory] = useState('IT & Wi-Fi Support');
  const [svcLocation, setSvcLocation] = useState('');
  const [svcDescription, setSvcDescription] = useState('');

  const studentSection = account.section ?? 'CS2B';
  const sectionDetails = SECTION_ROOM_MAP[studentSection];
  const studentRecord = students.find((s) => s.usn.toUpperCase() === account.id.toUpperCase());
  const liveAttendance = studentRecord?.attendance ?? 88;
  const daySchedule = getSectionDaySchedule(studentSection, now);
  const sectionCourses = getSectionCourses(studentSection);
  const pendingAssignmentCount = assignments.filter((a) => a.status === 'Pending').length;

  if (activeSection === 'dashboard') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
              Welcome back, {account.name}!
            </h2>
            <p className="text-[14px] leading-[20px] text-text-muted mt-1">
              {account.id} · B.Tech CSE · 3rd Sem ({studentSection}) · Room {sectionDetails.room} · Class Coordinator: {sectionDetails.coordinator}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenReportLost}
              className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined">report</span>
              <span>Report Lost Item</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchSection('booking')}
              className="btn-3d-box px-4 py-2 rounded-lg text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined">meeting_room</span>
              <span>Book a Resource</span>
            </button>
          </div>
        </div>

        <div className="bg-primary-subtle border border-primary-border rounded-xl px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-[12px] leading-[16px]">
          <div className="flex items-center gap-2 text-text-primary">
            <span className="material-symbols-outlined text-accent-cobalt">verified</span>
            <span>
              <strong>Academic Year 2026-27 (Scheme 2026):</strong> 17/08/2026 – 12/12/2026
            </span>
          </div>
          <div className="text-text-secondary">
            <strong>Faculty Mentors:</strong> {sectionDetails.mentors}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Enrolled Courses"
            value={String(sectionCourses.length)}
            sub={`20 Credits · 3rd Sem ${studentSection}`}
            icon="menu_book"
          />
          <StatCard
            label="Overall Attendance"
            value={`${liveAttendance}%`}
            sub={liveAttendance >= 75 ? 'Above 75% threshold' : 'Below 75% · Action needed'}
            icon="fact_check"
          />
          <StatCard
            label="Pending Assignments"
            value={String(pendingAssignmentCount)}
            sub={`${assignments.length} total active tasks`}
            icon="assignment"
          />
          <StatCard label="Term II Exam" value="Dec 14" sub="14/12/2026 – 02/01/2027" icon="quiz" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TiltCard className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
                  {daySchedule.isActualToday
                    ? `Today's Timetable (${daySchedule.displayDay} · ${studentSection} · Room ${sectionDetails.room})`
                    : `Next Teaching Day (${daySchedule.displayDay} · ${studentSection} · Room ${sectionDetails.room})`}
                </h3>
                <p className="text-[12px] text-text-muted mt-0.5 tabular-nums">
                  Live status synced to {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSwitchSection('timetable')}
                className="text-[14px] font-semibold text-accent-cobalt hover:underline whitespace-nowrap shrink-0"
              >
                Full Week →
              </button>
            </div>
            <div className="space-y-3">
              {daySchedule.periods.map((period) => (
                <ScheduleRow
                  key={`${daySchedule.displayDay}-${period.startSlot}-${period.subject}`}
                  time={period.time}
                  subject={period.subject}
                  meta={`${period.meta} · ${period.periodLabel}`}
                  badgeText={period.badgeText}
                  variant={period.variant}
                />
              ))}
            </div>
          </TiltCard>

          <TiltCard className="p-6 space-y-4">
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
              Quick Campus Actions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onSwitchSection('lostfound')}
                className="glossy-inset p-4 rounded-lg bg-light-background border border-border-light text-left"
              >
                <span className="material-symbols-outlined text-accent-cobalt">search_check</span>
                <div className="text-[14px] font-semibold text-text-primary mt-2">Lost &amp; Found</div>
                <div className="text-[12px] text-text-muted mt-0.5">Browse or claim items</div>
              </button>
              <button
                type="button"
                onClick={() => onSwitchSection('services')}
                className="glossy-inset p-4 rounded-lg bg-light-background border border-border-light text-left"
              >
                <span className="material-symbols-outlined text-accent-cobalt">build</span>
                <div className="text-[14px] font-semibold text-text-primary mt-2">Service Request</div>
                <div className="text-[12px] text-text-muted mt-0.5">Report hostel/lab issue</div>
              </button>
              <button
                type="button"
                onClick={() => onSwitchSection('assignments')}
                className="glossy-inset p-4 rounded-lg bg-light-background border border-border-light text-left"
              >
                <span className="material-symbols-outlined text-accent-cobalt">upload_file</span>
                <div className="text-[14px] font-semibold text-text-primary mt-2">Submit Work</div>
                <div className="text-[12px] text-text-muted mt-0.5">3rd Sem PBL &amp; Exams</div>
              </button>
              <button
                type="button"
                onClick={() => onSwitchSection('courses')}
                className="glossy-inset p-4 rounded-lg bg-light-background border border-border-light text-left"
              >
                <span className="material-symbols-outlined text-accent-cobalt">menu_book</span>
                <div className="text-[14px] font-semibold text-text-primary mt-2">3rd Sem Courses</div>
                <div className="text-[12px] text-text-muted mt-0.5">7 subjects · 20 credits</div>
              </button>
            </div>
          </TiltCard>
        </div>
      </div>
    );
  }

  if (activeSection === 'courses') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            My Courses — 3rd Sem ({studentSection})
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            Academic Year 2026-27 · Scheme 2026 · Total Credits: 20 · Class Coordinator: {sectionDetails.coordinator}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sectionCourses.map((course) => (
            <TiltCard key={course.code} className="p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-1 rounded bg-primary-subtle text-accent-cobalt text-[11px] font-semibold border border-primary-border">
                  {course.code}
                </span>
                <span className="text-[12px] font-semibold text-text-primary bg-light-background border border-border px-2 py-0.5 rounded tabular-nums">
                  {course.credits}
                </span>
              </div>
              <h3 className="text-[16px] leading-[24px] font-semibold text-text-primary">{course.name}</h3>
              <div className="flex items-center justify-between gap-2 pt-1 text-[12px]">
                <span className="text-text-muted truncate">Coordinator: {course.coordinator}</span>
                <span
                  className={`font-semibold tabular-nums shrink-0 ${
                    liveAttendance < 75 ? 'text-error' : 'text-success'
                  }`}
                >
                  {liveAttendance}% Att.
                </span>
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    );
  }

  if (activeSection === 'timetable') {
    return (
      <WeeklyTimetableView
        title={`${account.name} — 3rd Sem CSE (${studentSection}) Timetable`}
        section={studentSection}
      />
    );
  }

  if (activeSection === 'announcements') {
    return (
      <AnnouncementsView
        mode="student"
        announcements={announcements}
        studentSection={studentSection}
      />
    );
  }

  if (activeSection === 'assignments') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            Assignments &amp; Term Examinations (3rd Sem)
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            Track {studentSection} coursework deadlines and official GM University Term Exam windows.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TiltCard className="p-6 flex items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold text-accent-cobalt uppercase tracking-[0.25px]">
                Term Examination I
              </div>
              <div className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary mt-1 tabular-nums">
                12/10/2026 to 17/10/2026
              </div>
              <div className="text-[12px] text-text-muted mt-0.5">
                Sem III · Section {studentSection} · Room {sectionDetails.room}
              </div>
            </div>
            <StatusBadge text="Completed" variant="success" />
          </TiltCard>
          <TiltCard className="p-6 flex items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold text-accent-cobalt uppercase tracking-[0.25px]">
                Term Examination II
              </div>
              <div className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary mt-1 tabular-nums">
                14/12/2026 to 02/01/2027
              </div>
              <div className="text-[12px] text-text-muted mt-0.5">
                Sem III · Section {studentSection} · Room {sectionDetails.room}
              </div>
            </div>
            <StatusBadge text="Upcoming" variant="warning" />
          </TiltCard>
        </div>

        <TiltCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-background border-b border-border text-[11px] font-semibold text-text-muted uppercase tracking-[0.25px]">
                <tr>
                  <th className="px-6 py-3">Assignment Title</th>
                  <th className="px-6 py-3">Course &amp; Coordinator</th>
                  <th className="px-6 py-3">Due Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light text-[14px]">
                {assignments.map((asn) => (
                  <tr key={asn.id} className="hover:bg-light-background/60">
                    <td className="px-6 py-3">
                      <div className="font-medium text-text-primary">{asn.title}</div>
                      {(asn.frontPageFile || asn.contentFile) && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {asn.frontPageFile && (
                            <a
                              href={asn.frontPageFile.dataUrl}
                              download={asn.frontPageFile.fileName}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary-subtle text-accent-cobalt border border-primary-border text-[11px] font-semibold hover:underline"
                            >
                              <span className="material-symbols-outlined" style={{ fontSize: 13 }}>
                                article
                              </span>
                              <span>Front Page: {asn.frontPageFile.fileName}</span>
                            </a>
                          )}
                          {asn.contentFile && (
                            <a
                              href={asn.contentFile.dataUrl}
                              download={asn.contentFile.fileName}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary-subtle text-accent-cobalt border border-primary-border text-[11px] font-semibold hover:underline"
                            >
                              <span className="material-symbols-outlined" style={{ fontSize: 13 }}>
                                upload_file
                              </span>
                              <span>Content: {asn.contentFile.fileName}</span>
                            </a>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-3 text-text-secondary">{asn.course}</td>
                    <td className="px-6 py-3 tabular-nums text-text-muted">{asn.dueDate}</td>
                    <td className="px-6 py-3">
                      <StatusBadge
                        text={asn.status}
                        variant={asn.status === 'Submitted' ? 'success' : 'warning'}
                      />
                    </td>
                    <td className="px-6 py-3 text-right">
                      {asn.status === 'Pending' ? (
                        <button
                          type="button"
                          onClick={() => onSubmitAssignment(asn.id)}
                          className="glossy-primary-btn px-3 py-1 rounded-md bg-primary text-on-primary text-[12px] font-semibold whitespace-nowrap shrink-0"
                        >
                          Submit
                        </button>
                      ) : (
                        <span className="text-[12px] text-text-muted">{asn.grade || 'Submitted'}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TiltCard>
      </div>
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

  if (activeSection === 'services') {
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!svcLocation.trim() || !svcDescription.trim()) return;
      onAddServiceRequest(svcCategory, svcLocation.trim(), svcDescription.trim());
      setSvcLocation('');
      setSvcDescription('');
    };

    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            Service Requests
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            Submit facility maintenance requests and track resolution.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TiltCard className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-[16px] leading-[24px] font-semibold text-text-primary">New Request</h3>
              <div>
                <label className="block text-[14px] font-semibold text-text-secondary mb-1">Category</label>
                <select
                  value={svcCategory}
                  onChange={(e) => setSvcCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
                >
                  <option>IT &amp; Wi-Fi Support</option>
                  <option>Classroom / Lab Equipment</option>
                  <option>Hostel Maintenance</option>
                </select>
              </div>
              <div>
                <label className="block text-[14px] font-semibold text-text-secondary mb-1">Location</label>
                <input
                  type="text"
                  required
                  value={svcLocation}
                  onChange={(e) => setSvcLocation(e.target.value)}
                  placeholder="e.g., Block B, Room 204"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
                />
              </div>
              <div>
                <label className="block text-[14px] font-semibold text-text-secondary mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={svcDescription}
                  onChange={(e) => setSvcDescription(e.target.value)}
                  placeholder="Describe the issue..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
                />
              </div>
              <button
                type="submit"
                className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold whitespace-nowrap shrink-0"
              >
                Submit Service Request
              </button>
            </form>
          </TiltCard>

          <TiltCard className="p-6 space-y-3">
            <h3 className="text-[16px] leading-[24px] font-semibold text-text-primary">My Request History</h3>
            <div className="space-y-3">
              {serviceRequests.map((req) => (
                <div
                  key={req.id}
                  className="glossy-inset p-4 rounded-lg bg-light-background border border-border-light flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-text-primary truncate">{req.title}</div>
                    <div className="text-[12px] text-text-muted tabular-nums mt-0.5">
                      #{req.id} · Submitted {req.submittedDate}
                    </div>
                  </div>
                  <StatusBadge
                    text={req.status}
                    variant={req.status === 'Resolved' ? 'success' : 'warning'}
                  />
                </div>
              ))}
            </div>
          </TiltCard>
        </div>
      </div>
    );
  }

  if (activeSection === 'booking') {
    return (
      <ResourceBookingView
        title="Student Resource Booking"
        bookings={bookings}
        requesterName={account.name}
        onAddBooking={onAddBooking}
      />
    );
  }

  if (activeSection === 'events') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            Campus Events
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            Explore upcoming workshops, symposiums, and campus activities.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {events.map((ev) => (
            <TiltCard key={ev.id} className="p-6 flex flex-col justify-between gap-4">
              <div>
                <span className="text-[12px] text-accent-cobalt font-medium tabular-nums">{ev.date}</span>
                <h3 className="text-[16px] leading-[24px] font-semibold text-text-primary mt-1">{ev.title}</h3>
                <p className="text-[12px] text-text-muted mt-1">{ev.venue}</p>
                <p className="text-[14px] leading-[20px] text-text-secondary mt-3">{ev.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleEventReg(ev.id)}
                className={`w-full py-2 rounded-lg text-[14px] font-semibold transition-colors ${
                  ev.registered
                    ? 'bg-success-subtle text-success border border-success-border'
                    : 'glossy-primary-btn bg-primary text-on-primary hover:bg-primary-hover'
                }`}
              >
                {ev.registered ? 'Registered ✓' : 'Register Now'}
              </button>
            </TiltCard>
          ))}
        </div>
      </div>
    );
  }

  return (
    <ProfileView
      name={account.name}
      id={account.id}
      email={account.email}
      dept={account.dept}
      roleLine={account.roleLine}
      restrictionNote="Role Restriction: Students can manage only their own bookings, claims, and personal profile."
      profileSettings={profileSettings}
      onUpdateProfileSettings={onUpdateProfileSettings}
      onNotify={onNotify}
    />
  );
}

