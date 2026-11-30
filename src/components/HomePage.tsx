import React, { useEffect, useRef, useState } from 'react';
import type { PortalRole } from '../types/campus';

interface DropdownOption {
  label: string;
  desc: string;
  actionType: 'overview' | 'guest' | 'login';
  role?: PortalRole;
}

const DROPDOWN_MENUS: Record<'academics' | 'resources' | 'campusLife', DropdownOption[]> = {
  academics: [
    {
      label: 'B.Tech CSE (SCST) Curriculum',
      desc: 'Scheme 2026 courses, credits (L:T:P) & coordinators for CS2A, CS2B & CS2C.',
      actionType: 'login',
      role: 'student',
    },
    {
      label: 'Live Class Timetables',
      desc: 'Real-time weekly schedules and active period tracking across rooms C-213 to C-215.',
      actionType: 'login',
      role: 'faculty',
    },
    {
      label: 'Assignments & Term Exams',
      desc: 'Track Term Exam I & II windows, coursework front pages, and submissions.',
      actionType: 'login',
      role: 'student',
    },
  ],
  resources: [
    {
      label: 'Study Rooms & Seminar Halls',
      desc: 'Book Academic Block labs, seminar halls, and collaborative study pods.',
      actionType: 'login',
      role: 'student',
    },
    {
      label: 'Campus Helpdesk & Services',
      desc: 'Submit IT, network, and facility requests directly to Campus Ops.',
      actionType: 'login',
      role: 'admin',
    },
    {
      label: 'Lost & Found Desk',
      desc: 'Report or verify misplaced campus IDs, electronics, and personal belongings.',
      actionType: 'login',
      role: 'student',
    },
  ],
  campusLife: [
    {
      label: 'Clubs, Hackathons & Events',
      desc: 'Explore GM University technical fests, IEEE chapters, and workshops.',
      actionType: 'guest',
    },
    {
      label: 'Section Announcements',
      desc: 'Official faculty notices targeted to CS2A, CS2B, and CS2C cohorts.',
      actionType: 'login',
      role: 'student',
    },
    {
      label: 'Campus Directory & Blocks',
      desc: 'Find Administrative Block, Engineering & Technology Wing, and Library.',
      actionType: 'guest',
    },
  ],
};

const QUICK_SEARCH_ITEMS = [
  {
    title: 'Student Portal (U25E01CS001)',
    sub: 'Timetable, Attendance, Courses, Assignments & Announcements',
    role: 'student' as PortalRole,
  },
  {
    title: 'Faculty Workspace (F25CS001)',
    sub: 'Hour-wise Attendance, Course Coordinator Cards & Assignment Uploads',
    role: 'faculty' as PortalRole,
  },
  {
    title: 'Admin & Staff Operations',
    sub: 'Directory ID/Email Management, Resource Approvals & Service Tickets',
    role: 'admin' as PortalRole,
  },
  {
    title: 'Engineering & Technology Block (C-213, C-214, C-215)',
    sub: 'School of Computer Science & Technology · 3rd Semester Classrooms',
    role: null,
  },
];

