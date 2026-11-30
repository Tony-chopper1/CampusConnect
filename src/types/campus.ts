export type PortalRole = 'student' | 'faculty' | 'admin';

export type StatusVariant =
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'completed'
  | 'ongoing'
  | 'upcoming'
  | 'scheduled';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
}

export interface PortalProfile {
  suite: string;
  badge: string;
  name: string;
  sub: string;
  initials: string;
  nav: NavItem[];
}

export interface UserProfileSettings {
  phone: string;
  emergencyContact: string;
  photoUrl?: string;
  password: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  email: string;
  dept: string;
  designation: string;
  roleLine: string;
  sections: string;
}

export interface ActiveAccountInfo {
  id: string;
  name: string;
  email: string;
  dept: string;
  roleLine: string;
  sub: string;
  initials: string;
  section?: 'CS2A' | 'CS2B' | 'CS2C';
}

export interface DirectoryUser {
  name: string;
  email: string;
  id: string;
  role: 'Student' | 'Faculty' | 'Staff' | 'Admin';
  dept: string;
  status: 'Active' | 'Inactive';
  joined: string;
}

export interface FacultyStudent {
  slNo: number;
  section: 'CS2A' | 'CS2B' | 'CS2C';
  name: string;
  usn: string;
  course: string;
  sem: string;
  attendance: number;
  status: 'Present' | 'Late' | 'Absent';
}

export interface CourseItem {
  code: string;
  name: string;
  coordinator: string;
  credits: string;
  attendance: number;
}

export interface AssignmentAttachment {
  fileName: string;
  dataUrl: string;
  fileType: string;
  sizeBytes: number;
}

export interface AssignmentItem {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  dueDateIso?: string;
  status: 'Pending' | 'Submitted';
  grade?: string;
  pendingEvaluations?: number;
  frontPageFile?: AssignmentAttachment;
  contentFile?: AssignmentAttachment;
}

export interface LostFoundItem {
  id: string;
  title: string;
  description: string;
  location: string;
  date: string;
  type: 'Found' | 'Lost';
  photoUrl?: string;
  reportedBy?: string;
  claimedOrMatched?: boolean;
}

export interface ServiceRequestItem {
  id: string;
  title: string;
  category: string;
  location: string;
  submittedDate: string;
  assignedTo: string;
  status: 'In Progress' | 'Resolved';
}

export interface ResourceBookingItem {
  id: string;
  resource: string;
  purpose: string;
  requestedBy: string;
  date: string;
  timeSlot: string;
  status: 'Confirmed' | 'Pending' | 'Declined';
}

export interface CampusEventItem {
  id: number;
  title: string;
  date: string;
  venue: string;
  desc: string;
  registered: boolean;
}

export interface CampusNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  targetSections: Array<'CS2A' | 'CS2B' | 'CS2C'>;
  postedByName: string;
  postedById: string;
  postedByRole: string;
  createdAt: string;
  priority: 'Normal' | 'Important';
}
