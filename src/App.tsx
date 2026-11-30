import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AdminPortal } from './components/AdminPortal';
import { FacultyPortal } from './components/FacultyPortal';
import { HomePage } from './components/HomePage';
import { LoginPage } from './components/LoginPage';
import { ActiveModal, AssignmentFormPayload, ModalManager } from './components/Modals';
import { StudentPortal } from './components/StudentPortal';
import {
  CS2B_COURSES,
  FACULTY_DIRECTORY,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ASSIGNMENTS,
  INITIAL_BOOKINGS,
  INITIAL_DIRECTORY_USERS,
  INITIAL_EVENTS,
  INITIAL_FACULTY_STUDENTS,
  INITIAL_LOST_FOUND,
  INITIAL_NOTIFICATIONS,
  INITIAL_SERVICE_REQUESTS,
  PORTAL_PROFILES,
} from './data/campusData';
import type {
  ActiveAccountInfo,
  AnnouncementItem,
  AssignmentItem,
  CampusEventItem,
  CampusNotification,
  DirectoryUser,
  FacultyStudent,
  LostFoundItem,
  PortalRole,
  ResourceBookingItem,
  ServiceRequestItem,
  UserProfileSettings,
} from './types/campus';
import { useLiveClock } from './utils/facultySchedule';

const LIVE_STORAGE_KEY = 'campusconnect-live-state-v1';

interface PersistedCampusState {
  users: DirectoryUser[];
  facultyStudents: FacultyStudent[];
  hourlyAttendance: Record<string, 'Present' | 'Late' | 'Absent'>;
  savedAttendanceHours: Record<string, boolean>;
  assignments: AssignmentItem[];
  announcements: AnnouncementItem[];
  lostFoundItems: LostFoundItem[];
  serviceRequests: ServiceRequestItem[];
  bookings: ResourceBookingItem[];
  events: CampusEventItem[];
  notifications: CampusNotification[];
  profileSettingsById: Record<string, UserProfileSettings>;
}