export function HomePage({
  onNavigateLogin,
}: {
  theme?: 'light' | 'dark';
  onToggleTheme?: (next: 'light' | 'dark') => void;
  onNavigateLogin: (role?: PortalRole) => void;
}) {
  const [activeDropdown, setActiveDropdown] = useState<'academics' | 'resources' | 'campusLife' | null>(null);
  const [activeModal, setActiveModal] = useState<'overview' | 'about' | 'guest' | 'search' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const navRef = useRef<HTMLDivElement>(null);
  const bgPlaneRef = useRef<HTMLDivElement>(null);
  const depthGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let frameId = 0;
    const startTime = performance.now();

    const handleMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleMouseLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const animate = (now: number) => {
      const elapsed = (now - startTime) * 0.00055;
      const idleX = Math.sin(elapsed) * 0.18;
      const idleY = Math.cos(elapsed * 0.8) * 0.14;

      const goalX = targetX + idleX;
      const goalY = targetY + idleY;

      curX += (goalX - curX) * 0.06;
      curY += (goalY - curY) * 0.06;

      if (bgPlaneRef.current) {
        const tx = (-curX * 16).toFixed(2);
        const ty = (-curY * 11).toFixed(2);
        const rotY = (curX * 2.4).toFixed(2);
        const rotX = (-curY * 1.8).toFixed(2);
        bgPlaneRef.current.style.transform = `perspective(1400px) scale(1.07) translate3d(${tx}px, ${ty}px, 0px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      }

      if (depthGlowRef.current) {
        const gx = (-curX * 28).toFixed(2);
        const gy = (-curY * 20).toFixed(2);
        depthGlowRef.current.style.transform = `translate3d(${gx}px, ${gy}px, 0px)`;
      }

      frameId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredSearch = QUICK_SEARCH_ITEMS.filter(
    (item) =>
      !searchQuery.trim() ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sub.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDropdownAction = (opt: DropdownOption) => {
    setActiveDropdown(null);
    if (opt.actionType === 'login') {
      onNavigateLogin(opt.role);
    } else if (opt.actionType === 'guest') {
      setActiveModal('guest');
    } else {
      setActiveModal('overview');
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#030e21] text-white flex flex-col justify-between select-none">
      {/* Full-Bleed 3D Depth Parallax GMU Campus Background */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030e21]"
        style={{ perspective: '1400px' }}
      >
        <div
          ref={bgPlaneRef}
          className="h-full w-full will-change-transform"
          style={{
            transform: 'perspective(1400px) scale(1.07) translate3d(0px, 0px, 0px)',
            transformStyle: 'preserve-3d',
          }}
        >
          <img
            src="/assets/aistudio/Dark_Navy_Foreground_Vignette_7cd1e58a.png"
            alt="GM University of Engineering & Technology Campus"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
        </div>

        {/* Midground 3D Atmospheric Depth & Volumetric Light Plane */}
        <div
          ref={depthGlowRef}
          aria-hidden="true"
          className="absolute -inset-12 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 46% 38% at 54% 34%, rgba(56, 189, 248, 0.14) 0%, rgba(14, 116, 232, 0.06) 45%, transparent 74%), radial-gradient(ellipse 40% 34% at 22% 72%, rgba(12, 74, 158, 0.16) 0%, transparent 72%)',
          }}
        />

        {/* Top subtle dark header & left hero text readability scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(2, 12, 30, 0.72) 0%, rgba(3, 15, 36, 0.16) 22%, transparent 50%, rgba(2, 10, 24, 0.65) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(2, 11, 26, 0.76) 0%, rgba(3, 15, 36, 0.44) 28%, rgba(3, 15, 36, 0.10) 52%, transparent 72%)',
          }}
        />
      </div>

      {/* Top Navigation Bar matching uploaded layout */}
      <header
        ref={navRef}
        className="relative z-30 w-full bg-gradient-to-b from-[#031026]/85 via-[#031026]/55 to-transparent backdrop-blur-[6px]"
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 h-[74px] flex items-center justify-between gap-6">
          {/* Left: GMU Campus Connect Brand + Vertical Divider */}
          <div className="flex items-center gap-6 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveDropdown(null);
                setActiveModal(null);
              }}
              className="flex items-center gap-3 text-left shrink-0"
            >
              {/* Custom Cyan Outline Graduation Cap + Sparkle SVG matching reference */}
              <svg
                width="36"
                height="34"
                viewBox="0 0 36 34"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="shrink-0 drop-shadow-[0_0_10px_rgba(34,157,255,0.45)]"
                aria-hidden="true"
              >
                <path
                  d="M18 5L3 12.2L18 19.4L33 12.2L18 5Z"
                  stroke="#2EA8FF"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                <path
                  d="M8.5 15.2V23.2C8.5 25.4 12.75 27.8 18 27.8C23.25 27.8 27.5 25.4 27.5 23.2V15.2"
                  stroke="#2EA8FF"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M31.5 13.2V21.5"
                  stroke="#2EA8FF"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M27.5 2.2L28.15 4.05L30 4.7L28.15 5.35L27.5 7.2L26.85 5.35L25 4.7L26.85 4.05L27.5 2.2Z"
                  fill="#67C6FF"
                />
              </svg>
              <div>
                <div className="font-headline text-[21px] font-bold leading-none tracking-[-0.2px] text-white">
                  GMU
                </div>
                <div className="text-[11.5px] font-medium text-white/80 leading-none mt-1">
                  Campus Connect
                </div>
              </div>
            </button>
            <span className="hidden lg:block h-7 w-px bg-white/15 shrink-0" aria-hidden="true" />
          </div>

          {/* Center Navigation Links with subtle blue bottom highlight line */}
          <nav
            className="hidden lg:flex items-center gap-3 relative py-2"
            aria-label="Primary Homepage Navigation"
          >
            <button
              type="button"
              onClick={() => setActiveDropdown(null)}
              className="px-5 py-1.5 rounded-full bg-[#0c66c2] hover:bg-[#1172d4] text-white text-[13.5px] font-semibold shadow-[0_4px_14px_rgba(12,102,194,0.45)] transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </button>

            {(
              [
                { id: 'academics', label: 'Academics' },
                { id: 'resources', label: 'Resources' },
                { id: 'campusLife', label: 'Campus Life' },
              ] as const
            ).map((navItem) => {
              const isOpen = activeDropdown === navItem.id;
              return (
                <div key={navItem.id} className="relative">
                  <button
                    type="button"
                    onClick={() => setActiveDropdown(isOpen ? null : navItem.id)}
                    className={`px-3.5 py-1.5 rounded-full text-[13.5px] font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                      isOpen ? 'bg-white/10 text-white' : 'text-white/90 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{navItem.label}</span>
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                      expand_more
                    </span>
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-[#071834]/95 border border-white/15 backdrop-blur-xl shadow-2xl p-2 z-50">
                      {DROPDOWN_MENUS[navItem.id].map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => handleDropdownAction(opt)}
                          className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-white/10 transition-colors space-y-0.5"
                        >
                          <div className="text-[13.5px] font-semibold text-white">{opt.label}</div>
                          <div className="text-[12px] text-white/70 leading-[17px]">{opt.desc}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setActiveDropdown(null);
                setActiveModal('about');
              }}
              className="px-3.5 py-1.5 rounded-full text-[13.5px] font-medium text-white/90 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
            >
              About Us
            </button>

            {/* Subtle blue horizontal glow bar below nav */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[11px] inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#1c8bf5]/75 to-transparent"
            />
          </nav>

          {/* Right Utility Actions: Search & White Login Pill (matching uploaded image) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveModal('search')}
              aria-label="Search campus"
              title="Search campus portals and resources"
              className="w-10 h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 flex items-center justify-center text-white/90 hover:text-white transition-colors shrink-0"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 19 }}>
                search
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateLogin()}
              className="px-5 py-2 rounded-full bg-white hover:bg-slate-100 text-[#0e60c7] text-[13.5px] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.32)] transition-colors whitespace-nowrap shrink-0"
            >
              <span
                className="material-symbols-outlined text-[#0e60c7]"
                style={{ fontSize: 18, fontVariationSettings: "'FILL' 0, 'wght' 400" }}
              >
                person
              </span>
              <span>Login</span>
            </button>
          </div>
        </div>
      </header>

      {/* Center Hero Section */}
      <main className="relative z-20 flex-1 flex flex-col justify-between max-w-[1400px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-8">
        <div className="relative my-auto max-w-[620px] py-6 sm:py-10 space-y-5">
          {/* Dark Blue Atmospheric Backdrop Behind "Your Campus. One Connected Platform." */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -inset-y-6 -z-10 rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(ellipse 85% 75% at 42% 48%, rgba(3, 27, 72, 0.90) 0%, rgba(4, 22, 58, 0.70) 46%, rgba(3, 15, 38, 0.24) 74%, transparent 100%)',
            }}
          />

          {/* University Tagline */}
          <div className="flex items-center gap-3 text-[13.5px] sm:text-[14.5px] font-medium text-white/95">
            <span className="w-7 h-[2px] bg-[#1e93ff] shrink-0" />
            <span>G M University of Engineering &amp; Technology</span>
          </div>

          {/* Main Display Title */}
          <h1
            className="font-headline text-[42px] sm:text-[54px] lg:text-[60px] leading-[1.08] font-bold tracking-[-0.02em] text-white drop-shadow-[0_6px_24px_rgba(2,14,38,0.85)]"
            style={{ textWrap: 'balance' }}
          >
            Your Campus.
            <br />
            One <span className="text-[#1696ff]">Connected</span> Platform.
          </h1>

          {/* Subtitle */}
          <p className="text-[15px] sm:text-[16px] leading-[25px] text-white/88 max-w-[490px] drop-shadow-[0_2px_12px_rgba(2,12,32,0.8)]">
            Learn, manage, collaborate and access resources — all in one place for Students, Faculty and Staff.
          </p>

          {/* Hero CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigateLogin('student')}
              className="px-7 py-3 rounded-full bg-gradient-to-r from-[#18a4ff] to-[#0a6ae6] hover:brightness-110 text-white text-[14.5px] font-semibold inline-flex items-center gap-2.5 shadow-[0_8px_24px_rgba(16,125,245,0.42)] transition-all whitespace-nowrap shrink-0"
            >
              <span>Get Started</span>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                arrow_forward
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('overview')}
              className="px-6 py-3 rounded-full bg-[#061326]/55 hover:bg-[#0b1f3d]/75 border border-white/45 backdrop-blur-md text-white text-[14.5px] font-medium inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span
                className="material-symbols-outlined text-white"
                style={{ fontSize: 20, fontVariationSettings: "'FILL' 0, 'wght' 300" }}
              >
                play_circle
              </span>
              <span>Watch Overview</span>
            </button>
          </div>
        </div>

        {/* Bottom 4 Liquid Glass Role Cards */}
        <section
          aria-label="Campus Portal Roles"
          className="pt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {(
            [
              {
                id: 'student',
                title: 'Student',
                desc: 'Access classes, notes and assignments',
                icon: 'school',
                role: 'student' as PortalRole,
              },
              {
                id: 'faculty',
                title: 'Faculty',
                desc: 'Manage courses and assessments',
                icon: 'groups',
                role: 'faculty' as PortalRole,
              },
              {
                id: 'staff',
                title: 'Staff',
                desc: 'Administrative and operational services',
                icon: 'business_center',
                role: 'admin' as PortalRole,
              },
              {
                id: 'guest',
                title: 'Guest / Visitor',
                desc: 'Explore campus and general information',
                icon: 'groups',
                role: null,
              },
            ] as const
          ).map((card) => (
            <RoleGlassCard
              key={card.id}
              title={card.title}
              desc={card.desc}
              icon={card.icon}
              onClick={() => {
                if (card.role) {
                  onNavigateLogin(card.role);
                } else {
                  setActiveModal('guest');
                }
              }}
            />
          ))}
        </section>
      </main>

      {/* Modals for Overview / About Us / Guest / Quick Search */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-2xl bg-[#071935]/95 border border-white/20 shadow-2xl p-6 text-white space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline text-[20px] font-bold">
                {activeModal === 'overview' && 'CampusConnect Platform Overview'}
                {activeModal === 'about' && 'About Us — GM University Engineering & Technology'}
                {activeModal === 'guest' && 'Guest & Visitor Campus Guide'}
                {activeModal === 'search' && 'Search GMU CampusConnect'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
                className="text-white/75 hover:text-white p-1 rounded-lg"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {activeModal === 'overview' && (
              <div className="space-y-3 text-[14px] text-white/85">
                <p>
                  CampusConnect unifies GM University academic workflows into one live workspace for
                  Students, Faculty, and Administrative Staff.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="font-semibold text-[#38bdf8]">Student Workspace</div>
                    <p className="text-[12.5px] text-white/75">
                      Real-time timetable, attendance tracking, coursework files, announcements, and study room bookings.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="font-semibold text-[#38bdf8]">Faculty Workspace</div>
                    <p className="text-[12.5px] text-white/75">
                      Live class alerts, 1st–10th hour attendance, section announcements, and assignment uploads.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="font-semibold text-[#38bdf8]">Admin Operations</div>
                    <p className="text-[12.5px] text-white/75">
                      ID-based account provisioning, email updates, booking approvals, and service desk resolution.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'about' && (
              <div className="space-y-4 text-[14px] text-white/85">
                <p>
                  GM University of Engineering &amp; Technology (Davangere) — School of Computer Science
                  and Technology (SCST) operates Scheme 2026 B.Tech programs with integrated digital campus
                  management.
                </p>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-[13px] space-y-1.5">
                  <div><strong className="text-white">Sections Active:</strong> CS2A (C-213), CS2B (C-214), CS2C (C-215)</div>
                  <div><strong className="text-white">Academic Term:</strong> 2026–27 · 3rd Semester B.Tech CSE</div>
                  <div><strong className="text-white">Access Policy:</strong> Institutional IDs provisioned directly by GMU Admin</div>
                </div>
                <div className="p-4 rounded-xl bg-black/45 border border-white/15 flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full sm:w-44 h-28 rounded-lg overflow-hidden bg-black border border-white/10 shrink-0">
                    <img
                      src="/assets/aistudio/Neon_Glass_Card_Stack_4b40bffa.png"
                      alt="CampusConnect Glass Architecture"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-[12px] font-semibold uppercase tracking-[0.5px] text-white/70">
                      Developed by
                    </div>
                    <div className="text-[15px] font-semibold text-white">
                      CampusConnect Engineering Team · GM University (SCST)
                    </div>
                    <p className="text-[13px] text-white/75 leading-[19px]">
                      Designed and built for B.Tech Computer Science &amp; Engineering students, faculty, and
                      campus operations to unify attendance, timetables, coursework, and announcements.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'guest' && (
              <div className="space-y-3 text-[14px] text-white/85">
                <p>
                  Welcome to GM University! Explore key academic blocks, campus facilities, and visitor
                  information below.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="font-semibold text-white">Engineering &amp; Tech Block</div>
                    <p className="text-white/75">Rooms C-213, C-214, C-215 · Central Clock Tower Wing</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="font-semibold text-white">Central Library &amp; Labs</div>
                    <p className="text-white/75">Open 08:00 AM – 08:00 PM · Study Rooms &amp; Research Pods</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="font-semibold text-white">Administrative Office</div>
                    <p className="text-white/75">Block A, Ground Floor · Admissions &amp; ID Support</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="font-semibold text-white">Campus Events Desk</div>
                    <p className="text-white/75">Main Auditorium &amp; Innovation Hub · Daily Visitor Passes</p>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'search' && (
              <div className="space-y-3">
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search portals, blocks, rooms, or services..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-[14px] text-white placeholder-white/55 focus:outline-none focus:border-[#38bdf8]"
                />
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {filteredSearch.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        if (item.role) {
                          onNavigateLogin(item.role);
                        } else {
                          setActiveModal('guest');
                        }
                      }}
                      className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                    >
                      <div className="text-[14px] font-semibold text-white">{item.title}</div>
                      <div className="text-[12px] text-white/70 mt-0.5">{item.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-full border border-white/20 text-[13px] font-semibold text-white/85 hover:text-white"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  onNavigateLogin('student');
                }}
                className="px-5 py-2 rounded-full bg-[#1c8bf5] hover:bg-[#299bff] text-white text-[13px] font-semibold"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RoleGlassCard({
  title,
  desc,
  icon,
  onClick,
}: {
  title: string;
  desc: string;
  icon: string;
  onClick: () => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    const sheen = sheenRef.current;
    if (!el || !sheen) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    sheen.style.opacity = '1';
    sheen.style.background = `radial-gradient(220px circle at ${px.toFixed(1)}% ${py.toFixed(1)}%, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.06) 44%, transparent 74%)`;
  };

  const handleMouseLeave = () => {
    const sheen = sheenRef.current;
    if (sheen) {
      sheen.style.opacity = '0';
    }
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative overflow-hidden text-left rounded-[18px] px-5 py-4 backdrop-blur-md saturate-125 border border-white/20 hover:border-white/38 transition-[border-color,background,box-shadow] duration-200 flex items-center justify-between gap-3"
      style={{
        background:
          'linear-gradient(155deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 48%, rgba(6, 15, 32, 0.18) 100%)',
        boxShadow:
          'inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 8px 24px -10px rgba(0, 0, 0, 0.45)',
      }}
    >
      {/* Lite Diagonal Glossy Glass Sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(125deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.02) 34%, transparent 50%)',
        }}
      />

      {/* Single Subtle Curved Wave Line Across Card */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[58%]"
      >
        <path
          d="M0 54 C68 24, 148 76, 230 44 C268 30, 296 36, 320 48"
          fill="none"
          stroke="rgba(255, 255, 255, 0.24)"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>

      {/* Cursor-Reactive Liquid Specular Highlight */}
      <span
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200"
      />

      {/* Left Icon + Vertical Divider + Title with Short Blue Dash + Description */}
      <div className="relative z-10 flex items-center gap-4 min-w-0 flex-1">
        <div className="text-white/95 shrink-0 flex items-center justify-center">
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 32, fontVariationSettings: "'FILL' 0, 'wght' 300" }}
          >
            {icon}
          </span>
        </div>

        <span className="h-12 w-px bg-white/18 shrink-0" aria-hidden="true" />

        <div className="min-w-0 flex-1">
          <div className="font-headline text-[16.5px] leading-[21px] font-semibold text-white">
            {title}
          </div>
          <div className="w-4 h-[2px] bg-[#1890ff] rounded-full my-1.5" aria-hidden="true" />
          <p className="text-[12px] leading-[16.5px] text-white/80">{desc}</p>
        </div>
      </div>

      <span className="relative z-10 w-8 h-8 rounded-full border border-white/25 bg-white/[0.07] group-hover:bg-white/18 group-hover:border-white/45 flex items-center justify-center text-white/90 shrink-0 transition-colors">
        <span className="material-symbols-outlined" style={{ fontSize: 15 }}>
          arrow_forward
        </span>
      </span>
    </button>
  );
}
