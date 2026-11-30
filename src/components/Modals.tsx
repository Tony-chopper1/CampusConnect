import React, { useState } from 'react';
import type { AssignmentAttachment, AssignmentItem, DirectoryUser, LostFoundItem } from '../types/campus';
import { StatusBadge } from './PortalUI';

export type ActiveModal =
  | { type: 'addUser' }
  | { type: 'createAssignment' }
  | { type: 'editAssignment'; assignment: AssignmentItem }
  | { type: 'reportLost' }
  | { type: 'viewUser'; user: DirectoryUser }
  | { type: 'viewLostItem'; item: LostFoundItem }
  | null;

export interface AssignmentFormPayload {
  title: string;
  course: string;
  dueDate: string;
  dueDateIso: string;
  frontPageFile?: AssignmentAttachment;
  contentFile?: AssignmentAttachment;
}

export function ModalManager({
  modal,
  onClose,
  onAddUser,
  onCreateAssignment,
  onUpdateAssignment,
  onReportLost,
  onToggleLostFoundClaim,
}: {
  modal: ActiveModal;
  onClose: () => void;
  onAddUser: (user: Omit<DirectoryUser, 'status' | 'joined'>) => void;
  onCreateAssignment: (payload: AssignmentFormPayload) => void;
  onUpdateAssignment: (id: string, payload: AssignmentFormPayload) => void;
  onReportLost: (
    title: string,
    location: string,
    itemType: 'Lost' | 'Found',
    description: string,
    photoUrl?: string
  ) => void;
  onToggleLostFoundClaim: (id: string) => void;
}) {
  if (!modal) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-md flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="liquid-glass border border-border rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        {modal.type === 'addUser' && <AddUserModalContent onClose={onClose} onAddUser={onAddUser} />}
        {modal.type === 'createAssignment' && (
          <AssignmentFormModalContent
            key="create-assignment"
            mode="create"
            onClose={onClose}
            onSave={(payload) => onCreateAssignment(payload)}
          />
        )}
        {modal.type === 'editAssignment' && (
          <AssignmentFormModalContent
            key={`edit-assignment-${modal.assignment.id}`}
            mode="edit"
            initialAssignment={modal.assignment}
            onClose={onClose}
            onSave={(payload) => onUpdateAssignment(modal.assignment.id, payload)}
          />
        )}
        {modal.type === 'reportLost' && (
          <ReportLostModalContent onClose={onClose} onReportLost={onReportLost} />
        )}
        {modal.type === 'viewUser' && <ViewUserModalContent user={modal.user} onClose={onClose} />}
        {modal.type === 'viewLostItem' && (
          <ViewLostItemModalContent
            item={modal.item}
            onClose={onClose}
            onToggleClaim={(id) => {
              onToggleLostFoundClaim(id);
              onClose();
            }}
          />
        )}
      </div>
    </div>
  );
}