function readPersistedState(): Partial<PersistedCampusState> {
  try {
    const raw = window.localStorage.getItem(LIVE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<PersistedCampusState>;
    if (parsed.users) {
      parsed.users = parsed.users.map((u) =>
        u.id === 'ADM001' && u.email === 'vikram.rao@gmuniversity.edu'
          ? { ...u, email: 'testover28@gmail.com' }
          : u
      );
    }
    if (parsed.profileSettingsById?.ADM001?.password === 'ADM@2026') {
      parsed.profileSettingsById = {
        ...parsed.profileSettingsById,
        ADM001: { ...parsed.profileSettingsById.ADM001, password: 'Test@123' },
      };
    }
    return parsed;
  } catch {
    return {};
  }
}

interface SearchResultItem {
  id: string;
  label: string;
  sub: string;
  portal: PortalRole;
  section: string;
  icon: string;
}

export default function App() {
  const now = useLiveClock(1000);
  const initialPersisted = useMemo(() => readPersistedState(), []);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = window.localStorage.getItem('campusconnect-theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [unauthView, setUnauthView] = useState<'home' | 'login'>('home');
  const [loginInitialRole, setLoginInitialRole] = useState<PortalRole>('student');
  const [activePortal, setActivePortal] = useState<PortalRole>('student');
  const [activeSection, setActiveSection] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [users, setUsers] = useState<DirectoryUser[]>(
    () => initialPersisted.users ?? INITIAL_DIRECTORY_USERS
  );
  const [facultyStudents, setFacultyStudents] = useState<FacultyStudent[]>(
    () => initialPersisted.facultyStudents ?? INITIAL_FACULTY_STUDENTS
  );
  const [hourlyAttendance, setHourlyAttendance] = useState<Record<string, 'Present' | 'Late' | 'Absent'>>(
    () => initialPersisted.hourlyAttendance ?? {}
  );
  const [savedAttendanceHours, setSavedAttendanceHours] = useState<Record<string, boolean>>(
    () => initialPersisted.savedAttendanceHours ?? {}
  );
  const [assignments, setAssignments] = useState<AssignmentItem[]>(
    () => initialPersisted.assignments ?? INITIAL_ASSIGNMENTS
  );
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(
    () => initialPersisted.announcements ?? INITIAL_ANNOUNCEMENTS
  );
  const [lostFoundItems, setLostFoundItems] = useState<LostFoundItem[]>(
    () => initialPersisted.lostFoundItems ?? INITIAL_LOST_FOUND
  );
  const [serviceRequests, setServiceRequests] = useState<ServiceRequestItem[]>(
    () => initialPersisted.serviceRequests ?? INITIAL_SERVICE_REQUESTS
  );
  const [bookings, setBookings] = useState<ResourceBookingItem[]>(
    () => initialPersisted.bookings ?? INITIAL_BOOKINGS
  );
  const [events, setEvents] = useState<CampusEventItem[]>(
    () => initialPersisted.events ?? INITIAL_EVENTS
  );
  const [notifications, setNotifications] = useState<CampusNotification[]>(
    () => initialPersisted.notifications ?? INITIAL_NOTIFICATIONS
  );
  const [loggedInIds, setLoggedInIds] = useState<Record<PortalRole, string>>({
    student: 'U25E01CS001',
    faculty: 'F25CS001',
    admin: 'ADM001',
  });
  const [profileSettingsById, setProfileSettingsById] = useState<Record<string, UserProfileSettings>>(
    () => initialPersisted.profileSettingsById ?? {}
  );

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    try {
      const payload: PersistedCampusState = {
        users,
        facultyStudents,
        hourlyAttendance,
        savedAttendanceHours,
        assignments,
        announcements,
        lostFoundItems,
        serviceRequests,
        bookings,
        events,
        notifications,
        profileSettingsById,
      };
      window.localStorage.setItem(LIVE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    users,
    facultyStudents,
    hourlyAttendance,
    savedAttendanceHours,
    assignments,
    announcements,
    lostFoundItems,
    serviceRequests,
    bookings,
    events,
    notifications,
    profileSettingsById,
  ]);

  useEffect(() => {
    const onStorageSync = (e: StorageEvent) => {
      if (e.key !== LIVE_STORAGE_KEY || !e.newValue) return;
      try {
        const next = JSON.parse(e.newValue) as Partial<PersistedCampusState>;
        if (next.users) setUsers(next.users);
        if (next.facultyStudents) setFacultyStudents(next.facultyStudents);
        if (next.hourlyAttendance) setHourlyAttendance(next.hourlyAttendance);
        if (next.savedAttendanceHours) setSavedAttendanceHours(next.savedAttendanceHours);
        if (next.assignments) setAssignments(next.assignments);
        if (next.announcements) setAnnouncements(next.announcements);
        if (next.lostFoundItems) setLostFoundItems(next.lostFoundItems);
        if (next.serviceRequests) setServiceRequests(next.serviceRequests);
        if (next.bookings) setBookings(next.bookings);
        if (next.events) setEvents(next.events);
        if (next.notifications) setNotifications(next.notifications);
        if (next.profileSettingsById) setProfileSettingsById(next.profileSettingsById);
      } catch {
        // ignore malformed storage sync
      }
    };
    window.addEventListener('storage', onStorageSync);
    return () => window.removeEventListener('storage', onStorageSync);
  }, []);

  const liquidLayerRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const notifBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('campusconnect-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3200);
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layer = liquidLayerRef.current;
    if (!layer) return;

    let targetX = 58;
    let targetY = 42;
    let curX = 58;
    let curY = 42;
    let trailX = 44;
    let trailY = 58;
    let frameId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth) * 100;
      targetY = (e.clientY / window.innerHeight) * 100;
    };

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      trailX += (curX - trailX) * 0.035;
      trailY += (curY - trailY) * 0.035;
      layer.style.setProperty('--mx', `${curX.toFixed(2)}%`);
      layer.style.setProperty('--my', `${curY.toFixed(2)}%`);
      layer.style.setProperty('--mx2', `${(100 - trailX).toFixed(2)}%`);
      layer.style.setProperty('--my2', `${(100 - trailY).toFixed(2)}%`);
      frameId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifBoxRef.current && !notifBoxRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const computeInitials = (name: string) =>
    name
      .split(' ')
      .filter((p) => p.length > 0 && !p.endsWith('.'))
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'GM';

  const getDefaultProfileSettings = (role: PortalRole): UserProfileSettings => {
    if (role === 'faculty') {
      return {
        phone: '+91 98451 33445',
        emergencyContact: '+91 98451 77889',
        password: 'FAC@987',
      };
    }
    if (role === 'admin') {
      return {
        phone: '+91 98452 55667',
        emergencyContact: '+91 98452 00112',
        password: 'Test@123',
      };
    }
    return {
      phone: '+91 98450 11223',
      emergencyContact: '+91 98450 99887',
      password: 'STU@1234',
    };
  };

  const getProfileSettings = (userId: string, role: PortalRole): UserProfileSettings =>
    profileSettingsById[userId.toUpperCase()] ?? getDefaultProfileSettings(role);

  const resolveAccount = (role: PortalRole, credentialInput: string): ActiveAccountInfo | null => {
    const trimmed = credentialInput.trim();
    const upper = trimmed.toUpperCase();
    const lower = trimmed.toLowerCase();

    if (role === 'student') {
      const rosterMatch = facultyStudents.find((s) => s.usn.toUpperCase() === upper);
      const dirMatch = users.find((u) => u.id.toUpperCase() === upper && u.role === 'Student');

      if (!rosterMatch && !dirMatch) return null;

      const name = rosterMatch?.name || dirMatch!.name;
      const id = rosterMatch?.usn || dirMatch!.id;
      const section = rosterMatch?.section ?? 'CS2B';
      const room = section === 'CS2A' ? 'C-213' : section === 'CS2C' ? 'C-215' : 'C-214';
      const email =
        dirMatch?.email ||
        `${name.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim().split(/\s+/).join('.')}@gmuniversity.edu`;

      return {
        id,
        name,
        email,
        dept: dirMatch?.dept || 'Computer Science (SCST)',
        roleLine: `B.Tech CSE · 3rd Sem · Section ${section} (Room ${room})`,
        sub: `${id} · Sem III ${section}`,
        initials: computeInitials(name),
        section,
      };
    }

    if (role === 'faculty') {
      const facMatch = FACULTY_DIRECTORY.find((f) => f.id.toUpperCase() === upper);
      const dirMatch = users.find((u) => u.id.toUpperCase() === upper && u.role === 'Faculty');

      if (!facMatch && !dirMatch) return null;

      const name = facMatch?.name || dirMatch!.name;
      const id = facMatch?.id || dirMatch!.id;
      const email = dirMatch?.email || facMatch!.email;

      return {
        id,
        name,
        email,
        dept: facMatch?.dept || dirMatch!.dept,
        roleLine: facMatch?.roleLine || `Faculty · ${dirMatch!.dept}`,
        sub: facMatch ? `${id} · ${facMatch.sections}` : `${id} · ${dirMatch!.dept}`,
        initials: computeInitials(name),
      };
    }

    const adminDir = users.find(
      (u) =>
        u.role === 'Admin' &&
        (u.email.toLowerCase() === lower || u.id.toUpperCase() === upper)
    );
    if (!adminDir) return null;

    return {
      id: adminDir.id,
      name: adminDir.name,
      email: adminDir.email,
      dept: adminDir.dept,
      roleLine: 'System Administrator · Campus Operations',
      sub: 'System Administrator',
      initials: computeInitials(adminDir.name),
    };
  };

  const profile = PORTAL_PROFILES[activePortal];
  const currentAccount = useMemo<ActiveAccountInfo>(() => {
    const resolved = resolveAccount(activePortal, loggedInIds[activePortal]);
    if (resolved) return resolved;
    const fallbackId =
      activePortal === 'student' ? 'U25E01CS001' : activePortal === 'faculty' ? 'F25CS001' : 'ADM001';
    return (
      resolveAccount(activePortal, fallbackId) || {
        id: fallbackId,
        name: profile.name,
        email: 'user@gmuniversity.edu',
        dept: 'Computer Science (SCST)',
        roleLine: profile.sub,
        sub: profile.sub,
        initials: profile.initials,
        section: activePortal === 'student' ? 'CS2B' : undefined,
      }
    );
  }, [activePortal, loggedInIds, facultyStudents, users, profile]);

  const currentProfileSettings = getProfileSettings(currentAccount.id, activePortal);
  const activeNavItem = profile.nav.find((n) => n.id === activeSection) || profile.nav[0];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const openPortal = (role: PortalRole, sectionId?: string) => {
    setActivePortal(role);
    setActiveSection(sectionId || PORTAL_PROFILES[role].nav[0].id);
    setMobileMenuOpen(false);
  };

  const handleSignIn = (role: PortalRole, credential: string, passwordInput: string): string | null => {
    const resolved = resolveAccount(role, credential);
    if (!resolved) {
      if (role === 'student') {
        return `Student ID "${credential}" not found. Enter a valid USN (e.g., U25E01CS001 or U25E01CS010).`;
      }
      if (role === 'faculty') {
        return `Faculty ID "${credential}" not found. Enter a valid ID (e.g., F25CS001 to F25CS015).`;
      }
      return `Admin email "${credential}" is not recognized.`;
    }

    const expectedPassword = getProfileSettings(resolved.id, role).password;
    if (passwordInput !== expectedPassword) {
      return `Incorrect password for ${resolved.name} (${resolved.id}).`;
    }

    setLoggedInIds((prev) => ({
      ...prev,
      [role]: resolved.id,
    }));
    openPortal(role);
    setIsAuthenticated(true);
    showToast(`Signed in as ${resolved.name} (${resolved.id}).`);
    return null;
  };

  const searchResults = useMemo<SearchResultItem[]>(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const items: SearchResultItem[] = [];

    CS2B_COURSES.forEach((c) => {
      if (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.coordinator.toLowerCase().includes(q)
      ) {
        items.push({
          id: `course-${c.code}`,
          label: `${c.code} · ${c.name}`,
          sub: `Course · ${c.coordinator}`,
          portal: activePortal === 'admin' ? 'student' : activePortal,
          section: 'courses',
          icon: 'menu_book',
        });
      }
    });

    users.forEach((u) => {
      if (u.name.toLowerCase().includes(q) || u.id.toLowerCase().includes(q) || u.dept.toLowerCase().includes(q)) {
        items.push({
          id: `user-${u.id}`,
          label: u.name,
          sub: `${u.role} · ${u.id} · ${u.dept}`,
          portal: 'admin',
          section: 'users',
          icon: 'person',
        });
      }
    });

    events.forEach((ev) => {
      if (ev.title.toLowerCase().includes(q) || ev.venue.toLowerCase().includes(q)) {
        items.push({
          id: `event-${ev.id}`,
          label: ev.title,
          sub: `${ev.venue} · ${ev.date}`,
          portal: 'student',
          section: 'events',
          icon: 'event',
        });
      }
    });

    lostFoundItems.forEach((lf) => {
      if (
        lf.title.toLowerCase().includes(q) ||
        lf.location.toLowerCase().includes(q) ||
        lf.description.toLowerCase().includes(q)
      ) {
        items.push({
          id: `lf-${lf.id}`,
          label: lf.title,
          sub: `${lf.type} · ${lf.location}`,
          portal: activePortal === 'faculty' ? 'faculty' : 'student',
          section: 'lostfound',
          icon: 'search_check',
        });
      }
    });

    announcements.forEach((ann) => {
      if (
        ann.title.toLowerCase().includes(q) ||
        ann.message.toLowerCase().includes(q) ||
        ann.postedByName.toLowerCase().includes(q)
      ) {
        items.push({
          id: `ann-${ann.id}`,
          label: ann.title,
          sub: `Announcement (${ann.targetSections.join(', ')}) · ${ann.postedByName}`,
          portal: activePortal === 'faculty' ? 'faculty' : 'student',
          section: 'announcements',
          icon: 'campaign',
        });
      }
    });

    return items.slice(0, 6);
  }, [globalSearch, activePortal, users, events, lostFoundItems, announcements]);

  const handleAddUser = (user: Omit<DirectoryUser, 'status' | 'joined'>) => {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    setUsers((prev) => [{ ...user, status: 'Active', joined: today }, ...prev]);
    showToast(`Created account for ${user.name} (${user.id}).`);
  };

  const handleToggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u
      )
    );
    showToast(`Updated account status for ${id}. Historical records preserved.`);
  };

  const handleUpdateUserEmail = (id: string, newEmail: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id.toLowerCase() === id.toLowerCase() ? { ...u, email: newEmail } : u))
    );
    showToast(`Updated email for ${id} to ${newEmail}.`);
  };

  const handleUpdateProfileSettings = (
    userId: string,
    role: PortalRole,
    updates: Partial<UserProfileSettings>
  ) => {
    const key = userId.toUpperCase();
    setProfileSettingsById((prev) => {
      const base = prev[key] ?? getDefaultProfileSettings(role);
      return {
        ...prev,
        [key]: { ...base, ...updates },
      };
    });
  };

  const handleExportUsers = () => {
    const header = 'Name,Email,User ID,Role,Department,Status,Joined Date\n';
    const rows = users
      .map((u) => `"${u.name}","${u.email}","${u.id}","${u.role}","${u.dept}","${u.status}","${u.joined}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campusconnect_users.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${users.length} directory records to CSV.`);
  };

  const handleDownloadExecutiveReport = () => {
    const avgAtt =
      facultyStudents.length > 0
        ? (facultyStudents.reduce((sum, s) => sum + s.attendance, 0) / facultyStudents.length).toFixed(1)
        : '0.0';
    const resolvedTickets = serviceRequests.filter((r) => r.status === 'Resolved').length;
    const slaPct =
      serviceRequests.length > 0 ? Math.round((resolvedTickets / serviceRequests.length) * 100) : 100;
    const matchedLost = lostFoundItems.filter((i) => i.claimedOrMatched).length;

    const summary = [
      'GM University — CampusConnect Executive Summary',
      `Generated: ${now.toLocaleString()}`,
      'Academic Year: 2026-27 (Scheme 2026)',
      `Live Average CSE Attendance: ${avgAtt}% (${facultyStudents.length} students)`,
      `Ticket Resolution Rate: ${slaPct}% (${resolvedTickets}/${serviceRequests.length} resolved)`,
      `Lost & Found Items Matched: ${matchedLost}/${lostFoundItems.length}`,
      `Active Directory Records: ${users.length}`,
      `Resource Bookings Tracked: ${bookings.length}`,
    ].join('\n');
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campusconnect_executive_report.txt';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Campus Analytics live executive report downloaded.');
  };

  const pushLiveNotification = (title: string, detail: string) => {
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title,
        detail,
        time: timeStr,
        read: false,
      },
      ...prev.slice(0, 14),
    ]);
  };

  const handleCreateAssignment = (payload: AssignmentFormPayload) => {
    const next: AssignmentItem = {
      id: `asn-${Date.now()}`,
      title: payload.title,
      course: payload.course,
      dueDate: payload.dueDate,
      dueDateIso: payload.dueDateIso,
      frontPageFile: payload.frontPageFile,
      contentFile: payload.contentFile,
      status: 'Pending',
      pendingEvaluations: 0,
    };
    setAssignments((prev) => [next, ...prev]);
    pushLiveNotification('New Assignment Published', `${payload.title} (${payload.course}) · Due ${payload.dueDate}`);
    showToast(`Assignment "${payload.title}" published.`);
  };

  const handleUpdateAssignment = (id: string, payload: AssignmentFormPayload) => {
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              title: payload.title,
              course: payload.course,
              dueDate: payload.dueDate,
              dueDateIso: payload.dueDateIso,
              frontPageFile: payload.frontPageFile,
              contentFile: payload.contentFile,
            }
          : a
      )
    );
    pushLiveNotification('Assignment Updated', `${payload.title} (${payload.course}) · Due ${payload.dueDate}`);
    showToast(`Assignment "${payload.title}" updated.`);
  };

  const handleSubmitAssignment = (id: string) => {
    setAssignments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Submitted', grade: 'Submitted for Review' } : a))
    );
    showToast('Assignment uploaded successfully.');
  };

  const handleReportLost = (
    title: string,
    location: string,
    itemType: 'Lost' | 'Found',
    description: string,
    photoUrl?: string
  ) => {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    const next: LostFoundItem = {
      id: `lf-${Date.now()}`,
      title,
      description,
      location,
      date: today,
      type: itemType,
      photoUrl,
      reportedBy: currentAccount.name,
      claimedOrMatched: false,
    };
    setLostFoundItems((prev) => [next, ...prev]);
    showToast('Lost & Found report published.');
  };

  const handleToggleLostFoundClaim = (id: string) => {
    setLostFoundItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, claimedOrMatched: true } : item))
    );
    showToast('Report submitted to Student Desk for verification.');
  };

  const handleAddAnnouncement = (
    title: string,
    message: string,
    targetSections: Array<'CS2A' | 'CS2B' | 'CS2C'>,
    priority: 'Normal' | 'Important'
  ) => {
    const timestamp = now.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }) +
      ' · ' +
      now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const next: AnnouncementItem = {
      id: `ann-${Date.now()}`,
      title,
      message,
      targetSections,
      postedByName: currentAccount.name,
      postedById: currentAccount.id,
      postedByRole: currentAccount.roleLine,
      createdAt: timestamp,
      priority,
    };
    setAnnouncements((prev) => [next, ...prev]);
    pushLiveNotification(
      `Announcement (${targetSections.join(', ')})`,
      `${title} — Raised by ${currentAccount.name}`
    );
    showToast(`Announcement published to ${targetSections.join(', ')}.`);
  };

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    showToast('Announcement removed.');
  };

  const handleAddServiceRequest = (category: string, location: string, description: string) => {
    const nextNum = 415 + serviceRequests.length;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
    const next: ServiceRequestItem = {
      id: `SR-${nextNum}`,
      title: description.length > 42 ? `${description.slice(0, 42)}...` : description,
      category,
      location,
      submittedDate: today,
      assignedTo: category.includes('IT') ? 'Network Ops' : 'Facilities',
      status: 'In Progress',
    };
    setServiceRequests((prev) => [next, ...prev]);
    showToast(`Service request #${next.id} submitted.`);
  };

  const handleToggleServiceStatus = (id: string) => {
    setServiceRequests((prev) =>
      prev.map((req) =>
        req.id === id
          ? { ...req, status: req.status === 'In Progress' ? 'Resolved' : 'In Progress' }
          : req
      )
    );
    showToast(`Updated status for ticket #${id}.`);
  };

  const handleAddBooking = (
    resource: string,
    date: string,
    timeSlot: string,
    purpose: string
  ) => {
    const next: ResourceBookingItem = {
      id: `bk-${Date.now()}`,
      resource,
      purpose,
      requestedBy: currentAccount.name,
      date,
      timeSlot,
      status: 'Pending',
    };
    setBookings((prev) => [next, ...prev]);
    showToast(`Resource booking submitted for ${resource}.`);
  };

  const handleUpdateBookingStatus = (id: string, status: 'Confirmed' | 'Declined') => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    showToast(status === 'Confirmed' ? 'Resource booking approved.' : 'Resource booking declined.');
  };

  const handleToggleEventReg = (id: number) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== id) return ev;
        const nextReg = !ev.registered;
        showToast(nextReg ? `Registered for ${ev.title}.` : `Cancelled registration for ${ev.title}.`);
        return { ...ev, registered: nextReg };
      })
    );
  };

  const formatHourOrdinal = (hour: number) => {
    if (hour === 1) return '1st Hour';
    if (hour === 2) return '2nd Hour';
    if (hour === 3) return '3rd Hour';
    return `${hour}th Hour`;
  };

  const handleMarkAttendance = (usn: string, hour: number, status: 'Present' | 'Late' | 'Absent') => {
    setHourlyAttendance((prev) => ({
      ...prev,
      [`${hour}:${usn}`]: status,
    }));
  };

  const handleSaveAttendance = (section: 'CS2A' | 'CS2B' | 'CS2C', hour: number) => {
    setFacultyStudents((prev) =>
      prev.map((s) => {
        if (s.section !== section) return s;
        const effectiveStatus = hourlyAttendance[`${hour}:${s.usn}`] ?? s.status;
        const delta = effectiveStatus === 'Present' ? 1 : effectiveStatus === 'Absent' ? -1 : 0;
        const nextPct = Math.max(0, Math.min(100, s.attendance + delta));
        return { ...s, attendance: nextPct };
      })
    );
    setSavedAttendanceHours((prev) => ({
      ...prev,
      [`${section}:${hour}`]: true,
    }));
    pushLiveNotification(
      `Attendance Recorded · ${section}`,
      `${formatHourOrdinal(hour)} saved at ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}.`
    );
    showToast(`Attendance saved for ${section} — ${formatHourOrdinal(hour)}.`);
  };

  return (
    <>
      {/* Cursor-Reactive Liquid Flow (Active on Login & All Workspaces) */}
      <div ref={liquidLayerRef} className="liquid-cursor-flow" aria-hidden="true" />

      {!isAuthenticated ? (
        unauthView === 'home' ? (
          <HomePage
            theme={theme}
            onToggleTheme={setTheme}
            onNavigateLogin={(role) => {
              if (role) {
                setLoginInitialRole(role);
                setActivePortal(role);
              }
              setUnauthView('login');
            }}
          />
        ) : (
          <LoginPage
            key={loginInitialRole}
            initialRole={loginInitialRole}
            onSignIn={handleSignIn}
            onBackToHome={() => setUnauthView('home')}
          />
        )
      ) : (
        <div className="min-h-screen flex flex-col relative">
          {/* Ambient Morphing Liquid Blobs */}
          <div className="liquid-ambient-blobs" aria-hidden="true">
            <div className="liquid-blob liquid-blob-1" />
            <div className="liquid-blob liquid-blob-2" />
            <div className="liquid-blob liquid-blob-3" />
          </div>

          {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 liquid-glass border border-success-border text-text-primary px-4 py-3 rounded-xl shadow-lg"
        >
          <span className="material-symbols-outlined text-success">check_circle</span>
          <span className="text-[14px] font-medium">{toastMsg}</span>
        </div>
      )}

      {/* Unified Portal Shell */}
      <section className="relative z-10 min-h-screen flex flex-col">
        {/* Main App Container */}
        <div className="flex-1 flex min-h-0">
          {/* Mobile Sidebar Backdrop */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
          )}

          {/* Collapsible Dynamic Sidebar (all workspaces) */}
          <aside
            className={`fixed inset-y-0 left-0 z-40 shrink-0 liquid-glass border-r border-border flex flex-col justify-between transition-all duration-200 ease-out lg:static ${
              mobileMenuOpen ? 'translate-x-0 w-[260px]' : '-translate-x-full w-[260px] lg:translate-x-0'
            } ${
              sidebarCollapsed
                ? 'lg:w-0 lg:overflow-hidden lg:border-r-0 lg:opacity-0 lg:pointer-events-none'
                : 'lg:w-[260px] lg:opacity-100'
            }`}
          >
            <div className="w-[260px]">
              {/* Brand Header with Collapse Button */}
              <div className="h-16 px-5 border-b border-border-light flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-sm shrink-0">
                    <span className="material-symbols-outlined">school</span>
                  </div>
                  <div className="min-w-0">
                    <div className="font-headline text-[14px] font-semibold text-text-primary leading-tight truncate">
                      CampusConnect
                    </div>
                    <div className="text-[11px] font-semibold text-accent-cobalt uppercase tracking-[0.25px] truncate">
                      {profile.suite}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed(true)}
                  title="Collapse sidebar to left"
                  aria-label="Collapse sidebar to left"
                  className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg border border-border-light text-text-muted hover:text-text-primary hover:bg-light-background transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    left_panel_close
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation"
                  className="lg:hidden text-text-muted hover:text-text-primary p-1"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="p-4 space-y-1" aria-label="Portal Navigation">
                {profile.nav.map((item) => {
                  const isActive = item.id === activeSection;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap ${
                        isActive
                          ? 'glossy-primary-btn bg-primary text-on-primary shadow-sm'
                          : 'text-text-secondary hover:bg-light-background hover:text-text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined shrink-0">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Sidebar Profile Footer */}
            <div className="w-[260px] p-4 border-t border-border-light">
              <button
                type="button"
                onClick={() => {
                  setActiveSection('profile');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 p-2.5 rounded-lg bg-light-background border border-border-light hover:border-primary transition-colors text-left"
              >
                {currentProfileSettings.photoUrl ? (
                  <img
                    src={currentProfileSettings.photoUrl}
                    alt={currentAccount.name}
                    className="w-9 h-9 rounded-full object-cover shrink-0 border border-primary/40"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center text-[13px] font-semibold shrink-0">
                    {currentAccount.initials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-text-primary truncate">{currentAccount.name}</div>
                  <div className="text-[12px] text-text-muted truncate">{currentAccount.sub}</div>
                </div>
              </button>
            </div>
          </aside>

          {/* Main Workspace Column */}
          <div className="flex-1 flex flex-col min-w-0 bg-transparent">
            {/* Top Header */}
            <header className="relative z-30 h-16 liquid-glass border-b border-border px-4 lg:px-6 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="lg:hidden p-1.5 rounded-lg border border-border text-text-secondary hover:text-text-primary"
                >
                  <span className="material-symbols-outlined">menu</span>
                </button>
                {sidebarCollapsed && (
                  <button
                    type="button"
                    onClick={() => setSidebarCollapsed(false)}
                    title="Expand sidebar"
                    aria-label="Expand sidebar"
                    className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border bg-light-background/80 text-text-secondary hover:text-text-primary hover:border-primary transition-colors whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                      left_panel_open
                    </span>
                    <span className="text-[12px] font-semibold">Menu</span>
                  </button>
                )}
                <h1 className="font-headline text-[16px] font-semibold text-text-primary truncate">
                  {activeNavItem.label}
                </h1>
                <span className="text-border hidden sm:inline">/</span>
                <span className="text-[12px] text-text-muted truncate hidden sm:inline">
                  GM University Campus
                </span>
              </div>

              <div className="flex items-center gap-3">
                {/* Global Campus Search */}
                <div ref={searchBoxRef} className="relative hidden md:block w-64">
                  <span
                    className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
                    style={{ fontSize: 18 }}
                  >
                    search
                  </span>
                  <input
                    type="text"
                    value={globalSearch}
                    onFocus={() => setSearchOpen(true)}
                    onChange={(e) => {
                      setGlobalSearch(e.target.value);
                      setSearchOpen(true);
                    }}
                    placeholder="Search campus..."
                    aria-label="Search campus"
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-border bg-light-background text-[12px] text-text-primary focus:border-primary"
                  />
                  {searchOpen && globalSearch.trim().length > 0 && (
                    <div className="absolute right-0 mt-2 w-80 bg-light-surface/95 dark:bg-[#171920]/95 backdrop-blur-xl border border-border rounded-xl shadow-2xl overflow-hidden z-50">
                      {searchResults.length === 0 ? (
                        <div className="p-4 text-[12px] text-text-muted">
                          No matching courses, users, or events found.
                        </div>
                      ) : (
                        <div className="divide-y divide-border-light">
                          {searchResults.map((res) => (
                            <button
                              key={res.id}
                              type="button"
                              onClick={() => {
                                openPortal(res.portal, res.section);
                                setSearchOpen(false);
                                setGlobalSearch('');
                              }}
                              className="w-full px-4 py-2.5 flex items-start gap-3 text-left hover:bg-light-surface-raised transition-colors"
                            >
                              <span className="material-symbols-outlined text-accent-cobalt mt-0.5">
                                {res.icon}
                              </span>
                              <div className="min-w-0">
                                <div className="text-[13px] font-semibold text-text-primary truncate">
                                  {res.label}
                                </div>
                                <div className="text-[11px] text-text-muted truncate">{res.sub}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Light / Dark Theme Toggle beside Notification */}
                <div
                  role="group"
                  aria-label="Color theme"
                  className="inline-flex items-center p-0.5 rounded-lg bg-light-background border border-border shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    aria-pressed={theme === 'light'}
                    title="Switch to Light theme"
                    className={`px-2.5 py-1 rounded-md text-[12px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                      theme === 'light'
                        ? 'glossy-primary-btn bg-primary text-on-primary'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                      light_mode
                    </span>
                    <span className="hidden sm:inline">Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    aria-pressed={theme === 'dark'}
                    title="Switch to Dark theme"
                    className={`px-2.5 py-1 rounded-md text-[12px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                      theme === 'dark'
                        ? 'glossy-primary-btn bg-primary text-on-primary'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                      dark_mode
                    </span>
                    <span className="hidden sm:inline">Dark</span>
                  </button>
                </div>

                {/* Notifications */}
                <div ref={notifBoxRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((o) => !o)}
                    aria-label="Toggle notifications"
                    className="relative p-2 rounded-lg border border-border bg-light-surface/65 text-text-secondary hover:bg-light-surface transition-colors"
                  >
                    <span className="material-symbols-outlined">notifications</span>
                    {unreadCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-primary absolute top-1.5 right-1.5" />
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-light-surface/95 dark:bg-[#171920]/95 backdrop-blur-xl border border-border rounded-xl shadow-2xl overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-border-light flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-text-primary">
                          Notifications ({unreadCount})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                          }
                          className="text-[12px] font-semibold text-accent-cobalt hover:underline"
                        >
                          Mark all read
                        </button>
                      </div>
                      <div className="divide-y divide-border-light max-h-72 overflow-y-auto">
                        {notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`px-4 py-3 ${n.read ? 'opacity-70' : 'bg-primary-subtle/20'}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-text-primary">
                                {n.title}
                              </span>
                              <span className="text-[11px] text-text-muted whitespace-nowrap">
                                {n.time}
                              </span>
                            </div>
                            <p className="text-[12px] text-text-muted mt-0.5">{n.detail}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="h-6 w-px bg-border" />

                <button
                  type="button"
                  onClick={() => setActiveSection('profile')}
                  className="flex items-center gap-2 rounded-lg py-1 px-1.5 hover:bg-light-surface-raised transition-colors"
                >
                  {currentProfileSettings.photoUrl ? (
                    <img
                      src={currentProfileSettings.photoUrl}
                      alt={currentAccount.name}
                      className="w-8 h-8 rounded-full object-cover border border-primary-border shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary-subtle text-accent-cobalt border border-primary-border flex items-center justify-center text-[12px] font-semibold shrink-0">
                      {currentAccount.initials}
                    </div>
                  )}
                  <span className="text-[13px] font-semibold text-text-primary hidden sm:inline whitespace-nowrap">
                    {currentAccount.name}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsAuthenticated(false);
                    setNotifOpen(false);
                    setSearchOpen(false);
                  }}
                  title="Sign out to login screen"
                  className="px-2.5 py-1.5 rounded-lg border border-border bg-light-background/80 text-text-secondary hover:text-text-primary hover:border-primary text-[12px] font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    logout
                  </span>
                  <span className="hidden md:inline">Sign Out</span>
                </button>
              </div>
            </header>

            {/* Dynamic Main Content Area */}
            <main className="relative z-10 portal-main-perspective flex-1 p-4 lg:p-6 overflow-y-auto">
              {activePortal === 'student' && (
                <StudentPortal
                  account={currentAccount}
                  now={now}
                  students={facultyStudents}
                  announcements={announcements}
                  activeSection={activeSection}
                  onSwitchSection={setActiveSection}
                  onOpenReportLost={() => setActiveModal({ type: 'reportLost' })}
                  assignments={assignments}
                  onSubmitAssignment={handleSubmitAssignment}
                  lostFoundItems={lostFoundItems}
                  onToggleLostFoundClaim={handleToggleLostFoundClaim}
                  onViewLostItem={(item) => setActiveModal({ type: 'viewLostItem', item })}
                  serviceRequests={serviceRequests}
                  onAddServiceRequest={handleAddServiceRequest}
                  bookings={bookings}
                  onAddBooking={handleAddBooking}
                  events={events}
                  onToggleEventReg={handleToggleEventReg}
                  profileSettings={currentProfileSettings}
                  onUpdateProfileSettings={(updates) =>
                    handleUpdateProfileSettings(currentAccount.id, 'student', updates)
                  }
                  onNotify={showToast}
                />
              )}

              {activePortal === 'faculty' && (
                <FacultyPortal
                  account={currentAccount}
                  now={now}
                  activeSection={activeSection}
                  onSwitchSection={setActiveSection}
                  onOpenCreateAssignment={() => setActiveModal({ type: 'createAssignment' })}
                  onOpenEditAssignment={(assignment) =>
                    setActiveModal({ type: 'editAssignment', assignment })
                  }
                  students={facultyStudents}
                  hourlyAttendance={hourlyAttendance}
                  savedAttendanceHours={savedAttendanceHours}
                  onMarkAttendance={handleMarkAttendance}
                  onSaveAttendance={handleSaveAttendance}
                  assignments={assignments}
                  announcements={announcements}
                  onAddAnnouncement={handleAddAnnouncement}
                  onDeleteAnnouncement={handleDeleteAnnouncement}
                  lostFoundItems={lostFoundItems}
                  onOpenReportLost={() => setActiveModal({ type: 'reportLost' })}
                  onToggleLostFoundClaim={handleToggleLostFoundClaim}
                  onViewLostItem={(item) => setActiveModal({ type: 'viewLostItem', item })}
                  bookings={bookings}
                  onAddBooking={handleAddBooking}
                  profileSettings={currentProfileSettings}
                  onUpdateProfileSettings={(updates) =>
                    handleUpdateProfileSettings(currentAccount.id, 'faculty', updates)
                  }
                  onNotify={showToast}
                />
              )}

              {activePortal === 'admin' && (
                <AdminPortal
                  now={now}
                  students={facultyStudents}
                  lostFoundItems={lostFoundItems}
                  activeSection={activeSection}
                  onSwitchSection={setActiveSection}
                  onOpenAddUser={() => setActiveModal({ type: 'addUser' })}
                  users={users}
                  onToggleUserStatus={handleToggleUserStatus}
                  onUpdateUserEmail={handleUpdateUserEmail}
                  onViewUser={(user) => setActiveModal({ type: 'viewUser', user })}
                  onExportUsers={handleExportUsers}
                  bookings={bookings}
                  onUpdateBookingStatus={handleUpdateBookingStatus}
                  serviceRequests={serviceRequests}
                  onToggleServiceStatus={handleToggleServiceStatus}
                  onDownloadExecutiveReport={handleDownloadExecutiveReport}
                  profileSettings={currentProfileSettings}
                  onUpdateProfileSettings={(updates) =>
                    handleUpdateProfileSettings(currentAccount.id, 'admin', updates)
                  }
                  onNotify={showToast}
                />
              )}
            </main>
          </div>
        </div>
      </section>

          {/* Modals */}
          <ModalManager
            modal={activeModal}
            onClose={() => setActiveModal(null)}
            onAddUser={handleAddUser}
            onCreateAssignment={handleCreateAssignment}
            onUpdateAssignment={handleUpdateAssignment}
            onReportLost={handleReportLost}
            onToggleLostFoundClaim={handleToggleLostFoundClaim}
          />
        </div>
      )}
    </>
  );
}
