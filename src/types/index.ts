export type EquipmentType =
  | "Cameras"
  | "Tripods"
  | "Audio"
  | "Lighting"
  | "Others"
  | "Rooms";
export type EquipmentStatus = "Available" | "Unavailable" | "Maintenance";
export type BookingStatus =
  | "Confirmed"
  | "Overdue"
  | "Returned"
  | "Cancelled"
  | "Pending"
  | "Rejected";
export type UserRole = "Student" | "Staff";

export interface Equipment {
  id: string;
  equipmentId: string;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  description?: string;
  createdAt: string;
  updatedAt: string;
  allowedRoles?: string[];
}

export interface BookingItem {
  id: string;
  equipmentId: string;
  name: string;
}

export interface Booking {
  id: string;
  userId: string;
  items: BookingItem[];
  userEmail: string;
  userName: string;
  startDateTime: string; // ISO string
  endDateTime: string; // ISO string
  status: BookingStatus;
  bookingFormUrl?: string;
  riskAssessmentUrl?: string;
  createdAt: string;
  rejectionReason?: string;
  wasOverdue?: boolean;
  returnedAt?: string;
  staffInitials?: string;
}

export interface Notification {
  id: string;
  type: "info" | "success" | "warning" | "error";
  message: string;
  createdAt: string;
  read: boolean;
  bookingId?: string;
  userId?: string;
  userEmail?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  displayName: string;
  approvalStatus?: "Pending" | "Approved" | "Rejected"; // Only relevant for Students
  course?: string;
}

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}
