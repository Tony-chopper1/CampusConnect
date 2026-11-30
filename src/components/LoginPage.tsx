import React, { useRef, useState } from 'react';
import type { PortalRole } from '../types/campus';

const ROLE_DEFAULTS: Record<
  PortalRole,
  {
    label: string;
    fieldLabel: string;
    fieldType: 'text' | 'email';
    fieldIcon: string;
    defaultCredential: string;
    defaultPassword: string;
  }
> = {
  student: {
    label: 'Student',
    fieldLabel: 'ID',
    fieldType: 'text',
    fieldIcon: 'badge',
    defaultCredential: 'U25E01CS001',
    defaultPassword: 'STU@1234',
  },
  faculty: {
    label: 'Faculty',
    fieldLabel: 'ID',
    fieldType: 'text',
    fieldIcon: 'badge',
    defaultCredential: 'F25CS001',
    defaultPassword: 'FAC@987',
  },
  admin: {
    label: 'Admin',
    fieldLabel: 'Email',
    fieldType: 'email',
    fieldIcon: 'mail',
    defaultCredential: 'testover28@gmail.com',
    defaultPassword: 'Test@123',
  },
};

export function LoginPage({
  initialRole = 'student',
  onSignIn,
  onBackToHome,
}: {
  initialRole?: PortalRole;
  onSignIn: (role: PortalRole, identifier: string, password: string) => string | null;
  onBackToHome?: () => void;
}) {
  const [selectedRole, setSelectedRole] = useState<PortalRole>(initialRole);
  const [credential, setCredential] = useState(ROLE_DEFAULTS[initialRole].defaultCredential);
  const [password, setPassword] = useState(ROLE_DEFAULTS[initialRole].defaultPassword);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [infoModal, setInfoModal] = useState<{ title: string; body: string } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateX = (-y * 2.5).toFixed(2);
    const rotateY = (x * 2.5).toFixed(2);
    el.style.transform = `perspective(1200px) translateY(-2px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handleCardMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
  };

  const handleRoleChange = (role: PortalRole) => {
    setSelectedRole(role);
    setCredential(ROLE_DEFAULTS[role].defaultCredential);
    setPassword(ROLE_DEFAULTS[role].defaultPassword);
    setAuthError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = onSignIn(
      selectedRole,
      credential.trim() || ROLE_DEFAULTS[selectedRole].defaultCredential,
      password
    );
    setAuthError(error);
  };

  const roleInfo = ROLE_DEFAULTS[selectedRole];

  return (
    <div className="relative min-h-screen w-full overflow-hidden text-white flex flex-col justify-between select-none">
      {/* Background: Full-Bleed Uploaded Campus Building & Blue Sky Image */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#021433]">
        <img
          src="/assets/aistudio/Campus_Building_Against_Blue_Sky_cf3da040.png"
          alt="GM University Engineering and Technology Building"
          className="h-full w-full object-cover object-left md:object-center"
        />
      </div>

      {/* Top Header Bar */}
      <header className="relative z-10 w-full px-6 lg:px-10 pt-5 pb-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBackToHome && (
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-[12.5px] font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                arrow_back
              </span>
              <span>Home</span>
            </button>
          )}
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-[0_0_10px_rgba(16,185,129,0.8)] shrink-0" />
            <span className="text-[14px] font-medium tracking-tight text-white/95">
              GM University Authentication Server
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setInfoModal({
              title: 'Help & Support',
              body: 'For login assistance, contact GM University IT Services at support@gmuniversity.edu or visit Block A, Room 104.',
            })
          }
          className="flex items-center gap-2 text-[14px] font-medium text-white/90 hover:text-white transition-colors"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 19 }}>
            help
          </span>
          <span>Help &amp; Support</span>
        </button>
      </header>

      {/* Main Content Area: Right-Aligned Frosted Glass 3D Login Card */}
      <main
        className="relative z-10 flex-1 flex items-center justify-center lg:justify-end px-4 sm:px-8 lg:px-20 xl:px-28 py-6"
        style={{ perspective: '1200px' }}
      >
        <div
          ref={cardRef}
          onMouseMove={handleCardMouseMove}
          onMouseLeave={handleCardMouseLeave}
          className="w-full max-w-[436px] rounded-[28px] p-7 sm:p-8 backdrop-blur-2xl border border-white/30 border-t-white/45 text-white transition-[transform,box-shadow] duration-200 ease-out"
          style={{
            transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg)',
            transformStyle: 'preserve-3d',
            background:
              'linear-gradient(155deg, rgba(255, 255, 255, 0.18) 0%, rgba(36, 86, 136, 0.42) 48%, rgba(10, 34, 68, 0.65) 100%)',
            boxShadow:
              'inset 0 1px 1px rgba(255, 255, 255, 0.48), inset 0 -2px 4px rgba(3, 18, 44, 0.42), 0 3px 0 rgba(5, 24, 58, 0.68), 0 24px 54px -12px rgba(0, 0, 0, 0.72), 0 0 24px -8px rgba(56, 189, 248, 0.18)',
          }}
        >
          {/* Card Heading */}
          <div>
            <h1 className="font-headline text-[30px] leading-[36px] font-bold tracking-[-0.4px] text-white">
              Welcome Back!
            </h1>
            <p className="text-[13.5px] leading-[20px] text-white/85 mt-1.5">
              Select your role to access your campus workspace.
            </p>
          </div>

          {/* Role Selector Pill Bar */}
          <div className="mt-5 rounded-full bg-[#072144]/65 border border-white/15 p-1 flex items-center">
            {(
              [
                { id: 'student', label: 'Student', icon: 'school' },
                { id: 'faculty', label: 'Faculty', icon: 'person' },
                { id: 'admin', label: 'Admin', icon: 'verified_user' },
              ] as const
            ).map((tab, idx) => {
              const isActive = selectedRole === tab.id;
              return (
                <React.Fragment key={tab.id}>
                  {idx > 0 && !isActive && selectedRole !== (idx === 1 ? 'student' : 'faculty') && (
                    <span className="h-4 w-px bg-white/20 shrink-0" aria-hidden="true" />
                  )}
                  <button
                    type="button"
                    onClick={() => handleRoleChange(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-[13.5px] font-medium transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-gradient-to-b from-[#3ea4ee] via-[#207dd4] to-[#1254a4] text-white border border-[#8fd3ff]/75 shadow-[0_0_20px_rgba(56,189,248,0.45),inset_0_1px_0_rgba(255,255,255,0.5)] font-semibold'
                        : 'text-white/85 hover:text-white'
                    }`}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 17 }}>
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          {/* Selected Role Confirmation Strip */}
          <div className="mt-3.5 rounded-full px-4 py-2 bg-[#0a4278]/55 border border-[#38bdf8]/35 flex items-center gap-2.5 text-[13px] text-white/95">
            <span className="material-symbols-outlined text-[#5bc0f8] shrink-0" style={{ fontSize: 18 }}>
              {selectedRole === 'student'
                ? 'school'
                : selectedRole === 'faculty'
                  ? 'person'
                  : 'verified_user'}
            </span>
            <span>You are selected {roleInfo.label} portal!</span>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {/* Role-aware Credential Field: ID for Student & Faculty, Email for Admin */}
            <div>
              <label
                htmlFor="login-credential"
                className="block text-[13px] font-medium text-white/95 mb-1.5"
              >
                {roleInfo.fieldLabel}
              </label>
              <div className="rounded-full bg-white/[0.11] border border-white/25 focus-within:border-[#38bdf8] focus-within:bg-white/[0.16] px-4 py-2.5 flex items-center gap-3 transition-colors">
                <span className="material-symbols-outlined text-white/80 shrink-0" style={{ fontSize: 18 }}>
                  {roleInfo.fieldIcon}
                </span>
                <input
                  id="login-credential"
                  type={roleInfo.fieldType}
                  required
                  value={credential}
                  onChange={(e) => {
                    setCredential(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  className={`w-full bg-transparent text-[14px] text-white placeholder-white/50 focus:outline-none ${
                    roleInfo.fieldType === 'text' ? 'tabular-nums' : ''
                  }`}
                  placeholder={roleInfo.defaultCredential}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="text-[13px] font-medium text-white/95">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setInfoModal({
                      title: 'Reset Password',
                      body: 'Password resets are managed via GM University Single Sign-On (LDAP). Visit id.gmuniversity.edu or contact the IT Help Desk.',
                    })
                  }
                  className="text-[12.5px] font-medium text-[#38bdf8] hover:text-[#7dd3fc] transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="rounded-full bg-white/[0.11] border border-white/25 focus-within:border-[#38bdf8] focus-within:bg-white/[0.16] px-4 py-2.5 flex items-center gap-3 transition-colors">
                <span className="material-symbols-outlined text-white/80 shrink-0" style={{ fontSize: 18 }}>
                  lock
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  className="w-full bg-transparent text-[14px] text-white placeholder-white/50 focus:outline-none"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-white/80 hover:text-white flex items-center justify-center shrink-0"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl px-3.5 py-2.5 bg-rose-500/20 border border-rose-300/45 text-rose-100 text-[12.5px] font-medium flex items-center gap-2"
              >
                <span className="material-symbols-outlined shrink-0" style={{ fontSize: 17 }}>
                  error
                </span>
                <span>{authError}</span>
              </div>
            )}

            {/* Remember Me & Session */}
            <div className="flex items-center justify-between pt-0.5 text-[12.5px]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={rememberMe}
                  onClick={() => setRememberMe((r) => !r)}
                  className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${
                    rememberMe
                      ? 'bg-[#2196f3] text-white'
                      : 'bg-white/15 border border-white/35 text-transparent'
                  }`}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 13 }}>
                    check
                  </span>
                </button>
                <span className="text-white/90">Remember My Credentials</span>
              </label>
              <span className="text-white/75">30-day session</span>
            </div>

            {/* Primary Sign In Button */}
            <button
              type="submit"
              className="w-full mt-1 py-3 px-5 rounded-full bg-gradient-to-r from-[#3ca3eb] via-[#1c77d2] to-[#114ea0] border border-[#8fd3ff]/65 text-white font-semibold text-[15px] shadow-[0_8px_24px_rgba(17,78,160,0.6),inset_0_1px_1px_rgba(255,255,255,0.48)] hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              <span>Sign In as {roleInfo.label}</span>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                arrow_forward
              </span>
            </button>
          </form>

          {/* Admin-Managed Access Note (Sign Up removed) */}
          <div className="mt-4 pt-3.5 border-t border-white/15 flex items-center justify-center gap-2 text-[12px] text-white/85 text-center">
            <span className="material-symbols-outlined text-[#38bdf8] shrink-0" style={{ fontSize: 16 }}>
              verified_user
            </span>
            <span>Access &amp; IDs are provisioned by GM University Admin</span>
          </div>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="relative z-10 w-full px-6 lg:px-14 pb-5 pt-2">
        <div className="border-t border-white/25 pt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12.5px] text-white/80">
          <span>&copy; 2026 CampusConnect Inc. All rights reserved.</span>
          <span className="text-white/40">|</span>
          <button
            type="button"
            onClick={() =>
              setInfoModal({
                title: 'Privacy Policy',
                body: 'CampusConnect processes student, faculty, and administrative records strictly for GM University academic operations.',
              })
            }
            className="hover:text-white transition-colors"
          >
            Privacy Policy
          </button>
          <span className="text-white/40">|</span>
          <button
            type="button"
            onClick={() =>
              setInfoModal({
                title: 'Terms of Service',
                body: 'Access to CampusConnect is restricted to authorized GM University students, faculty, and administrative personnel.',
              })
            }
            className="hover:text-white transition-colors"
          >
            Terms of Service
          </button>
          <span className="text-white/40">|</span>
          <button
            type="button"
            onClick={() =>
              setInfoModal({
                title: 'SOC2 Certified',
                body: 'CampusConnect infrastructure follows SOC2 Type II security controls with encrypted university LDAP authentication.',
              })
            }
            className="hover:text-white transition-colors"
          >
            SOC2 Certified.
          </button>
        </div>
      </footer>

      {/* Info Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInfoModal(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl p-6 bg-[#072247]/95 border border-white/25 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold">{infoModal.title}</h2>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close modal"
                className="text-white/75 hover:text-white p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="text-[14px] leading-[21px] text-white/85">{infoModal.body}</p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="px-4 py-2 rounded-full bg-[#1c77d2] hover:bg-[#2386e6] text-white text-[13px] font-semibold"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