function AddUserModalContent({
  onClose,
  onAddUser,
}: {
  onClose: () => void;
  onAddUser: (user: Omit<DirectoryUser, 'status' | 'joined'>) => void;
}) {
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Student' | 'Faculty' | 'Staff' | 'Admin'>('Student');
  const [id, setId] = useState('');
  const [dept, setDept] = useState('Computer Science');
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddUser({
      name: name.trim(),
      role,
      id: id.trim().toUpperCase(),
      dept,
      email: email.trim(),
    });
    onClose();
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-headline text-[18px] leading-[24px] font-semibold text-text-primary">
          Add New Campus User
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="text-text-muted hover:text-text-primary p-1 rounded-md"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">Full Name</label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Meera Kulkarni"
            className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[14px] font-semibold text-text-secondary mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'Student' | 'Faculty' | 'Staff' | 'Admin')}
              className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
            >
              <option value="Student">Student</option>
              <option value="Faculty">Faculty</option>
              <option value="Staff">Staff</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-semibold text-text-secondary mb-1">USN / Employee ID</label>
            <input
              required
              type="text"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="4GM23CS045"
              className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
            />
          </div>
        </div>
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">Department</label>
          <select
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
          >
            <option>Computer Science</option>
            <option>Information Science</option>
            <option>Electronics</option>
            <option>Administration</option>
          </select>
        </div>
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">Email Address</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@gmuniversity.edu"
            className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border text-[14px] font-semibold text-text-primary hover:bg-light-surface-raised whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold whitespace-nowrap shrink-0"
          >
            Create User
          </button>
        </div>
      </form>
    </>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function parseDueDateToIso(dueDateStr: string | undefined, fallbackIso: string): string {
  if (!dueDateStr) return fallbackIso;
  const parsed = new Date(dueDateStr);
  if (Number.isNaN(parsed.getTime())) return fallbackIso;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const ASSIGNMENT_COURSE_OPTIONS = [
  'UE25CS2303 (OOPS) · Ms. Latha K B',
  'UE25CS2303 (OOPS) · Mr. Adithya M.S',
  'UE25CS2303 (OOPS) · Ms. Harshitha H.V',
  'UE25CS2301 (DCS) · Mrs. Savitha K C',
  'UE25CS2302 (COA) · Mr. Ravinandan R Jannu',
  'UE25CS2302 (COA) · Ms. Saima Anjum',
  'UE25CS2304 (OS) · Mrs. Sindhu R.R',
  'UE25CS2304 (OS) · Dr. Shivanagowda G M',
  'CS25TSCS03 (TC) · Ms. Sanjana A T',
];

function AssignmentFormModalContent({
  mode,
  initialAssignment,
  onClose,
  onSave,
}: {
  mode: 'create' | 'edit';
  initialAssignment?: AssignmentItem;
  onClose: () => void;
  onSave: (payload: AssignmentFormPayload) => void;
}) {
  const [title, setTitle] = useState(initialAssignment?.title ?? '');
  const [course, setCourse] = useState(
    initialAssignment?.course ?? 'UE25CS2303 (OOPS) · Ms. Latha K B'
  );
  const [dueDateIso, setDueDateIso] = useState(() =>
    initialAssignment?.dueDateIso ?? parseDueDateToIso(initialAssignment?.dueDate, '2026-12-05')
  );
  const [frontPageFile, setFrontPageFile] = useState<AssignmentAttachment | undefined>(
    initialAssignment?.frontPageFile
  );
  const [contentFile, setContentFile] = useState<AssignmentAttachment | undefined>(
    initialAssignment?.contentFile
  );

  const courseOptions = ASSIGNMENT_COURSE_OPTIONS.includes(course)
    ? ASSIGNMENT_COURSE_OPTIONS
    : [course, ...ASSIGNMENT_COURSE_OPTIONS];

  const handleFilePick = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<AssignmentAttachment | undefined>>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter({
          fileName: file.name,
          dataUrl: reader.result,
          fileType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = new Date(`${dueDateIso}T00:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    onSave({
      title: title.trim(),
      course,
      dueDate: formatted,
      dueDateIso,
      frontPageFile,
      contentFile,
    });
    onClose();
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-headline text-[18px] leading-[24px] font-semibold text-text-primary">
          {mode === 'edit' ? 'Edit Assignment' : 'Create Assignment'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="text-text-muted hover:text-text-primary p-1 rounded-md"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">Title</label>
          <input
            required
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Dynamic Programming Lab"
            className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
          />
        </div>
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">Course</label>
          <select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
          >
            {courseOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">Due Date</label>
          <input
            required
            type="date"
            value={dueDateIso}
            onChange={(e) => setDueDateIso(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
          />
        </div>

        {/* Upload Option 1: Front Page */}
        <div className="p-3.5 rounded-xl border border-border bg-light-background/70 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="assignment-frontpage-upload"
              className="text-[13px] font-semibold text-text-primary flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-accent-cobalt" style={{ fontSize: 18 }}>
                article
              </span>
              <span>1. Upload Front Page</span>
            </label>
            {frontPageFile && (
              <button
                type="button"
                onClick={() => setFrontPageFile(undefined)}
                className="text-[12px] font-semibold text-error hover:underline"
              >
                Remove
              </button>
            )}
          </div>
          <input
            id="assignment-frontpage-upload"
            type="file"
            accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,image/*"
            onChange={(e) => handleFilePick(e, setFrontPageFile)}
            className="w-full text-[12px] text-text-secondary file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-border file:text-[12px] file:font-semibold file:bg-light-surface file:text-text-primary hover:file:border-primary"
          />
          {frontPageFile && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-primary-subtle/50 border border-primary-border text-[12px]">
              <span className="font-medium text-text-primary truncate">{frontPageFile.fileName}</span>
              <span className="text-text-muted shrink-0 tabular-nums">
                {formatFileSize(frontPageFile.sizeBytes)}
              </span>
            </div>
          )}
        </div>

        {/* Upload Option 2: Content */}
        <div className="p-3.5 rounded-xl border border-border bg-light-background/70 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="assignment-content-upload"
              className="text-[13px] font-semibold text-text-primary flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-accent-cobalt" style={{ fontSize: 18 }}>
                upload_file
              </span>
              <span>2. Upload Content</span>
            </label>
            {contentFile && (
              <button
                type="button"
                onClick={() => setContentFile(undefined)}
                className="text-[12px] font-semibold text-error hover:underline"
              >
                Remove
              </button>
            )}
          </div>
          <input
            id="assignment-content-upload"
            type="file"
            accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip,image/*"
            onChange={(e) => handleFilePick(e, setContentFile)}
            className="w-full text-[12px] text-text-secondary file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-border file:text-[12px] file:font-semibold file:bg-light-surface file:text-text-primary hover:file:border-primary"
          />
          {contentFile && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-primary-subtle/50 border border-primary-border text-[12px]">
              <span className="font-medium text-text-primary truncate">{contentFile.fileName}</span>
              <span className="text-text-muted shrink-0 tabular-nums">
                {formatFileSize(contentFile.sizeBytes)}
              </span>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border text-[14px] font-semibold text-text-primary hover:bg-light-surface-raised whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold whitespace-nowrap shrink-0"
          >
            {mode === 'edit' ? 'Save Changes' : 'Publish Assignment'}
          </button>
        </div>
      </form>
    </>
  );
}

function ReportLostModalContent({
  onClose,
  onReportLost,
}: {
  onClose: () => void;
  onReportLost: (
    title: string,
    location: string,
    itemType: 'Lost' | 'Found',
    description: string,
    photoUrl?: string
  ) => void;
}) {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [itemType, setItemType] = useState<'Lost' | 'Found'>('Lost');
  const [photoPreview, setPhotoPreview] = useState<string | undefined>(undefined);
  const [photoName, setPhotoName] = useState<string>('');

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onReportLost(title.trim(), location.trim(), itemType, description.trim(), photoPreview);
    onClose();
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-headline text-[18px] leading-[24px] font-semibold text-text-primary">
          Report Lost or Found Item
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="text-text-muted hover:text-text-primary p-1 rounded-md"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">Report Type</label>
          <div className="grid grid-cols-2 gap-2">
            {(['Lost', 'Found'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setItemType(t)}
                className={`py-2 rounded-lg text-[14px] font-semibold border transition-colors ${
                  itemType === t
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-light-background text-text-secondary border-border hover:text-text-primary'
                }`}
              >
                {t} Item
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">Item Name</label>
          <input
            required
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Black Scientific Calculator"
            className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
          />
        </div>
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">Campus Location</label>
          <input
            required
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Room C-214"
            className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
          />
        </div>
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">Description</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe color, brand, distinguishing marks, or when it was last seen..."
            className="w-full px-3 py-2 rounded-lg border border-border bg-light-background text-[14px] text-text-primary"
          />
        </div>
        <div>
          <label className="block text-[14px] font-semibold text-text-secondary mb-1">
            Item Photo (Optional)
          </label>
          {photoPreview ? (
            <div className="relative rounded-xl overflow-hidden border border-border bg-light-background">
              <img
                src={photoPreview}
                alt="Uploaded item preview"
                referrerPolicy="no-referrer"
                className="w-full h-44 object-cover"
              />
              <div className="flex items-center justify-between px-3 py-2 bg-light-surface/90 border-t border-border-light text-[12px]">
                <span className="text-text-secondary truncate">{photoName || 'Selected photo'}</span>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoPreview(undefined);
                    setPhotoName('');
                  }}
                  className="text-error font-semibold hover:underline whitespace-nowrap shrink-0 ml-2"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center gap-1.5 w-full px-4 py-5 rounded-xl border border-dashed border-border bg-light-background hover:border-primary cursor-pointer transition-colors">
              <span className="material-symbols-outlined text-accent-cobalt" style={{ fontSize: 26 }}>
                add_a_photo
              </span>
              <span className="text-[13px] font-semibold text-text-primary">Upload a photo of the item</span>
              <span className="text-[12px] text-text-muted">PNG, JPG, or WEBP from your device</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>
          )}
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border text-[14px] font-semibold text-text-primary hover:bg-light-surface-raised whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold whitespace-nowrap shrink-0"
          >
            Submit Report
          </button>
        </div>
      </form>
    </>
  );
}

function ViewLostItemModalContent({
  item,
  onClose,
  onToggleClaim,
}: {
  item: LostFoundItem;
  onClose: () => void;
  onToggleClaim: (id: string) => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <StatusBadge
            text={item.claimedOrMatched ? 'Under Review' : item.type}
            variant={item.claimedOrMatched ? 'info' : item.type === 'Found' ? 'success' : 'error'}
          />
          <span className="text-[12px] text-text-muted tabular-nums">{item.date}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="text-text-muted hover:text-text-primary p-1 rounded-md shrink-0"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <div className="rounded-xl overflow-hidden border border-border bg-light-background aspect-[4/3] w-full flex items-center justify-center">
        {item.photoUrl && !imgError ? (
          <img
            src={item.photoUrl}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-text-muted p-6 text-center">
            <span className="material-symbols-outlined text-accent-cobalt" style={{ fontSize: 36 }}>
              inventory_2
            </span>
            <span className="text-[13px] font-medium text-text-secondary">{item.title}</span>
            <span className="text-[12px] text-text-muted">No photo attached to this report</span>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="font-headline text-[20px] leading-[26px] font-bold text-text-primary">
          {item.title}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-light-background border border-border-light text-[13px]">
          <div className="flex items-start gap-2">
            <span className="material-symbols-outlined text-accent-cobalt shrink-0" style={{ fontSize: 18 }}>
              location_on
            </span>
            <div>
              <div className="text-[11px] font-semibold uppercase text-text-muted">Location</div>
              <div className="text-text-primary font-medium mt-0.5">{item.location}</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <span className="material-symbols-outlined text-accent-cobalt shrink-0" style={{ fontSize: 18 }}>
              person
            </span>
            <div>
              <div className="text-[11px] font-semibold uppercase text-text-muted">Reported By</div>
              <div className="text-text-primary font-medium mt-0.5">
                {item.reportedBy || 'Campus Student Desk'}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.25px] text-text-muted mb-1">
            Item Description
          </div>
          <p className="text-[14px] leading-[21px] text-text-secondary">
            {item.description || 'No additional description provided.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-border-light">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg border border-border text-[14px] font-semibold text-text-primary hover:bg-light-surface-raised whitespace-nowrap shrink-0"
        >
          Close
        </button>
        <button
          type="button"
          disabled={item.claimedOrMatched}
          onClick={() => onToggleClaim(item.id)}
          className={`px-4 py-2 rounded-lg text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
            item.claimedOrMatched
              ? 'bg-info-subtle text-info border border-info-border cursor-default'
              : 'glossy-primary-btn bg-primary text-on-primary hover:bg-primary-hover'
          }`}
        >
          {item.claimedOrMatched
            ? 'Logged with Student Desk'
            : item.type === 'Found'
              ? 'Submit Ownership Claim'
              : 'I Found This Item'}
        </button>
      </div>
    </div>
  );
}

function ViewUserModalContent({ user, onClose }: { user: DirectoryUser; onClose: () => void }) {
  const initials = user.name
    .split(' ')
    .filter((p) => p.length > 0 && !p.endsWith('.'))
    .map((p) => p[0])
    .slice(0, 2)
    .join('');

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-headline text-[18px] leading-[24px] font-semibold text-text-primary">
          Account Details
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="text-text-muted hover:text-text-primary p-1 rounded-md"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-primary-subtle text-accent-cobalt border border-primary-border flex items-center justify-center text-[16px] font-bold shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[16px] font-semibold text-text-primary">{user.name}</div>
          <div className="text-[13px] text-text-muted">{user.email}</div>
        </div>
        <StatusBadge text={user.status} variant={user.status === 'Active' ? 'success' : 'warning'} />
      </div>
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border-light text-[14px]">
        <div>
          <div className="text-[11px] font-semibold text-text-muted uppercase">User ID</div>
          <div className="text-text-primary tabular-nums mt-0.5">{user.id}</div>
        </div>
        <div>
          <div className="text-[11px] font-semibold text-text-muted uppercase">Role</div>
          <div className="text-text-primary mt-0.5">{user.role}</div>
        </div>
        <div>
          <div className="text-[11px] font-semibold text-text-muted uppercase">Department</div>
          <div className="text-text-primary mt-0.5">{user.dept}</div>
        </div>
        <div>
          <div className="text-[11px] font-semibold text-text-muted uppercase">Joined Date</div>
          <div className="text-text-primary tabular-nums mt-0.5">{user.joined}</div>
        </div>
      </div>
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onClose}
          className="glossy-primary-btn px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold"
        >
          Done
        </button>
      </div>
    </div>
  );
}
