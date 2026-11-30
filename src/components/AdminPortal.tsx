import React, { useState } from 'react';
import { WEEKLY_ACTIVITY_DATA } from '../data/campusData';
import type {
  DirectoryUser,
  FacultyStudent,
  LostFoundItem,
  ResourceBookingItem,
  ServiceRequestItem,
  UserProfileSettings,
} from '../types/campus';
import { getTimeGreeting } from '../utils/facultySchedule';
import { ProgressRow, StatCard, StatusBadge, TiltCard } from './PortalUI';
import { ProfileView } from './SharedViews';

export function AdminPortal({
  now,
  students,
  lostFoundItems,
  activeSection,
  onSwitchSection,
  onOpenAddUser,
  users,
  onToggleUserStatus,
  onUpdateUserEmail,
  onViewUser,
  onExportUsers,
  bookings,
  onUpdateBookingStatus,
  serviceRequests,
  onToggleServiceStatus,
  onDownloadExecutiveReport,
  profileSettings,
  onUpdateProfileSettings,
  onNotify,
}: {
  now: Date;
  students: FacultyStudent[];
  lostFoundItems: LostFoundItem[];
  activeSection: string;
  onSwitchSection: (section: string) => void;
  onOpenAddUser: () => void;
  users: DirectoryUser[];
  onToggleUserStatus: (id: string) => void;
  onUpdateUserEmail: (id: string, newEmail: string) => void;
  onViewUser: (user: DirectoryUser) => void;
  onExportUsers: () => void;
  bookings: ResourceBookingItem[];
  onUpdateBookingStatus: (id: string, status: 'Confirmed' | 'Declined') => void;
  serviceRequests: ServiceRequestItem[];
  onToggleServiceStatus: (id: string) => void;
  onDownloadExecutiveReport: () => void;
  profileSettings: UserProfileSettings;
  onUpdateProfileSettings: (updates: Partial<UserProfileSettings>) => void;
  onNotify: (msg: string) => void;
}) {
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [activityWeek, setActivityWeek] = useState<'This Week' | 'Last Week'>('This Week');
  const [emailLookupId, setEmailLookupId] = useState('');
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [editedEmail, setEditedEmail] = useState('');

  const studentUserCount = users.filter((u) => u.role === 'Student').length;
  const facultyUserCount = users.filter((u) => u.role === 'Faculty').length;
  const staffAdminCount = users.filter((u) => u.role === 'Staff' || u.role === 'Admin').length;

  if (activeSection === 'overview') {
    const chartData = WEEKLY_ACTIVITY_DATA[activityWeek];
    const activeRequestsCount = serviceRequests.filter((r) => r.status === 'In Progress').length;
    const pendingBookingsCount = bookings.filter((b) => b.status === 'Pending').length;
    const confirmedBookingsCount = bookings.filter((b) => b.status === 'Confirmed').length;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
              {getTimeGreeting(now)}, Admin
            </h2>
            <p className="text-[14px] leading-[20px] text-text-muted mt-1">
              Live overview across CS2A, CS2B &amp; CS2C · {now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenAddUser}
              className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined">person_add</span>
              <span>Add User</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchSection('operations')}
              className="btn-3d-box px-4 py-2 rounded-lg text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined">meeting_room</span>
              <span>Manage Resources</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Enrolled Students"
            value={String(studentUserCount)}
            sub={`${students.length} in Sem III rosters`}
            icon="school"
          />
          <StatCard
            label="Faculty Members"
            value={String(facultyUserCount)}
            sub="Active teaching & mentor IDs"
            icon="supervisor_account"
          />
          <StatCard
            label="Active Service Requests"
            value={String(activeRequestsCount)}
            sub={`${serviceRequests.length} total tickets tracked`}
            icon="build"
          />
          <StatCard
            label="Resource Bookings"
            value={String(bookings.length)}
            sub={`${pendingBookingsCount} pending · ${confirmedBookingsCount} confirmed`}
            icon="event_available"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <TiltCard className="lg:col-span-2 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
                  Campus Activity Overview
                </h3>
                <p className="text-[12px] text-text-muted">
                  Daily bookings, service tickets, and portal logins
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-border bg-light-background p-0.5">
                {(['This Week', 'Last Week'] as const).map((wk) => (
                  <button
                    key={wk}
                    type="button"
                    onClick={() => setActivityWeek(wk)}
                    className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      activityWeek === wk
                        ? 'bg-primary text-on-primary'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {wk}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
              {chartData.map((b) => (
                <div key={b.day} className="group flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-mono text-text-muted opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                    {b.count}
                  </span>
                  <div
                    className="w-full max-w-[36px] bg-primary group-hover:bg-[#38BDF8] rounded-t-md transition-all duration-300"
                    style={{ height: `${b.pct}%` }}
                  />
                  <span className="text-[12px] text-text-muted">{b.day}</span>
                </div>
              ))}
            </div>
          </TiltCard>

          <TiltCard className="p-6 space-y-4">
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
              Resource Utilization
            </h3>
            <ProgressRow label="Classrooms" pct={78} />
            <ProgressRow label="Laboratories" pct={84} />
            <ProgressRow label="Seminar Halls" pct={62} />
            <div className="pt-3 border-t border-border-light flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSwitchSection('users')}
                className="px-3 py-1.5 rounded-md bg-light-background border border-border text-[13px] font-semibold text-text-primary hover:bg-primary-subtle transition-colors"
              >
                Review Users
              </button>
              <button
                type="button"
                onClick={() => onSwitchSection('reports')}
                className="px-3 py-1.5 rounded-md bg-light-background border border-border text-[13px] font-semibold text-text-primary hover:bg-primary-subtle transition-colors"
              >
                View Reports
              </button>
            </div>
          </TiltCard>
        </div>

        <TiltCard className="overflow-hidden">
          <div className="px-6 py-4 border-b border-border-light flex items-center justify-between">
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
              Recent Campus Activity
            </h3>
            <span className="text-[12px] text-text-muted">Updated Today</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-background border-b border-border text-[11px] font-semibold text-text-muted uppercase tracking-[0.25px]">
                <tr>
                  <th className="px-6 py-3">Activity</th>
                  <th className="px-6 py-3">User</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light text-[14px]">
                {serviceRequests.slice(0, 2).map((req) => (
                  <tr key={req.id} className="hover:bg-light-background/60">
                    <td className="px-6 py-3 font-medium">
                      {req.title} ({req.location})
                    </td>
                    <td className="px-6 py-3 text-text-secondary">{req.assignedTo}</td>
                    <td className="px-6 py-3 text-text-muted tabular-nums">{req.submittedDate}</td>
                    <td className="px-6 py-3">
                      <StatusBadge
                        text={req.status}
                        variant={req.status === 'Resolved' ? 'success' : 'warning'}
                      />
                    </td>
                  </tr>
                ))}
                {bookings.slice(0, 2).map((bk) => (
                  <tr key={bk.id} className="hover:bg-light-background/60">
                    <td className="px-6 py-3 font-medium">
                      {bk.resource} · {bk.purpose}
                    </td>
                    <td className="px-6 py-3 text-text-secondary">{bk.requestedBy}</td>
                    <td className="px-6 py-3 text-text-muted tabular-nums">{bk.date}</td>
                    <td className="px-6 py-3">
                      <StatusBadge
                        text={bk.status}
                        variant={
                          bk.status === 'Confirmed'
                            ? 'success'
                            : bk.status === 'Declined'
                              ? 'error'
                              : 'info'
                        }
                      />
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

  if (activeSection === 'users') {
    const q = userSearch.toLowerCase();
    const filtered = users.filter(
      (u) =>
        (!roleFilter || u.role === roleFilter) &&
        (!q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q))
    );

    const pageSize = 7;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pagedUsers = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
              User Management
            </h2>
            <p className="text-[14px] leading-[20px] text-text-muted mt-1">
              Manage students, faculty members and staff accounts across your campus.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenAddUser}
              className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined">add</span>
              <span>Add User</span>
            </button>
            <button
              type="button"
              onClick={onExportUsers}
              className="px-4 py-2 rounded-lg bg-light-surface border border-border hover:bg-light-surface-raised text-text-primary text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
            >
              <span className="material-symbols-outlined">download</span>
              <span>Export Users</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={String(users.length)} sub="Live directory records" icon="group" />
          <StatCard label="Students" value={String(studentUserCount)} sub="CS2A, CS2B & CS2C accounts" icon="school" />
          <StatCard label="Faculty Members" value={String(facultyUserCount)} sub="Teaching & mentor accounts" icon="supervisor_account" />
          <StatCard label="Admin & Staff" value={String(staffAdminCount)} sub="Administrative & support" icon="badge" />
        </div>

        {/* Change User Email by ID */}
        {(() => {
          const normalizedLookup = emailLookupId.trim().toLowerCase();
          const matchedUser = normalizedLookup
            ? users.find((u) => u.id.toLowerCase() === normalizedLookup)
            : undefined;

          const handleSaveUpdatedEmail = (e: React.FormEvent) => {
            e.preventDefault();
            if (!matchedUser) return;
            const trimmed = editedEmail.trim();
            if (!trimmed || !trimmed.includes('@')) {
              onNotify('Please enter a valid email address.');
              return;
            }
            onUpdateUserEmail(matchedUser.id, trimmed);
            setIsEditingEmail(false);
          };

          return (
            <TiltCard className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
                    Update User Email by ID
                  </h3>
                  <p className="text-[12px] text-text-muted">
                    Enter a Student, Faculty, Staff, or Admin ID (e.g., U25E01CS001, F25CS001, ADM001) to view and edit their email.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-4">
                  <label
                    htmlFor="admin-lookup-id"
                    className="block text-[12px] font-semibold text-text-secondary mb-1.5"
                  >
                    User ID
                  </label>
                  <div className="relative">
                    <span
                      className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
                      style={{ fontSize: 18 }}
                    >
                      badge
                    </span>
                    <input
                      id="admin-lookup-id"
                      type="text"
                      value={emailLookupId}
                      onChange={(e) => {
                        setEmailLookupId(e.target.value);
                        setIsEditingEmail(false);
                      }}
                      placeholder="Type ID e.g. U25E01CS001"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary tabular-nums focus:border-primary"
                    />
                  </div>
                </div>

                <div className="lg:col-span-8">
                  {!normalizedLookup ? (
                    <div className="h-full min-h-[68px] px-4 py-3 rounded-lg border border-dashed border-border bg-light-background/50 flex items-center text-[13px] text-text-muted">
                      Type a User ID on the left or click the edit icon on any user row below to update their email address.
                    </div>
                  ) : !matchedUser ? (
                    <div className="min-h-[68px] px-4 py-3 rounded-lg border border-warning-border bg-warning-subtle flex items-center gap-2 text-[13px] text-warning">
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                        person_search
                      </span>
                      <span>
                        No account found matching ID &ldquo;{emailLookupId.trim()}&rdquo;. Check the directory table below.
                      </span>
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg border border-border bg-light-background space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[14px] font-semibold text-text-primary">
                              {matchedUser.name}
                            </span>
                            <StatusBadge text={matchedUser.role} variant="info" />
                            <span className="text-[12px] text-text-muted tabular-nums">
                              ID: {matchedUser.id}
                            </span>
                          </div>
                          {!isEditingEmail && (
                            <div className="text-[13px] text-text-secondary mt-1">
                              Email: <span className="font-medium text-text-primary">{matchedUser.email}</span>
                            </div>
                          )}
                        </div>

                        {!isEditingEmail && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditedEmail(matchedUser.email);
                              setIsEditingEmail(true);
                            }}
                            className="glossy-primary-btn px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                              edit
                            </span>
                            <span>Edit Email</span>
                          </button>
                        )}
                      </div>

                      {isEditingEmail && (
                        <form onSubmit={handleSaveUpdatedEmail} className="flex flex-wrap items-center gap-2 pt-1">
                          <input
                            type="email"
                            required
                            value={editedEmail}
                            onChange={(e) => setEditedEmail(e.target.value)}
                            placeholder="Enter new university email"
                            className="flex-1 min-w-[220px] px-3 py-1.5 rounded-lg border border-primary bg-light-surface text-[13px] text-text-primary focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="glossy-primary-btn px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-semibold whitespace-nowrap"
                          >
                            Save Email
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingEmail(false)}
                            className="px-3 py-1.5 rounded-lg border border-border text-[13px] font-semibold text-text-secondary hover:text-text-primary"
                          >
                            Cancel
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </TiltCard>
          );
        })()}

        <TiltCard className="overflow-hidden">
          <div className="p-6 border-b border-border-light flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
                All Users
              </h3>
              <p className="text-[12px] text-text-muted">View and manage registered campus accounts.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name, email, USN or ID..."
                className="w-64 px-3 py-1.5 rounded-lg border border-border bg-light-background text-[13px] text-text-primary focus:border-primary"
              />
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 rounded-lg border border-border bg-light-background text-[13px] text-text-primary"
              >
                <option value="">All Roles</option>
                <option value="Student">Student</option>
                <option value="Faculty">Faculty</option>
                <option value="Staff">Staff</option>
                <option value="Admin">Admin</option>
              </select>
              {(userSearch || roleFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setUserSearch('');
                    setRoleFilter('');
                    setPage(1);
                  }}
                  className="px-2 py-1 text-[13px] font-semibold text-accent-cobalt hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-background border-b border-border text-[11px] font-semibold text-text-muted uppercase tracking-[0.25px]">
                <tr>
                  <th className="px-6 py-3">User</th>
                  <th className="px-6 py-3">User ID</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Joined Date</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light text-[14px]">
                {pagedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-text-muted">
                      No matching campus accounts found.
                    </td>
                  </tr>
                ) : (
                  pagedUsers.map((u) => {
                    const initials = u.name
                      .split(' ')
                      .filter((p) => p.length > 0 && !p.endsWith('.'))
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join('');
                    return (
                      <tr key={u.id} className="hover:bg-light-background/60">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary-subtle text-accent-cobalt border border-primary-border flex items-center justify-center text-[11px] font-semibold shrink-0">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <div className="text-[14px] font-semibold text-text-primary">{u.name}</div>
                              <div className="text-[12px] text-text-muted">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3 tabular-nums text-text-secondary">{u.id}</td>
                        <td className="px-6 py-3">
                          <StatusBadge text={u.role} variant="info" />
                        </td>
                        <td className="px-6 py-3 text-text-secondary">{u.dept}</td>
                        <td className="px-6 py-3">
                          <StatusBadge
                            text={u.status}
                            variant={u.status === 'Active' ? 'success' : 'warning'}
                          />
                        </td>
                        <td className="px-6 py-3 text-text-muted tabular-nums">{u.joined}</td>
                        <td className="px-6 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setEmailLookupId(u.id);
                              setEditedEmail(u.email);
                              setIsEditingEmail(true);
                            }}
                            title={`Edit email for ${u.name}`}
                            className="p-1 text-text-muted hover:text-accent-cobalt transition-colors"
                          >
                            <span className="material-symbols-outlined">edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onViewUser(u)}
                            title={`View ${u.name}`}
                            className="p-1 text-text-muted hover:text-accent-cobalt transition-colors"
                          >
                            <span className="material-symbols-outlined">visibility</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleUserStatus(u.id)}
                            title={u.status === 'Active' ? 'Deactivate user' : 'Reactivate user'}
                            className="p-1 text-text-muted hover:text-error transition-colors"
                          >
                            <span className="material-symbols-outlined">
                              {u.status === 'Active' ? 'person_off' : 'person_check'}
                            </span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-3 border-t border-border-light flex flex-wrap items-center justify-between gap-3 text-[12px] text-text-muted">
            <span className="tabular-nums">
              Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filtered.length)} of {filtered.length} directory records
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded border border-border bg-light-surface disabled:opacity-40"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={`px-2.5 py-1 rounded tabular-nums ${
                    num === safePage
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'border border-border bg-light-surface text-text-secondary'
                  }`}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 rounded border border-border bg-light-surface disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </TiltCard>
      </div>
    );
  }

  if (activeSection === 'operations') {
    const pendingBookings = bookings.filter((b) => b.status === 'Pending');
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            Campus Operations
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            Approve room bookings, review lost &amp; found claims, and assign service tickets.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TiltCard className="p-6 space-y-4">
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
              Pending Resource Approvals
            </h3>
            <div className="space-y-3">
              {pendingBookings.length === 0 ? (
                <p className="text-[14px] text-text-muted py-4">
                  All pending resource reservations have been reviewed.
                </p>
              ) : (
                pendingBookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="glossy-inset p-4 rounded-lg bg-light-background border border-border-light flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-text-primary">
                        {bk.resource} · {bk.purpose}
                      </div>
                      <div className="text-[12px] text-text-muted mt-0.5">
                        Requested by {bk.requestedBy} · {bk.date}, {bk.timeSlot}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateBookingStatus(bk.id, 'Declined')}
                        className="px-3 py-1 rounded-md border border-border text-[12px] font-semibold text-text-secondary hover:text-error"
                      >
                        Decline
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateBookingStatus(bk.id, 'Confirmed')}
                        className="glossy-primary-btn px-3 py-1 rounded-md bg-primary text-on-primary text-[12px] font-semibold"
                      >
                        Approve
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TiltCard>

          <TiltCard className="p-6 space-y-4">
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
              Service Requests Queue
            </h3>
            <div className="space-y-3">
              {serviceRequests.map((req) => (
                <div
                  key={req.id}
                  className="glossy-inset p-4 rounded-lg bg-light-background border border-border-light flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-text-primary truncate">{req.title}</div>
                    <div className="text-[12px] text-text-muted mt-0.5">
                      Ticket #{req.id} · {req.assignedTo}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleServiceStatus(req.id)}
                    title="Click to toggle ticket status"
                    className="shrink-0"
                  >
                    <StatusBadge
                      text={req.status}
                      variant={req.status === 'Resolved' ? 'success' : 'warning'}
                    />
                  </button>
                </div>
              ))}
            </div>
          </TiltCard>
        </div>
      </div>
    );
  }

  if (activeSection === 'profile') {
    return (
      <ProfileView
        name="Vikram Rao"
        id="ADM001"
        email="testover28@gmail.com"
        dept="Administration"
        roleLine="System Administrator · Campus Operations"
        restrictionNote="Admin Privileges: Authorized to manage campus accounts, update user emails, approve resource bookings, and review campus analytics."
        profileSettings={profileSettings}
        onUpdateProfileSettings={onUpdateProfileSettings}
        onNotify={onNotify}
      />
    );
  }

  const avgSectionAtt = (sec: 'CS2A' | 'CS2B' | 'CS2C') => {
    const rows = students.filter((s) => s.section === sec);
    if (rows.length === 0) return 0;
    return Math.round(rows.reduce((sum, s) => sum + s.attendance, 0) / rows.length);
  };

  const overallAtt =
    students.length > 0
      ? (students.reduce((sum, s) => sum + s.attendance, 0) / students.length).toFixed(1)
      : '0.0';
  const resolvedTickets = serviceRequests.filter((r) => r.status === 'Resolved').length;
  const resolutionRate =
    serviceRequests.length > 0 ? Math.round((resolvedTickets / serviceRequests.length) * 100) : 100;
  const matchedLostCount = lostFoundItems.filter((i) => i.claimedOrMatched).length;
  const lostMatchRate =
    lostFoundItems.length > 0 ? Math.round((matchedLostCount / lostFoundItems.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary">
            Reports &amp; Analytics
          </h2>
          <p className="text-[14px] leading-[20px] text-text-muted mt-1">
            Live campus-wide attendance, resource utilization, and operational metrics.
          </p>
        </div>
        <button
          type="button"
          onClick={onDownloadExecutiveReport}
          className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold whitespace-nowrap shrink-0"
        >
          Download Executive Report
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="Live Avg Attendance"
          value={`${overallAtt}%`}
          sub={`Across ${students.length} CSE students`}
          icon="fact_check"
        />
        <StatCard
          label="Ticket Resolution Rate"
          value={`${resolutionRate}%`}
          sub={`${resolvedTickets}/${serviceRequests.length} requests resolved`}
          icon="verified"
        />
        <StatCard
          label="Lost & Found Claims"
          value={`${lostMatchRate}%`}
          sub={`${matchedLostCount}/${lostFoundItems.length} items matched`}
          icon="inventory_2"
        />
      </div>
      <TiltCard className="p-6 space-y-4">
        <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-text-primary">
          Section-Wise Live Attendance Breakdown
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ProgressRow label="Section CS2A (Room C-213)" pct={avgSectionAtt('CS2A')} />
          <ProgressRow label="Section CS2B (Room C-214)" pct={avgSectionAtt('CS2B')} />
          <ProgressRow label="Section CS2C (Room C-215)" pct={avgSectionAtt('CS2C')} />
          <ProgressRow
            label="Active Directory Accounts"
            pct={users.length > 0 ? Math.round((users.filter((u) => u.status === 'Active').length / users.length) * 100) : 100}
          />
        </div>
      </TiltCard>
    </div>
  );
}
