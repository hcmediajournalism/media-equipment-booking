/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { jsPDF } from "jspdf";
import {
  LayoutDashboard,
  CalendarPlus,
  BookOpen,
  LogOut,
  User,
  Package,
  PackagePlus,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  ChevronRight,
  ChevronLeft,
  PlusCircle,
  Trash2,
  Database,
  FileUp as FileUpload,
  FileText,
  FileDown,
  Users,
  ShieldCheck,
  Menu,
  X,
  Camera,
  TrendingUp,
  ArrowRight,
  Calendar,
  MoreVertical,
  Info,
  Edit2,
  Image as ImageIcon,
  Save,
  History,
  DoorOpen,
  Bell,
  XCircle,
  Undo2,
  RefreshCw,
  Lock,
  Trash,
  Minus,
  Plus,
  Ban,
  Wrench,
  Sun,
  Moon,
  Download,
  Upload,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { localStorageService } from "@/src/services/localStorage";
import { cn, formatDate } from "@/src/lib/utils";
import type {
  Equipment,
  EquipmentType,
  EquipmentStatus,
  Booking,
  UserProfile,
  UserRole,
  BookingStatus,
  Notification,
} from "@/src/types";

// Types for views
type View =
  | "home"
  | "book"
  | "my-bookings"
  | "history"
  | "staff"
  | "settings"
  | "rooms";

const TYPE_MIGRATION_MAP: Record<string, EquipmentType> = {
  Camera: "Cameras",
  Tripod: "Tripods",
  Audio: "Audio",
  Lighting: "Lighting",
  Other: "Others",
  Room: "Rooms",
};

export function generateCourseworkPDF(
  booking: Booking,
  userProfile?: UserProfile | null,
  allProfiles?: UserProfile[],
) {
  // Find profile if not directly provided
  let profile = userProfile;
  if (!profile && allProfiles) {
    profile = allProfiles.find(
      (p) =>
        p.uid === booking.userId ||
        p.email.toLowerCase() === booking.userEmail.toLowerCase(),
    );
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Coordinates and spacing
  let y = 20;

  // Draw top border bar in Harlow dark slate color (representing Harlow Media & Journalism Department brand)
  doc.setFillColor(15, 23, 42); // slate-900: R:15, G:23, B:42
  doc.rect(0, 0, 210, 8, "F");

  // Institution / Logo Branding
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text("HARLOW COLLEGE", 20, y + 5);

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // slate-400
  doc.text("JOURNALISM & MEDIA DEPARTMENT", 20, y + 10);

  // Decorative cobalt blue line representing professional media environment
  doc.setDrawColor(37, 99, 235); // blue-600
  doc.setLineWidth(0.8);
  doc.line(20, y + 13, 190, y + 13);

  // Subtitle
  y = y + 22;
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text("COURSEWORK EVIDENCE DOCUMENT", 20, y);

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Official record of equipment loan and reservation for academic assessment.",
    20,
    y + 5,
  );

  // Booking details card
  y = y + 10;
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.3);
  doc.setFillColor(248, 250, 252); // slate-50
  doc.rect(20, y, 170, 42, "FD");

  // Detail fields
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);

  doc.text("STUDENT NAME:", 25, y + 8);
  doc.text("ACADEMIC COURSE:", 25, y + 18);
  doc.text("STUDENT EMAIL:", 25, y + 28);
  doc.text("DATE GENERATED:", 25, y + 36);

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);

  const studentName =
    booking.userName || profile?.displayName || "Academic Student";
  const studentEmail =
    booking.userEmail || profile?.email || "student@harlow-college.ac.uk";
  const studentCourse =
    profile?.course || "Level 3 Media/Journalism Coursework Core";

  doc.text(studentName, 65, y + 8);
  doc.text(studentCourse.toUpperCase(), 65, y + 18);
  doc.text(studentEmail, 65, y + 28);
  doc.text(
    new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }) +
      " at " +
      new Date().toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    65,
    y + 36,
  );

  // Sidebar info in the details card
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text("REFERENCE ID:", 135, y + 8);
  doc.text("LOAN STATUS:", 135, y + 18);

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(29, 78, 216); // blue-700 for ID
  doc.text(booking.id, 135, y + 12);

  doc.setFontSize(10);
  if (booking.status === "Confirmed") {
    doc.setTextColor(16, 185, 129); // green-500
  } else if (booking.status === "Pending") {
    doc.setTextColor(245, 158, 11); // amber-500
  } else {
    doc.setTextColor(220, 38, 38); // red-600
  }
  doc.text(booking.status.toUpperCase(), 135, y + 22);

  // Equipment section header
  y = y + 54;
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("LOAN ITEM RESERVATION LIST", 20, y);

  // Table header
  y = y + 5;
  doc.setFillColor(15, 23, 42); // slate-900 border / header bar
  doc.rect(20, y, 170, 8, "F");

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text("QUANTITY", 24, y + 5.5);
  doc.text("ASSET BRAND & NAME", 52, y + 5.5);
  doc.text("INVENTORY REF ID", 145, y + 5.5);

  // Table rows
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);

  // Group items by name
  interface GroupedItem {
    name: string;
    qty: number;
    equipmentIds: string[];
  }
  const groupedItems: GroupedItem[] = [];
  booking.items.forEach((item) => {
    const matched = groupedItems.find(
      (g) => g.name.toLowerCase() === item.name.toLowerCase(),
    );
    if (matched) {
      matched.qty += 1;
      if (!matched.equipmentIds.includes(item.equipmentId)) {
        matched.equipmentIds.push(item.equipmentId);
      }
    } else {
      groupedItems.push({
        name: item.name,
        qty: 1,
        equipmentIds: [item.equipmentId],
      });
    }
  });

  let itemY = y + 8;
  groupedItems.forEach((group, index) => {
    // Alternate background shading
    if (index % 2 === 0) {
      doc.setFillColor(248, 250, 252); // slate-50
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.rect(20, itemY, 170, 8, "F");

    // borders
    doc.setDrawColor(241, 245, 249); // slate-100
    doc.line(20, itemY + 8, 190, itemY + 8);

    doc.setFont("Helvetica", "bold");
    doc.text(group.qty.toString(), 30, itemY + 5.5);
    doc.text(group.name.toUpperCase(), 52, itemY + 5.5);
    doc.setFont("Helvetica", "normal");
    doc.text(group.equipmentIds.join(", "), 145, itemY + 5.5);

    itemY += 8;
  });

  // Booking Schedule
  y = itemY + 10;
  doc.setFillColor(241, 245, 249); // slate-100 for time alert
  doc.rect(20, y, 170, 22, "F");

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text("PICK-UP TIME:", 25, y + 7);
  doc.text("RETURN DEADLINE:", 25, y + 15);

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);

  const formattedStart =
    new Date(booking.startDateTime).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }) +
    " at " +
    new Date(booking.startDateTime).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  const formattedEnd =
    new Date(booking.endDateTime).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }) +
    " at " +
    new Date(booking.endDateTime).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });

  doc.text(formattedStart, 65, y + 7);
  doc.setTextColor(220, 38, 38); // red text for strict deadline
  doc.text(formattedEnd, 65, y + 15);

  // Add coursework guidelines and college booking agreement terms
  y = y + 26;

  if (y > 195) {
    doc.addPage();
    // Draw top border bar in Harlow dark slate color
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 8, "F");

    // Draw running header on page 2
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text("HARLOW COLLEGE — COURSEWORK EVIDENCE", 20, 20);
    doc.setDrawColor(37, 99, 235); // blue-600
    doc.setLineWidth(0.4);
    doc.line(20, 22, 190, 22);

    y = 30;
  }

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text("HARLOW COLLEGE EQUIPMENT BOOKING CONDITIONS:", 20, y);

  y = y + 5.5;
  doc.setFont("Helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "By booking equipment through Harlow College, you agree to the following conditions:",
    20,
    y,
  );

  y = y + 5;
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);

  const bookingConditions = [
    "All equipment remains the property of Harlow College and must only be used for approved educational purposes.",
    "You are responsible for the equipment from the time it is collected until it is returned and checked back in by authorised staff.",
    "Equipment must be returned on or before the agreed return date and in the same condition it was issued, excluding normal wear and tear.",
    "You must report any loss, damage, faults, or theft immediately to the relevant technician or department staff.",
    "Equipment must not be loaned, transferred, or used by any other person unless authorised by Harlow College staff.",
    "Late returns may affect future borrowing privileges and may be referred to your course department.",
    "You agree to use all equipment safely, responsibly, and in accordance with college policies and manufacturer guidance.",
    "Harlow College reserves the right to refuse, cancel, or revoke equipment bookings where necessary.",
    "Your booking details may be retained for administrative, safeguarding, audit, and coursework verification purposes in line with college policies.",
    "By submitting a booking, you confirm that the information provided is accurate and that you accept these terms and conditions.",
  ];

  bookingConditions.forEach((term, index) => {
    const lines = doc.splitTextToSize(term, 164);
    const neededSpacing = lines.length * 3.8 + 3.5; // beautifully spaced out

    // Check if drawing this bullet will exceed the page height
    if (y + neededSpacing > 275) {
      doc.addPage();
      // Draw top border bar
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, 210, 8, "F");

      // Draw running header
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text("HARLOW COLLEGE — COURSEWORK EVIDENCE", 20, 20);
      doc.setDrawColor(37, 99, 235); // blue-600
      doc.setLineWidth(0.4);
      doc.line(20, 22, 190, 22);

      y = 30;
    }

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`•`, 20, y + 0.5);

    doc.setFont("Helvetica", "normal");
    doc.text(lines, 24, y + 0.5);
    y += neededSpacing;
  });

  // Footer
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Doc Ref: Harlow-Med-${booking.id.substring(0, 5).toUpperCase()}-${new Date().getFullYear()} / Verification Code: ACC-${Math.floor(100000 + Math.random() * 900000)}`,
    20,
    286,
  );
  doc.text("Harlow College, Velizy Avenue, Harlow, Essex CM20 3LH", 140, 286);

  // Save the PDF
  doc.save(`Coursework_Evidence_${booking.id}.pdf`);
}

// Demo Mock Data
const RAW_INVENTORY = [
  { name: "Manfrotto Tripod", qty: 12, type: "Tripods", prefix: "TRP" },
  {
    name: "Canon XA60 Professional Camcorder",
    qty: 5,
    type: "Cameras",
    prefix: "CAM",
  },
  {
    name: "Neewer 130W RGB LED Video Light",
    qty: 10,
    type: "Lighting",
    prefix: "LIT",
  },
  {
    name: "Neewer 130W Bi-Colour LED Video Light",
    qty: 10,
    type: "Lighting",
    prefix: "LIT",
  },
  {
    name: "Neewer Octagonal Softbox (65cm)",
    qty: 2,
    type: "Lighting",
    prefix: "LIT",
  },
  {
    name: "Neewer Octagonal Softbox (90cm)",
    qty: 1,
    type: "Lighting",
    prefix: "LIT",
  },
  {
    name: "Neewer Lantern Softbox (65cm)",
    qty: 3,
    type: "Lighting",
    prefix: "LIT",
  },
  { name: "Zhiyun Weebil 3S Combo Kit", qty: 2, type: "Others", prefix: "ACC" },
  { name: "Panoramic Green Screen Kit", qty: 6, type: "Others", prefix: "ACC" },
  { name: "DJI Lavalier Mic", qty: 5, type: "Audio", prefix: "AUD" },
  {
    name: "DJI Mic Mini (2TX, 1RX, Charging Case)",
    qty: 5,
    type: "Audio",
    prefix: "AUD",
  },
  {
    name: "DJI Mic 2 (2 TX, 1RX, Charging Case)",
    qty: 5,
    type: "Audio",
    prefix: "AUD",
  },
  { name: "Rode Rodecaster Pro II", qty: 1, type: "Audio", prefix: "AUD" },
  { name: "Autocue Teleprompter", qty: 1, type: "Others", prefix: "ACC" },
  {
    name: "SIRUI Nightwalker 24/35/55mm T1.2 - For RF Mount",
    qty: 2,
    type: "Cameras",
    prefix: "CAM",
  },
  {
    name: "Canon R50V (book batteries separate)",
    qty: 5,
    type: "Cameras",
    prefix: "CAM",
  },
  { name: "x1 LED Panel", qty: 2, type: "Lighting", prefix: "LIT" },
  { name: "x2 LED Panels (GVM)", qty: 1, type: "Lighting", prefix: "LIT" },
  { name: "Light Stand", qty: 10, type: "Lighting", prefix: "LIT" },
  { name: "Pop-up Green Screen", qty: 3, type: "Others", prefix: "ACC" },
  { name: "Slider", qty: 1, type: "Tripods", prefix: "TRP" },
  { name: "Jib", qty: 1, type: "Tripods", prefix: "TRP" },
  { name: "Pocket LED", qty: 2, type: "Lighting", prefix: "LIT" },
  { name: "Handheld Rig", qty: 2, type: "Tripods", prefix: "TRP" },
  { name: "Tascam DR40(x)", qty: 4, type: "Audio", prefix: "AUD" },
  {
    name: "Nikon EN-EL14 (compatible with D3200/3400)",
    qty: 20,
    type: "Cameras",
    prefix: "CAM",
  },
  {
    name: "Nikon D3200 (book batteries separate)",
    qty: 2,
    type: "Cameras",
    prefix: "CAM",
  },
  {
    name: "Nikon D3400 (book batteries separate)",
    qty: 6,
    type: "Cameras",
    prefix: "CAM",
  },
  { name: "Motion Room", qty: 1, type: "Rooms", prefix: "RM" },
  { name: "Photo Studio 1", qty: 1, type: "Rooms", prefix: "PH" },
  { name: "Photo Studio 2", qty: 1, type: "Rooms", prefix: "PH" },
];

const EXPANDED_INVENTORY: Equipment[] = RAW_INVENTORY.flatMap((item, idx) => {
  const now = new Date().toISOString();
  return Array.from({ length: item.qty }).map((_, i) => ({
    id: `${item.prefix}-${idx}-${i}`,
    equipmentId: `${item.prefix}${String(idx + 1).padStart(3, "0")}-${i + 1}`,
    name: item.name,
    type: item.type as any,
    status: "Available",
    createdAt: now,
    updatedAt: now,
  }));
});

export const COURSES = [
  "Level 1/2 Media",
  "Level 3 Media",
  "Level 3 Extended Media",
  "Level 3 Journalism",
  "Level 3 Extended Journalism",
];

export const DEFAULT_CATALOG_IMAGESAndDESCRIPTIONS: Record<
  string,
  { description: string }
> = {
  "Manfrotto Tripod": {
    description:
      "Professional lightweight aluminum tripod with fluid head for smooth camera panning and tilt, essential for photography and news gathering.",
  },
  "Canon XA60 Professional Camcorder": {
    description:
      "High-performance compact camcorder with 4K resolution, 20x optical zoom, and dual XLR audio inputs, suitable for documentary and news broadcasting.",
  },
  "Neewer 130W RGB LED Video Light": {
    description:
      "App-controlled RGB LED spotlight with adjustable color temperature, high CRI/TLCI, and 17 special effects for creative stage/studio video lighting.",
  },
  "Neewer 130W Bi-Colour LED Video Light": {
    description:
      "Powerful daylight-balanced continuous light, ideal for interview key-lights, commercial photography, and product showcases.",
  },
  "Neewer Octagonal Softbox (65cm)": {
    description:
      "Compact octagonal light modifier featuring dual diffusers to deliver soft, even cinematic wrapping light on subjects.",
  },
  "Neewer Octagonal Softbox (90cm)": {
    description:
      "Medium octagonal softbox with grid attachment for superior direction and diffusion controls during portraiture sessions.",
  },
  "Neewer Lantern Softbox (65cm)": {
    description:
      "Omni-directional softbox with a 360-degree beam angle to fill entire studio sets with soft ambient general illumination.",
  },
  "Zhiyun Weebil 3S Combo Kit": {
    description:
      "Highly versatile 3-axis electronic motorized camera stabilizer and gimbal, enabling smooth handheld cinematic tracking shots.",
  },
  "Panoramic Green Screen Kit": {
    description:
      "Professional collapsible three-panel green screen system, ideal for pristine keying setups in any environment.",
  },
  "DJI Lavalier Mic": {
    description:
      "High-grade omnidirectional lavalier clip-on microphone, perfect for discrete placement during interviews and presentations.",
  },
  "DJI Mic Mini (2TX, 1RX, Charging Case)": {
    description:
      "Ultra-compact wireless microphone system with intelligent noise cancelling, ideal for TikTok, Reels, vlogging, and quick interviews.",
  },
  "DJI Mic 2 (2 TX, 1RX, Charging Case)": {
    description:
      "Premium dual-channel wireless microphones with crystal-clear 32-bit float internal audio recording, perfect for high-fidelity media.",
  },
  "Rode Rodecaster Pro II": {
    description:
      "The ultimate integrated audio production studio console, equipped with professional preamps, dual USB controllers, and custom effects pad matrices.",
  },
  "Autocue Teleprompter": {
    description:
      "Official studio teleprompter setup utilizing dual glasses to display scrolling scripts and allow direct front-lens presenter engagement.",
  },
  "SIRUI Nightwalker 24/35/55mm T1.2 - For RF Mount": {
    description:
      "Fast T1.2 metal manual cinema cine lens trio, offering exceptional low-light capabilities and soft aesthetic shallow depth-of-field.",
  },
  "Canon R50V (book batteries separate)": {
    description:
      "Ultra-light mirrorless travel-ready camera featuring dual-pixel autofocus and 4K recording features for modern content creators.",
  },
  "x1 LED Panel": {
    description:
      "Adjustable continuous lightweight flat bi-color LED video light, suitable for soft portable lighting and beauty fills.",
  },
  "x2 LED Panels (GVM)": {
    description:
      "Dual GVM smart lighting kit featuring custom barn-doors and active soft diffusion templates, excellent for three-point lighting schemes.",
  },
  "Light Stand": {
    description:
      "Heavy-duty adjustable steel light support, safe for heavy payloads, softboxes, panels, and lighting rigs.",
  },
  "Pop-up Green Screen": {
    description:
      "Durable dual-sided steel chromakey panel that pops up instantly, great for tight spaces or mobile recording environments.",
  },
  Slider: {
    description:
      "Premium smooth camera heavy bearing slider track, enabling fluid side-to-side cinematic tracking and dolly moves.",
  },
  Jib: {
    description:
      "Counterbalanced lightweight camera crane arm, producing crane and elevation camera swoops for journalism documentaries.",
  },
  "Pocket LED": {
    description:
      "An incredibly compact credit-card sized continuous LED key fill-light with full tint scale capabilities for quick camera placements.",
  },
  "Handheld Rig": {
    description:
      "Stabilized mechanical camera cage handle system, reducing vibrations during manual active news gathering coverage sessions.",
  },
  "Tascam DR40(x)": {
    description:
      "Highly versatile 4-track digital linear PCM audio recorder, supporting dual adjustable unidirectional microphone systems.",
  },
  "Nikon EN-EL14 (compatible with D3200/3400)": {
    description:
      "Standard rechargeable li-ion power battery pack compatible with basic journalism DSLR cameras.",
  },
  "Nikon D3200 (book batteries separate)": {
    description:
      "Traditional 24.2 MP DSLR camera with full manual settings, excellent for beginners starting journalism coursework files.",
  },
  "Nikon D3400 (book batteries separate)": {
    description:
      "Upgraded DSLR camera with Bluetooth connection sharing features, ideal for students gathering active on-location news images.",
  },
  "Motion Room": {
    description:
      "Dedicated production space with standard sound dampening, green screen setup, and heavy-duty camera layout resources.",
  },
  "Photo Studio 1": {
    description:
      "Large professional black-out shooting studio fitted with ceiling pantograph rails, backdrop rolls, and strobe matrices.",
  },
  "Photo Studio 2": {
    description:
      "Secondary white-cyclorama studio, optimized for flawless product spotlights, portraits, and multi-cam setup.",
  },
};

export function getDefaultAllowedRoles(
  name: string,
  type: EquipmentType,
): string[] {
  return [...COURSES];
}

export function processImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }

        const MAX_WIDTH = 320;
        const MAX_HEIGHT = 240;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = () => {
        resolve(event.target?.result as string);
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentView, setCurrentView] = useState<View>("home");
  const [allEquipment, setAllEquipment] = useState<Equipment[]>([]);
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(Date.now());
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("harlow_theme") === "dark";
  });
  const [selectedEquipForInfo, setSelectedEquipForInfo] =
    useState<Equipment | null>(null);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editedDescription, setEditedDescription] = useState("");

  const [catalogMetadata, setCatalogMetadata] = useState<
    Record<string, { description: string; imageUrl?: string }>
  >({});

  const [importCatalogPending, setImportCatalogPending] = useState<any | null>(null);
  const [importUserListPending, setImportUserListPending] = useState<any | null>(null);

  // Demo Mock Data
  const MOCK_USER: any = {
    uid: "local-user",
    email: "student@harlow.ac.uk",
    displayName: "Harlow Student",
    photoURL:
      "https://ui-avatars.com/api/?name=Harlow+Student&background=0D9488&color=fff",
  };

  const MOCK_PROFILE: UserProfile = {
    uid: "local-user",
    email: "student@harlow.ac.uk",
    role: "Staff",
    displayName: "Harlow Student",
  };

  const [pendingAction, setPendingAction] = useState<{
    id: string;
    type: "cancel" | "delete";
    booking: Booking;
  } | null>(null);

  // Initial Load
  useEffect(() => {
    const savedUser = localStorageService.getUser();
    const savedProfile = localStorageService.getProfile();
    const savedProfiles = localStorageService.getAllProfiles();
    const savedEquipment = localStorageService.getEquipment();
    const savedBookings = localStorageService.getBookings();
    const savedMetadata = localStorageService.getMetadata();
    const savedNotifications = JSON.parse(
      localStorage.getItem("harlow_notifications") || "[]",
    );

    const typeMigrationMap = TYPE_MIGRATION_MAP;

    if (savedUser) setUser(savedUser);
    if (savedProfile) setProfile(savedProfile);
    if (savedProfiles) setAllProfiles(savedProfiles);

    // Load and Merge Metadata (relocate descriptions and images cleanly)
    let mergedMetadata: any = {};

    // 1. Overlay migrated catalog metadata if saved
    if (savedMetadata) {
      Object.entries(savedMetadata).forEach(([key, value]: [string, any]) => {
        const parts = key.split("-");
        const oldType = parts.pop();
        const name = parts.join("-");
        const targetKey =
          oldType && typeMigrationMap[oldType as any]
            ? `${name}-${typeMigrationMap[oldType as any]}`
            : key;

        mergedMetadata[targetKey] = {
          ...mergedMetadata[targetKey],
          description:
            value?.description || mergedMetadata[targetKey]?.description || "",
          imageUrl:
            value?.imageUrl || mergedMetadata[targetKey]?.imageUrl || "",
        };
      });
    }

    // 2. Overlay Snapshot Metadata
    const snapshot = localStorageService.getSnapshot();
    if (snapshot && snapshot.metadata) {
      Object.entries(snapshot.metadata).forEach(
        ([key, meta]: [string, any]) => {
          mergedMetadata[key] = {
            ...mergedMetadata[key],
            description:
              mergedMetadata[key]?.description || meta.description || "",
            imageUrl:
              mergedMetadata[key]?.imageUrl || meta.imageUrl || "",
          };
        },
      );
    }

    setCatalogMetadata(mergedMetadata);
    localStorageService.saveMetadata(mergedMetadata);

    // Process and Heal Equipment (ensuring allowedRoles is initialized with healthy defaults)
    if (savedEquipment) {
      let migrated = savedEquipment.map((e: any) => {
        let updated = { ...e };
        if (typeMigrationMap[e.type]) updated.type = typeMigrationMap[e.type];

        // Restore allowedRoles if missing/empty
        if (!updated.allowedRoles || updated.allowedRoles.length === 0) {
          updated.allowedRoles = getDefaultAllowedRoles(
            updated.name,
            updated.type,
          );
        }
        return updated;
      });

      let migratedChanged = false;

      const inventoryMap = new Map();
      migrated.forEach((item: any) => {
        if (!inventoryMap.has(item.equipmentId)) {
          inventoryMap.set(item.equipmentId, item);
        } else {
          migratedChanged = true; // Found a duplicate to remove
        }
      });

      const finalInventory = Array.from(inventoryMap.values());

      setAllEquipment(finalInventory);
      if (migratedChanged) {
        localStorageService.saveEquipment(finalInventory);
      }
    } else {
      setAllEquipment([]);
      localStorageService.saveEquipment([]);
    }

    if (savedBookings) {
      setMyBookings(savedBookings);
    }

    if (savedNotifications) {
      setNotifications(savedNotifications);
    }

    setLoading(false);
  }, []);

  // Sync to LocalStorage on changes
  // Equipment auto-sync disabled. Manual save required in Staff Dashboard.
  /*
  useEffect(() => {
    if (!loading) {
      localStorageService.saveEquipment(allEquipment);
    }
  }, [allEquipment, loading]);
  */

  const isAtBookingLimit = () => {
    if (!profile || profile.role === "Staff" || !user) return false;
    const activeCount = myBookings.filter(
      (b) =>
        b.userEmail.toLowerCase() === user.email.toLowerCase() &&
        ["Confirmed", "Pending", "Overdue"].includes(b.status),
    ).length;
    return activeCount >= 2;
  };

  useEffect(() => {
    if (!loading) {
      localStorageService.saveBookings(myBookings);
      localStorageService.saveAllProfiles(allProfiles);
      localStorage.setItem(
        "harlow_notifications",
        JSON.stringify(notifications),
      );
    }
  }, [myBookings, notifications, allProfiles, loading]);

  // Combined Overdue Check Logic
  useEffect(() => {
    if (loading) return;

    const checkOverdue = () => {
      const now = new Date();
      let hasChanges = false;

      const updatedBookings = myBookings.map((b: Booking) => {
        // Only confirmed bookings can become overdue
        if (b.status === "Confirmed" && new Date(b.endDateTime) < now) {
          hasChanges = true;
          return { ...b, status: "Overdue" as BookingStatus };
        }
        return b;
      });

      if (hasChanges) {
        setMyBookings(updatedBookings);

        // Update equipment status since a booking became overdue
        setAllEquipment((prev: any) => {
          const updated = prev.map((e: any) => {
            const isPartOfOverdue = updatedBookings.some(
              (b) =>
                b.status === "Overdue" && b.items.some((bi) => bi.id === e.id),
            );
            if (isPartOfOverdue) return { ...e, status: "Unavailable" as any };
            return e;
          });
          return updated;
        });
      }
    };

    checkOverdue();
    const interval = setInterval(checkOverdue, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [myBookings, lastRefreshed, loading]);

  // Handle Dark Mode Logic
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("harlow_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("harlow_theme", "light");
    }
  }, [isDarkMode]);

  const handleLogin = (
    role: UserRole,
    identifier: string,
    studentName?: string,
    course?: string,
  ) => {
    const email =
      role === "Staff" ? "staff@harlow.ac.uk" : identifier.toLowerCase();

    // Check if profile exists
    let existingProfile = allProfiles.find(
      (p) => p.email.toLowerCase() === email,
    );

    const newUser = {
      uid:
        existingProfile?.uid ||
        (role === "Staff"
          ? "staff-user"
          : `student-${identifier.replace(/[^a-zA-Z0-9]/g, "")}`),
      email: email,
      displayName:
        existingProfile?.displayName ||
        (role === "Staff"
          ? "Staff Member"
          : studentName || identifier.split("@")[0]),
      photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(existingProfile?.displayName || studentName || identifier)}&background=0D9488&color=fff`,
    };

    if (!existingProfile) {
      existingProfile = {
        uid: newUser.uid,
        email: newUser.email,
        role: role,
        displayName: newUser.displayName,
        approvalStatus: role === "Staff" ? "Approved" : "Pending",
        course: course,
      };
      setAllProfiles((prev) => [...prev, existingProfile!]);
    } else if (role === "Student") {
      // For existing student profiles
      if (existingProfile.approvalStatus === "Approved") {
        // Verification: Name and Course must match (case-insensitive for name)
        const nameMatches =
          studentName?.toLowerCase().trim() ===
          existingProfile.displayName.toLowerCase().trim();
        const courseMatches = course === existingProfile.course;

        if (!nameMatches || !courseMatches) {
          setLoginError(
            "Invalid login credentials. Please ensure your name and course match your registered profile.",
          );
          return;
        }
      } else if (existingProfile.approvalStatus === "Rejected") {
        // Allow re-attempt by resetting status to pending
        existingProfile = {
          ...existingProfile,
          approvalStatus: "Pending",
          displayName: studentName || existingProfile.displayName,
          course: course || existingProfile.course,
        };
        setAllProfiles((prev) =>
          prev.map((p) => (p.email === email ? existingProfile! : p)),
        );
      }
    }

    setUser(newUser);
    setProfile(existingProfile);
    localStorageService.saveUser(newUser);
    localStorageService.saveProfile(existingProfile);
  };

  const handleLogout = () => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem("harlow_user");
    localStorage.removeItem("harlow_profile");
    setCurrentView("home");
    setIsMobileMenuOpen(false);
  };

  const [loginStep, setLoginStep] = useState<"selection" | "student" | "staff">(
    "selection",
  );
  const [studentFullName, setStudentFullName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [studentCourse, setStudentCourse] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Sync catalog metadata to LocalStorage on changes
  useEffect(() => {
    if (!loading && Object.keys(catalogMetadata).length > 0) {
      localStorageService.saveMetadata(catalogMetadata);
    }
  }, [catalogMetadata, loading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center transition-colors">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-neutral-900 dark:border-white border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const handleResetCatalog = (providedPassword?: string) => {
    const password = providedPassword || "";
    if (password === "harlow2024") {
      setMyBookings([]);
      setNotifications([]);
      setCatalogMetadata({});

      const resetInventory: Equipment[] = [];
      setAllEquipment(resetInventory);

      // Explicitly save to ensure consistency
      localStorageService.saveBookings([]);
      localStorageService.saveEquipment(resetInventory);
      localStorageService.saveMetadata({});
      localStorage.setItem("harlow_notifications", JSON.stringify([]));

      alert("System hard reset complete. All data has been cleared.");
      return true;
    } else {
      alert("Invalid admin password.");
      return false;
    }
  };

  const handleSaveSnapshot = () => {
    try {
      localStorageService.saveSnapshot(allEquipment, catalogMetadata);
      alert(
        "Master Catalog Snapshot has been safely stored. Use Restore to revert at any time.",
      );
    } catch (e) {
      alert("Failed to save snapshot. Storage might be full.");
    }
  };

  const handleRestoreSnapshot = () => {
    const snapshot = localStorageService.getSnapshot();
    if (snapshot) {
      const healedEquipment = snapshot.equipment.map((e: any) => {
        let updated = { ...e };
        if (!updated.allowedRoles || updated.allowedRoles.length === 0) {
          updated.allowedRoles = getDefaultAllowedRoles(
            updated.name,
            updated.type,
          );
        }
        return updated;
      });

      // Merge snapshot's metadata with default descriptions
      const healedMetadata = { ...snapshot.metadata };
      Object.entries(DEFAULT_CATALOG_IMAGESAndDESCRIPTIONS).forEach(
        ([name, defaultData]) => {
          const matchedItem = RAW_INVENTORY.find((item) => item.name === name);
          if (matchedItem) {
            const type =
              TYPE_MIGRATION_MAP[matchedItem.type as any] || matchedItem.type;
            const key = `${name}-${type}`;
            if (!healedMetadata[key]) {
              healedMetadata[key] = {
                description: defaultData.description,
              };
            }
          }
        },
      );

      setAllEquipment(healedEquipment);
      setCatalogMetadata(healedMetadata);
      localStorageService.saveEquipment(healedEquipment);
      localStorageService.saveMetadata(healedMetadata);
      alert("Inventory and Metadata restored to the master snapshot state.");
    } else {
      alert("No master snapshot found in storage.");
    }
  };

  const handleDeleteBooking = (bookingId: string) => {
    const { updatedBookings, updatedEquipment } =
      localStorageService.deleteBooking(myBookings, allEquipment, bookingId);

    setMyBookings(updatedBookings);
    setAllEquipment(updatedEquipment);

    // 3. Update Notifications
    setNotifications((prev: any) => {
      const updated = [
        {
          id: `delete-${Date.now()}`,
          type: "error",
          message: `A booking has been permanently deleted.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev,
      ];
      return updated;
    });

    setPendingAction(null);
  };

  const handleCancelBooking = (booking: Booking) => {
    handleUpdateStatus(booking, "Cancelled");
    setPendingAction(null);
  };

  const handleUpdateStatus = (
    booking: Booking,
    status: BookingStatus,
    reason?: string,
    initials?: string,
  ) => {
    const { updatedBookings, updatedEquipment } =
      localStorageService.updateBookingStatus(
        myBookings,
        allEquipment,
        booking,
        status,
        reason,
        initials,
      );

    setMyBookings(updatedBookings);
    setAllEquipment(updatedEquipment);

    // 3. Send notification
    const newNotif: Notification = {
      id: Date.now().toString(),
      type: status === "Rejected" ? "error" : "info",
      message:
        status === "Rejected" && reason
          ? `Booking ${booking.id.slice(-4)} was rejected. Reason: ${reason}`
          : `Booking ${booking.id.slice(-4)} status changed to ${status}`,
      read: false,
      bookingId: booking.id,
      userId: booking.userId,
      userEmail: booking.userEmail,
      createdAt: new Date().toISOString(),
    };

    setNotifications((prev: any) => [newNotif, ...prev]);

    alert(`Booking status updated to ${status}`);
  };

  if (!user) {
    const handleStudentLogin = (e: React.FormEvent) => {
      e.preventDefault();
      const num = studentNumber.trim();
      const name = studentFullName.trim();
      const course = studentCourse;

      if (!name) {
        setLoginError("Please enter your full name");
        return;
      }

      if (!course) {
        setLoginError("Please select your course");
        return;
      }

      if (!/^\d{8}$/.test(num)) {
        setLoginError("Rejected: Student ID must be exactly an 8-digit number");
        return;
      }

      const email = `${num}@student.harlow-college.ac.uk`;
      handleLogin("Student", email, name, course);
    };

    const handleStaffLogin = (e: React.FormEvent) => {
      e.preventDefault();
      if (staffPassword === "HarlowStaff2024") {
        handleLogin("Staff", "Harlow Staff");
      } else {
        setLoginError("Incorrect password");
      }
    };

    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 transition-colors">
        <div className="absolute top-6 right-6">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-3 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 shadow-sm"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white dark:bg-neutral-900 p-12 rounded-[2.5rem] shadow-xl shadow-neutral-200/50 dark:shadow-none border border-neutral-200 dark:border-neutral-800 text-center transition-colors"
        >
          <div className="w-20 h-20 bg-neutral-900 dark:bg-neutral-800 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-3">
            <Package className="text-white w-10 h-10 -rotate-3" />
          </div>
          <h1 className="text-4xl font-bold tracking-tighter uppercase mb-2 font-sans flex items-center justify-center gap-1.5">
            <span className="text-neutral-900 dark:text-neutral-100">Harlow</span>
            <span className="font-light text-neutral-400 dark:text-neutral-500">College</span>
          </h1>
          <p className="text-neutral-400 dark:text-neutral-500 mb-10 text-sm font-medium">
            Equipment Management System
          </p>

          {loginStep === "selection" && (
            <div className="space-y-4">
              <button
                onClick={() => setLoginStep("student")}
                className="btn-outline w-full py-4 text-sm font-bold flex items-center justify-center gap-3 active:scale-[0.98] border-neutral-900 dark:border-neutral-700 rounded-xl"
              >
                <Users className="w-5 h-5" />
                Student Access
              </button>
              <button
                onClick={() => setLoginStep("staff")}
                className="btn-secondary w-full py-4 text-sm font-bold flex items-center justify-center gap-3 active:scale-[0.98] bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-800 rounded-xl"
              >
                <ShieldCheck className="w-5 h-5" />
                Staff Login
              </button>
            </div>
          )}

          {loginStep === "student" && (
            <form onSubmit={handleStudentLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5 ml-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={studentFullName}
                  onChange={(e) => setStudentFullName(e.target.value)}
                  placeholder="e.g. John Smith"
                  className="w-full bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white outline-none transition-all mb-4 text-neutral-900 dark:text-neutral-100"
                  autoFocus
                  required
                />
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5 ml-1">
                  8-Digit Student ID
                </label>
                <input
                  type="text"
                  value={studentNumber}
                  onChange={(e) =>
                    setStudentNumber(
                      e.target.value.replace(/\D/g, "").slice(0, 8),
                    )
                  }
                  placeholder="e.g. 21004382"
                  className="w-full bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white outline-none transition-all mb-4 text-neutral-900 dark:text-neutral-100"
                  required
                />
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5 ml-1">
                  Your Course
                </label>
                <select
                  value={studentCourse}
                  onChange={(e) => setStudentCourse(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white outline-none transition-all appearance-none text-neutral-900 dark:text-neutral-100"
                  required
                >
                  <option
                    value=""
                    disabled
                    className="bg-white dark:bg-neutral-900"
                  >
                    Select your course
                  </option>
                  {COURSES.map((course) => (
                    <option
                      key={course}
                      value={course}
                      className="bg-white dark:bg-neutral-900"
                    >
                      {course}
                    </option>
                  ))}
                </select>
              </div>
              {loginError && (
                <p className="text-red-500 dark:text-red-400 text-xs font-semibold ml-1">
                  {loginError}
                </p>
              )}
              <button className="btn-primary w-full py-3 rounded-xl font-bold hover:scale-[1.01] active:scale-[0.99] transition-all mt-2 shadow-md">
                Start Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginStep("selection");
                  setLoginError("");
                }}
                className="w-full text-neutral-400 text-xs font-bold uppercase tracking-widest hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors py-2"
              >
                Back
              </button>
            </form>
          )}

          {loginStep === "staff" && (
            <form onSubmit={handleStaffLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5 ml-1">
                  Staff Password
                </label>
                <input
                  type="password"
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white outline-none transition-all text-neutral-900 dark:text-neutral-100"
                  autoFocus
                />
              </div>
              {loginError && (
                <p className="text-red-500 dark:text-red-400 text-xs font-semibold ml-1">
                  {loginError}
                </p>
              )}
              <button className="btn-primary w-full py-3 rounded-xl font-bold hover:scale-[1.01] active:scale-[0.99] transition-all mt-2 shadow-md">
                Verify & Enter
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginStep("selection");
                  setLoginError("");
                }}
                className="w-full text-neutral-400 dark:text-neutral-500 text-xs font-bold uppercase tracking-widest hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors py-2"
              >
                Back
              </button>
            </form>
          )}
        </motion.div>
      </div>
    );
  }

  if (
    profile &&
    profile.role === "Student" &&
    profile.approvalStatus !== "Approved"
  ) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 transition-colors">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white dark:bg-neutral-900 p-12 rounded-[2.5rem] shadow-xl shadow-neutral-200/50 dark:shadow-none border border-neutral-200 dark:border-neutral-800 text-center transition-colors"
        >
          <div
            className={cn(
              "w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-8",
              profile.approvalStatus === "Pending"
                ? "bg-amber-50 dark:bg-amber-900/20 text-amber-500"
                : "bg-red-50 dark:bg-red-900/20 text-red-500",
            )}
          >
            {profile.approvalStatus === "Pending" ? (
              <Clock className="w-10 h-10" />
            ) : (
              <XCircle className="w-10 h-10" />
            )}
          </div>

          <h2 className="text-2xl font-black text-neutral-900 dark:text-neutral-100 tracking-tight mb-3 uppercase">
            {profile.approvalStatus === "Pending"
              ? "Approval Pending"
              : "Account Rejected"}
          </h2>

          <p className="text-neutral-400 text-sm font-medium leading-relaxed mb-10 px-4">
            {profile.approvalStatus === "Pending"
              ? `Hello ${profile.displayName.split(" ")[0]}, your registration has been received. Please wait for a staff member to approve your access to the booking system.`
              : `Sorry ${profile.displayName.split(" ")[0]}, your access request was rejected by the staff. You can contact the media department for more information or try logging in again to re-apply.`}
          </p>

          <button
            onClick={handleLogout}
            className="w-full py-4 rounded-2xl bg-neutral-900 dark:bg-neutral-800 text-white text-xs font-black uppercase tracking-[0.2em] transition-all hover:opacity-90 active:scale-[0.98]"
          >
            Return to Login
          </button>
        </motion.div>
      </div>
    );
  }

  const visibleNotifications = notifications.filter((n) => {
    if (!profile) return false;
    if (profile.role === "Staff") return true;

    // Check direct owner matches
    const isOwnerByEmail =
      n.userEmail &&
      user?.email &&
      n.userEmail.toLowerCase() === user.email.toLowerCase();
    const isOwnerByUserId = n.userId && user?.uid && n.userId === user.uid;

    // Fallback owner check by bookingId
    let isOwnerByBooking = false;
    if (n.bookingId) {
      const matchBooking = myBookings.find((b) => b.id === n.bookingId);
      if (matchBooking) {
        isOwnerByBooking =
          (matchBooking.userEmail &&
            user?.email &&
            matchBooking.userEmail.toLowerCase() ===
              user.email.toLowerCase()) ||
          (matchBooking.userId &&
            user?.uid &&
            matchBooking.userId === user.uid);
      }
    }
    return !!(isOwnerByEmail || isOwnerByUserId || isOwnerByBooking);
  });

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      {/* Mobile Top Header */}
      <header className="lg:hidden h-16 flex-shrink-0 bg-white dark:bg-neutral-900 border-b border-card-border flex items-center justify-between px-4 z-40 transition-colors">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-neutral-900 dark:bg-neutral-800 rounded-lg flex items-center justify-center">
            <Package className="text-white w-5 h-5" />
          </div>
          <div className="flex items-center gap-1">
            <span className="font-extrabold text-sm tracking-tighter uppercase dark:text-neutral-100">
              Harlow
            </span>
            <span className="font-light text-sm text-neutral-400 dark:text-neutral-500 uppercase transition-colors">
              College
            </span>
          </div>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors text-neutral-900 dark:text-neutral-100"
        >
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* Desktop Top Header */}
      <header className="hidden lg:flex h-16 flex-shrink-0 bg-white dark:bg-neutral-900 border-b border-card-border items-center justify-between px-8 z-20 transition-colors">
        <div className="flex items-center gap-1">
          <span className="font-extrabold text-xl tracking-tighter uppercase dark:text-neutral-100">
            Harlow
          </span>
          <span className="font-light text-xl text-neutral-400 dark:text-neutral-500 uppercase transition-colors">
            College
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors relative"
            >
              <Bell className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
              {visibleNotifications.filter((n) => !n.read).length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 border-2 border-white dark:border-neutral-900 rounded-full" />
              )}
            </button>
          </div>

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-neutral-600 dark:text-neutral-400"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold dark:text-neutral-100">
              {user.displayName}
            </p>
            <p className="text-[10px] text-neutral-400 dark:text-neutral-500 font-bold uppercase tracking-wider">
              {profile?.role === "Staff"
                ? "Staff Admin"
                : profile?.course || "Student"}
            </p>
          </div>
          <img
            src={
              user.photoURL ||
              `https://ui-avatars.com/api/?name=${user.displayName}`
            }
            alt="Avatar"
            className="w-10 h-10 rounded-full border border-card-border"
          />
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-neutral-900/60 dark:bg-black/80 backdrop-blur-sm z-[50]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-[280px] bg-white dark:bg-neutral-900 z-[60] flex flex-col py-8 shadow-2xl transition-colors overflow-y-auto"
            >
              <div className="px-6 mb-10 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-neutral-900 dark:bg-neutral-800 rounded-xl flex items-center justify-center">
                    <Package className="text-white w-6 h-6" />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1 leading-none">
                      <span className="text-xs font-black uppercase tracking-tighter dark:text-neutral-100">
                        Harlow
                      </span>
                      <span className="text-xs font-light uppercase tracking-tighter text-neutral-400 dark:text-neutral-500">
                        College
                      </span>
                    </div>
                    <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-widest mt-1">
                      Equipment Portal
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg"
                >
                  <X className="w-5 h-5 text-neutral-400" />
                </button>
              </div>

              {/* Mobile Quick Actions */}
              <div className="px-4 mb-6 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="flex items-center justify-center gap-2 py-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-xl text-[10px] font-black uppercase tracking-widest text-neutral-600 dark:text-neutral-400 border border-neutral-100 dark:border-neutral-700 transition-all hover:bg-neutral-100 dark:hover:bg-neutral-700"
                >
                  {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
                  {isDarkMode ? "Light" : "Dark"}
                </button>
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowNotifications(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-xl text-[10px] font-black uppercase tracking-widest text-neutral-600 dark:text-neutral-400 border border-neutral-100 dark:border-neutral-700 transition-all hover:bg-neutral-100 dark:hover:bg-neutral-700"
                  >
                    <div className="relative">
                      <Bell size={14} />
                      {visibleNotifications.filter((n) => !n.read).length >
                        0 && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-neutral-800" />
                      )}
                    </div>
                    Alerts
                  </button>
                </div>
              </div>

              <nav className="flex-1 px-4 space-y-1">
                {[
                  { id: "home", label: "Dashboard", icon: LayoutDashboard },
                  {
                    id: "book",
                    label: "Equipment Catalog",
                    icon: CalendarPlus,
                  },
                  { id: "rooms", label: "Room Bookings", icon: DoorOpen },
                  { id: "my-bookings", label: "My Bookings", icon: BookOpen },
                  { id: "history", label: "Booking History", icon: Clock },
                  ...(profile?.role === "Staff"
                    ? [
                        {
                          id: "staff",
                          label: "Staff Dashboard",
                          icon: ShieldCheck,
                        },
                      ]
                    : []),
                ].map((item: any) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentView(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3.5 text-sm font-bold transition-all rounded-xl",
                      currentView === item.id
                        ? "bg-neutral-900 dark:bg-neutral-800 text-white shadow-lg shadow-neutral-200 dark:shadow-none"
                        : "text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-neutral-800",
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                ))}
              </nav>

              <div className="px-6 pt-6 mt-6 border-t border-neutral-100 dark:border-neutral-800 text-left">
                <div className="flex items-center gap-3 mb-6 bg-neutral-50 dark:bg-neutral-800/50 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-700 shadow-sm transition-all">
                  <div className="relative">
                    <img
                      src={user.photoURL}
                      alt=""
                      className="w-10 h-10 rounded-full border-2 border-white dark:border-neutral-800 shadow-md transition-transform hover:scale-110"
                    />
                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-neutral-800 rounded-full shadow-sm" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[11px] font-black truncate dark:text-neutral-100 tracking-tight leading-tight">
                      {user.displayName}
                    </span>
                    <span className="text-[9px] text-neutral-400 dark:text-neutral-500 font-black uppercase tracking-widest mt-0.5">
                      {profile?.role}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-4 text-[10px] font-black transition-all rounded-xl text-neutral-400 dark:text-neutral-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 uppercase tracking-[0.2em] border border-transparent hover:border-red-100 dark:hover:border-red-900/20 shadow-sm hover:shadow-red-900/5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out Account
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-60 flex-shrink-0 bg-white dark:bg-neutral-900 border-r border-card-border flex-col py-6 transition-colors">
          <nav className="flex-1">
            <SidebarItem
              icon={LayoutDashboard}
              label="Dashboard"
              active={currentView === "home"}
              onClick={() => setCurrentView("home")}
            />
            <SidebarItem
              icon={CalendarPlus}
              label="Equipment Catalog"
              active={currentView === "book"}
              onClick={() => setCurrentView("book")}
            />
            <SidebarItem
              icon={DoorOpen}
              label="Room Bookings"
              active={currentView === "rooms"}
              onClick={() => setCurrentView("rooms")}
            />
            <SidebarItem
              icon={BookOpen}
              label="My Bookings"
              active={currentView === "my-bookings"}
              onClick={() => setCurrentView("my-bookings")}
            />
            <SidebarItem
              icon={Clock}
              label="Booking History"
              active={currentView === "history"}
              onClick={() => setCurrentView("history")}
            />
            {profile?.role === "Staff" && (
              <div className="mt-8">
                <p className="px-8 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.15em] mb-4">
                  Staff Tools
                </p>
                <SidebarItem
                  icon={ShieldCheck}
                  label="Staff Dashboard"
                  active={currentView === "staff"}
                  onClick={() => setCurrentView("staff")}
                />
              </div>
            )}
          </nav>

          <div className="px-4 mt-auto mb-6">
            <div className="px-4 mb-6 pt-6 border-t border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-3 p-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl border border-neutral-100 dark:border-neutral-800 transition-colors">
                <img
                  src={user.photoURL}
                  alt=""
                  className="w-8 h-8 rounded-full border border-white dark:border-neutral-700 shadow-sm"
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-black truncate dark:text-neutral-100">
                    {user.displayName}
                  </span>
                  <span className="text-[8px] text-neutral-400 dark:text-neutral-500 font-bold uppercase tracking-widest">
                    {profile?.role}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-[10px] font-black transition-all rounded-xl text-neutral-400 dark:text-neutral-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 uppercase tracking-[0.2em] border border-transparent hover:border-red-100 dark:hover:border-red-900/20"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out Account
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto bg-background pb-10 lg:pb-0">
          <div className="p-8 max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              {currentView === "home" && (
                <HomeView
                  key="home"
                  user={user}
                  profile={profile}
                  bookings={
                    profile?.role === "Staff"
                      ? myBookings
                      : myBookings.filter(
                          (b) =>
                            b.userEmail.toLowerCase() ===
                            user.email.toLowerCase(),
                        )
                  }
                  onPrimaryAction={() => setCurrentView("book")}
                  onMyBookingsAction={() => setCurrentView("my-bookings")}
                  onRoomsAction={() => setCurrentView("rooms")}
                />
              )}
              {currentView === "book" && (
                <BookingView
                  key="book"
                  user={user}
                  profile={profile}
                  equipment={allEquipment}
                  onSuccess={() => setCurrentView("my-bookings")}
                  setAllEquipment={setAllEquipment}
                  setMyBookings={setMyBookings}
                  setLastRefreshed={setLastRefreshed}
                  isAtBookingLimit={isAtBookingLimit}
                  catalogMetadata={catalogMetadata}
                  onInfoRequest={(item: Equipment) => {
                    setSelectedEquipForInfo(item);
                    setEditedDescription(item.description || "");
                  }}
                />
              )}
              {currentView === "rooms" && (
                <RoomBookingView
                  user={user}
                  profile={profile}
                  equipment={allEquipment}
                  bookings={myBookings}
                  onSuccess={() => setCurrentView("my-bookings")}
                  setMyBookings={setMyBookings}
                  setAllEquipment={setAllEquipment}
                  setLastRefreshed={setLastRefreshed}
                  isAtBookingLimit={isAtBookingLimit}
                  catalogMetadata={catalogMetadata}
                  onInfoRequest={(item: Equipment) => {
                    setSelectedEquipForInfo(item);
                    setEditedDescription(item.description || "");
                  }}
                />
              )}
              {currentView === "my-bookings" && (
                <MyBookingsView
                  key="bookings"
                  bookings={myBookings.filter(
                    (b) =>
                      b.userId === user.uid ||
                      b.userEmail.toLowerCase() === user.email.toLowerCase(),
                  )}
                  setMyBookings={setMyBookings}
                  setAllEquipment={setAllEquipment}
                  allEquipment={allEquipment}
                  profile={profile}
                  allProfiles={allProfiles}
                  onDeleteBooking={(id: string) => {
                    const b = myBookings.find((b) => b.id === id);
                    if (b) setPendingAction({ id, type: "delete", booking: b });
                  }}
                  onCancelBooking={(booking: Booking) =>
                    setPendingAction({
                      id: booking.id,
                      type: "cancel",
                      booking,
                    })
                  }
                />
              )}
              {currentView === "history" && (
                <BookingHistoryView
                  bookings={myBookings.filter(
                    (b) =>
                      (b.userId === user.uid ||
                        b.userEmail.toLowerCase() ===
                          user.email.toLowerCase()) &&
                      (b.status === "Returned" ||
                        b.status === "Cancelled" ||
                        b.status === "Rejected"),
                  )}
                />
              )}
              {currentView === "staff" && profile?.role === "Staff" && (
                <StaffView
                  key="staff"
                  allProfiles={allProfiles}
                  setAllProfiles={setAllProfiles}
                  allEquipment={allEquipment}
                  setAllEquipment={setAllEquipment}
                  allBookings={myBookings}
                  setAllBookings={setMyBookings}
                  setNotifications={setNotifications}
                  onUpdateStatus={handleUpdateStatus}
                  onResetData={handleResetCatalog}
                  onDeleteBooking={(id: string) => {
                    const b = myBookings.find((b) => b.id === id);
                    if (b) setPendingAction({ id, type: "delete", booking: b });
                  }}
                  onCancelBooking={(booking: Booking) =>
                    setPendingAction({
                      id: booking.id,
                      type: "cancel",
                      booking,
                    })
                  }
                  onSaveSnapshot={handleSaveSnapshot}
                  onRestoreSnapshot={handleRestoreSnapshot}
                  catalogMetadata={catalogMetadata}
                  setCatalogMetadata={setCatalogMetadata}
                  importCatalogPending={importCatalogPending}
                  setImportCatalogPending={setImportCatalogPending}
                  importUserListPending={importUserListPending}
                  setImportUserListPending={setImportUserListPending}
                />
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Confirmation Splash Modal */}
      <AnimatePresence>
        {pendingAction && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPendingAction(null)}
              className="fixed inset-0 bg-neutral-900/80 backdrop-blur-md z-[250]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-neutral-900 rounded-[3rem] p-10 z-[251] shadow-[0_32px_128px_-16px_rgba(0,0,0,0.4)] text-center border border-neutral-200 dark:border-neutral-800 transition-colors"
            >
              <div
                className={cn(
                  "w-20 h-20 mx-auto rounded-[2rem] flex items-center justify-center mb-8",
                  pendingAction.type === "delete"
                    ? "bg-red-50 dark:bg-red-900/20 text-red-500"
                    : "bg-amber-50 dark:bg-amber-900/20 text-amber-500",
                )}
              >
                {pendingAction.type === "delete" ? (
                  <Trash2 className="w-10 h-10" />
                ) : (
                  <XCircle className="w-10 h-10" />
                )}
              </div>

              <h3 className="text-2xl font-black text-neutral-900 dark:text-neutral-100 tracking-tight mb-3">
                {pendingAction.type === "delete"
                  ? "Delete Permanently?"
                  : "Cancel Booking?"}
              </h3>

              <p className="text-neutral-400 text-sm font-medium leading-relaxed mb-10 px-4">
                {pendingAction.type === "delete"
                  ? "Careful: This will permanently wipe this record and all associated history. This action cannot be reversed."
                  : "This will release the equipment back into the pool for other students to use."}
              </p>

              <div className="flex flex-col gap-3">
                <button
                  onClick={() =>
                    pendingAction.type === "delete"
                      ? handleDeleteBooking(pendingAction.id)
                      : handleCancelBooking(pendingAction.booking)
                  }
                  className={cn(
                    "w-full py-4 rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all transform hover:scale-[1.02] active:scale-[0.98]",
                    pendingAction.type === "delete"
                      ? "bg-red-600 text-white shadow-xl shadow-red-200 dark:shadow-none"
                      : "bg-neutral-900 dark:bg-neutral-800 text-white",
                  )}
                >
                  Confirm{" "}
                  {pendingAction.type === "delete"
                    ? "Deletion"
                    : "Cancellation"}
                </button>
                <button
                  onClick={() => setPendingAction(null)}
                  className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                >
                  Nevermind, go back
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Info Modal */}
      <AnimatePresence>
        {selectedEquipForInfo && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedEquipForInfo(null);
                setIsEditingInfo(false);
              }}
              className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl dark:shadow-none z-[101] overflow-hidden border border-neutral-100 dark:border-neutral-800 transition-colors"
            >
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 transition-colors">
                      {selectedEquipForInfo.name}
                    </h3>
                    <p className="text-xs text-neutral-400 dark:text-neutral-500 font-bold uppercase tracking-widest transition-colors">
                      {selectedEquipForInfo.type}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedEquipForInfo(null);
                      setIsEditingInfo(false);
                    }}
                    className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-neutral-400 dark:text-neutral-500" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Removed Staff-only edit features from student catalog as per user request */}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest transition-colors">
                        Description & Usage
                      </label>
                    </div>

                    <div className="p-6 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl border border-neutral-100 dark:border-neutral-700 transition-colors">
                      <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed italic whitespace-pre-wrap transition-colors">
                        {catalogMetadata[
                          `${selectedEquipForInfo.name}-${selectedEquipForInfo.type}`
                        ]?.description ||
                          selectedEquipForInfo.description ||
                          "No additional information provided for this item."}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-emerald-50/50 dark:bg-emerald-990/10 rounded-2xl border border-emerald-100 dark:border-emerald-900/20 transition-colors">
                      <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-1">
                        Asset ID
                      </p>
                      <p className="text-sm font-bold text-emerald-900 dark:text-emerald-100 transition-colors">
                        {selectedEquipForInfo.equipmentId}
                      </p>
                    </div>
                    <div className="p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900/20 transition-colors">
                      <p className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1">
                        Status
                      </p>
                      <p className="text-sm font-bold text-blue-900 dark:text-neutral-100 transition-colors">
                        {selectedEquipForInfo.status}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Global Notifications Modal */}
      <AnimatePresence>
        {showNotifications && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNotifications(false)}
              className="fixed inset-0 bg-neutral-900/40 backdrop-blur-[2px] z-[200]"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="fixed inset-x-4 top-20 lg:top-[70px] lg:right-6 lg:left-auto lg:w-96 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-3xl shadow-2xl z-[201] overflow-hidden transition-colors"
            >
              <div className="p-5 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center bg-neutral-50/50 dark:bg-neutral-800/50">
                <div className="flex items-center gap-2">
                  <Bell className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400">
                    System Notifications
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  {visibleNotifications.length > 0 && (
                    <button
                      onClick={() =>
                        setNotifications((prev) =>
                          prev.filter(
                            (notif) =>
                              !visibleNotifications.some(
                                (vn) => vn.id === notif.id,
                              ),
                          ),
                        )
                      }
                      className="text-[9px] font-bold text-neutral-400 hover:text-red-500 transition-colors uppercase tracking-wider"
                    >
                      Clear All
                    </button>
                  )}
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-md transition-colors"
                  >
                    <X className="w-4 h-4 text-neutral-400" />
                  </button>
                </div>
              </div>
              <div className="max-h-[70vh] lg:max-h-[500px] overflow-y-auto scrollbar-hide">
                {visibleNotifications.length > 0 ? (
                  visibleNotifications.map((n) => (
                    <div
                      key={n.id}
                      className={cn(
                        "p-5 border-b border-neutral-50 dark:border-neutral-800 last:border-0 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors flex gap-4 cursor-pointer",
                        !n.read &&
                          "bg-blue-50/20 dark:bg-blue-900/10 border-l-4 border-l-blue-500",
                      )}
                      onClick={() => {
                        setNotifications((prev) =>
                          prev.map((notif) =>
                            notif.id === n.id
                              ? { ...notif, read: true }
                              : notif,
                          ),
                        );
                      }}
                    >
                      <div
                        className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm transition-colors",
                          n.type === "error"
                            ? "bg-red-50 dark:bg-red-900/30 text-red-500"
                            : "bg-blue-50 dark:bg-blue-900/30 text-blue-500",
                        )}
                      >
                        {n.type === "error" ? (
                          <XCircle className="w-5 h-5" />
                        ) : (
                          <Info className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100 leading-relaxed tracking-tight">
                          {n.message}
                        </p>
                        <p className="text-[9px] text-neutral-400 font-bold uppercase tracking-widest mt-2 flex items-center gap-1.5">
                          <Clock className="w-2.5 h-2.5" />
                          {formatDate(n.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-16 text-center">
                    <div className="w-12 h-12 bg-neutral-50 dark:bg-neutral-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-neutral-100 dark:border-neutral-700">
                      <Bell className="w-6 h-6 text-neutral-300 dark:text-neutral-600" />
                    </div>
                    <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
                      No new alerts
                    </p>
                    <p className="text-[10px] text-neutral-300 dark:text-neutral-500 mt-2 font-medium">
                      You're all caught up with system updates
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarItem({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: any;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-8 py-3 text-sm font-medium transition-all group border-r-4",
        active
          ? "bg-blue-50/50 dark:bg-blue-900/10 text-primary border-primary"
          : "text-muted hover:text-neutral-900 dark:hover:text-neutral-100 border-transparent hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30",
      )}
    >
      <Icon
        className={cn(
          "w-4.5 h-4.5 transition-colors",
          active
            ? "text-primary"
            : "text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-300",
        )}
      />
      {label}
    </button>
  );
}

// --- VIEWS ---

function HomeView({
  user,
  profile,
  bookings,
  onPrimaryAction,
  onMyBookingsAction,
  onRoomsAction,
  setAllBookings,
}: any) {
  const activeBookings = bookings.filter(
    (b: any) => b.status === "Confirmed" || b.status === "Overdue",
  );

  const reliabilityScore = useMemo(() => {
    const relevantBookings = bookings.filter((b: any) =>
      ["Confirmed", "Overdue", "Returned"].includes(b.status),
    );
    if (relevantBookings.length === 0) return "100%";

    const now = new Date().getTime();
    const halfHourInMs = 30 * 60 * 1000;

    const onTimeCount = relevantBookings.filter((b: any) => {
      if (b.status === "Returned") {
        if (b.returnedAt) {
          const returnDelay =
            new Date(b.returnedAt).getTime() -
            new Date(b.endDateTime).getTime();
          return returnDelay <= halfHourInMs;
        }
        return !b.wasOverdue;
      } else {
        // Confirmed or Overdue
        const currentDelay = now - new Date(b.endDateTime).getTime();
        return currentDelay <= halfHourInMs;
      }
    }).length;

    return `${Math.round((onTimeCount / relevantBookings.length) * 100)}%`;
  }, [bookings]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-12"
    >
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 transition-colors">
            Dashboard Overview
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-0.5 font-sans">
            Welcome back, {user.displayName?.split(" ")[0]}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="badge bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">
            Active Account
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          icon={Clock}
          label="Active Loans"
          value={bookings.filter((b: any) => b.status === "Confirmed").length}
          color="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
        />
        <StatCard
          icon={AlertCircle}
          label="Overdue Items"
          value={bookings.filter((b: any) => b.status === "Overdue").length}
          color="bg-red-50 dark:bg-red-900/20 text-red-600 shadow-sm shadow-red-100 dark:shadow-none"
        />
        <StatCard
          icon={CheckCircle2}
          label="History Total"
          value={bookings.filter((b: any) => b.status === "Returned").length}
          color="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          icon={TrendingUp}
          label="Reliability"
          value={reliabilityScore}
          color="bg-neutral-50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Recent Activity
            </h3>
            <button
              onClick={onMyBookingsAction}
              className="text-xs text-primary font-semibold hover:underline"
            >
              View All
            </button>
          </div>
          <div className="card divide-y divide-card-border overflow-hidden">
            {bookings.length > 0 ? (
              bookings.slice(0, 4).map((booking: Booking) => (
                <div
                  key={booking.id}
                  className="p-4 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="badge dark:bg-neutral-800 dark:text-neutral-300">
                      {booking.items.length} Items
                    </span>
                    <div>
                      <p className="font-bold text-sm tracking-tight dark:text-neutral-100">
                        {booking.items
                          .map((i) => i.name)
                          .join(", ")
                          .slice(0, 40)}
                        {booking.items.length > 1 &&
                        booking.items.map((i) => i.name).join(", ").length > 40
                          ? "..."
                          : ""}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-[10px] text-neutral-500 dark:text-neutral-400 font-medium">
                          Due:{" "}
                          <span
                            className={cn(
                              "font-black",
                              booking.status === "Overdue"
                                ? "text-red-600"
                                : "text-neutral-900 dark:text-neutral-100",
                            )}
                          >
                            {formatDate(booking.endDateTime)}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusBadge status={booking.status} />
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-muted-foreground">
                <p className="text-sm">No recent activity detected.</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Quick Reserve
          </h3>
          <div className="space-y-4">
            {/* Equipment Booking Card */}
            <div
              onClick={onPrimaryAction}
              className="card p-5 border border-neutral-100 dark:border-neutral-800/80 hover:border-primary/20 dark:hover:border-primary/20 bg-white dark:bg-neutral-900/40 relative overflow-hidden group cursor-pointer rounded-2xl transition-all duration-300 shadow-sm hover:shadow flex items-center justify-between"
            >
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-11 h-11 rounded-xl bg-primary/5 dark:bg-primary/10 flex items-center justify-center text-primary group-hover:scale-105 transition-transform duration-300">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-primary transition-colors">
                    Book Equipment
                  </h4>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                    Rent cameras, audio, and lights
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform relative z-10" />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/0 to-primary/[0.02] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Room Booking Card */}
            <div
              onClick={onRoomsAction}
              className="card p-5 border border-neutral-100 dark:border-neutral-800/80 hover:border-teal-500/20 dark:hover:border-teal-500/20 bg-white dark:bg-neutral-900/40 relative overflow-hidden group cursor-pointer rounded-2xl transition-all duration-300 shadow-sm hover:shadow flex items-center justify-between"
            >
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-11 h-11 rounded-xl bg-teal-500/5 dark:bg-teal-500/10 flex items-center justify-center text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-transform duration-300">
                  <DoorOpen className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    Book a Room
                  </h4>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                    Reserve media studios & edit suites
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform relative z-10" />
              <div className="absolute inset-0 bg-gradient-to-r from-teal-500/0 to-teal-500/[0.02] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>
      </div>

      {/* Harlow College Equipment Booking Agreement Section */}
      <div className="space-y-6 pt-4 border-t border-card-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500">
              College Policies
            </h3>
            <h4 className="text-base font-bold tracking-tight text-neutral-950 dark:text-neutral-100 mt-1">
              Equipment Booking Agreement
            </h4>
          </div>
          <span className="text-[10px] bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 font-black px-3 py-1 rounded-xl uppercase tracking-wider border border-teal-100/50 dark:border-teal-900/30">
            Terms & Conditions Approved
          </span>
        </div>

        <div className="card p-6 sm:p-8 bg-neutral-50/50 dark:bg-neutral-900/30 border-card-border relative overflow-hidden transition-all rounded-3xl">
          <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/5 rounded-full blur-3xl pointer-events-none -mr-12 -mt-12" />

          <p className="text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-200 mb-6 flex items-start sm:items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5 sm:mt-0" />
            By booking equipment through Harlow College, you agree to the
            following conditions:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
            {[
              "All equipment remains the property of Harlow College and must only be used for approved educational purposes.",
              "You are responsible for the equipment from the time it is collected until it is returned and checked back in by authorised staff.",
              "Equipment must be returned on or before the agreed return date and in the same condition it was issued, excluding normal wear and tear.",
              "You must report any loss, damage, faults, or theft immediately to the relevant technician or department staff.",
              "Equipment must not be loaned, transferred, or used by any other person unless authorised by Harlow College staff.",
              "Late returns may affect future borrowing privileges and may be referred to your course department.",
              "You agree to use all equipment safely, responsibly, and in accordance with college policies and manufacturer guidance.",
              "Harlow College reserves the right to refuse, cancel, or revoke equipment bookings where necessary.",
              "Your booking details may be retained for administrative, safeguarding, audit, and coursework verification purposes in line with college policies.",
              "By submitting a booking, you confirm that the information provided is accurate and that you accept these terms and conditions.",
            ].map((term, index) => (
              <div key={index} className="flex gap-4 items-start group">
                <span className="w-6 h-6 shrink-0 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-100 dark:border-neutral-800 font-mono text-[9px] font-black text-neutral-400 dark:text-neutral-500 flex items-center justify-center group-hover:border-teal-500/30 group-hover:text-teal-500 transition-colors shadow-sm">
                  {(index + 1).toString().padStart(2, "0")}
                </span>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-semibold pt-0.5 group-hover:text-neutral-800 dark:group-hover:text-neutral-200 transition-colors font-sans">
                  {term}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-dashed border-card-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-[9px] text-neutral-400 dark:text-neutral-500 font-bold uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Active System Policy - Rev. 2026.1
            </span>
            <div className="text-[9px] text-neutral-400 dark:text-neutral-500 font-bold uppercase tracking-widest">
              Harlow College Media & Journalism Department
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon: Icon, label, value, color }: any) {
  return (
    <div className="card p-6 transition-colors">
      <div
        className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center mb-4",
          color,
        )}
      >
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-neutral-400 dark:text-neutral-500 text-[10px] font-bold uppercase tracking-wider mb-1">
        {label}
      </p>
      <p className="text-2xl font-bold tracking-tight dark:text-neutral-100">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: BookingStatus }) {
  const styles = {
    Pending:
      "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-900/30",
    Confirmed:
      "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-900/30",
    Overdue:
      "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/50 animate-pulse",
    Returned:
      "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30",
    Cancelled:
      "bg-neutral-50 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 border-neutral-100 dark:border-neutral-700",
    Rejected:
      "bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-100 dark:border-orange-900/30",
  };
  return (
    <span className={cn("status-pill", styles[status])}>
      {status === "Confirmed" ? "Active" : status}
    </span>
  );
}

// --- BOOKING VIEW ---

const BOOKING_TIME_SLOTS = [
  "09:30",
  "09:45",
  "10:00",
  "10:15",
  "10:30",
  "10:45",
  "11:00",
  "11:15",
  "11:30",
  "11:45",
  "12:00",
  "12:15",
  "12:30",
  "12:45",
  "13:00",
  "13:15",
  "13:30",
  "13:45",
  "14:00",
  "14:15",
  "14:30",
  "14:45",
  "15:00",
  "15:15",
  "15:30",
  "15:45",
  "16:00",
];

function BookingView({
  user,
  profile,
  equipment,
  onSuccess,
  demoMode,
  setAllEquipment,
  setMyBookings,
  setLastRefreshed,
  isAtBookingLimit,
  onInfoRequest,
  catalogMetadata,
}: any) {
  const isStudentState = profile?.role === "Student";
  const minDate = isStudentState
    ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    : new Date().toISOString().split("T")[0];

  const [step, setStep] = useState(1);
  const [selectedItems, setSelectedItems] = useState<Equipment[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    "Cameras",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [personalEmail, setPersonalEmail] = useState(
    profile?.role === "Staff" ? "N/A" : user?.email || "",
  );
  const [startDate, setStartDate] = useState(minDate);
  const [startTime, setStartTime] = useState("09:30");
  const [endDate, setEndDate] = useState(minDate);
  const [endTime, setEndTime] = useState("16:00");
  const [bookingFile, setBookingFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Exclude rooms from equipment catalog
  const filteredEquipment = equipment.filter((e: any) => e.type !== "Rooms");

  const categories = ["Audio", "Cameras", "Lighting", "Tripods", "Others"];

  // Group equipment by name
  const groupedEquipment = filteredEquipment.reduce(
    (acc: any, item: Equipment) => {
      const normalizedType = TYPE_MIGRATION_MAP[item.type as any] || item.type;
      const key = `${item.name}-${normalizedType}`;
      if (!acc[key]) {
        const meta = catalogMetadata[key] || {};
        acc[key] = {
          name: item.name,
          type: normalizedType,
          items: [],
          availableCount: 0,
          studentAvailableCount: 0,
          totalCount: 0,
          prefix: item.equipmentId.split(/[0-9]/)[0],
          description: meta.description || item.description,
          imageUrl: meta.imageUrl,
        };
      } else {
        if (!acc[key].description && item.description)
          acc[key].description = item.description;
      }

      const isStudent = profile?.role === "Student";
      const studentCourse = profile?.course;
      const isRoleAllowed =
        !isStudent ||
        !item.allowedRoles ||
        item.allowedRoles.length === 0 ||
        (studentCourse && item.allowedRoles.includes(studentCourse));

      acc[key].items.push(item);
      acc[key].totalCount++;
      if (item.status === "Available") {
        acc[key].availableCount++;
        if (isRoleAllowed) {
          acc[key].studentAvailableCount++;
        }
      }
      return acc;
    },
    {},
  );

  const equipmentList = selectedCategory
    ? Object.values(groupedEquipment).filter((group: any) => {
        const matchesCategory = group.type === selectedCategory;
        const matchesSearch = group.name
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        const hasUnits =
          group.items.length > 0 &&
          !group.items.every((i: any) => i.status === "Unavailable");
        return matchesCategory && matchesSearch && hasUnits;
      })
    : [];

  const calculateEndTime = () => {
    if (!endDate || !endTime) {
      return new Date().toISOString();
    }
    return new Date(`${endDate}T${endTime}`).toISOString();
  };

  const toggleItem = (item: Equipment) => {
    setSelectedItems((prev) => {
      const exists = prev.find((i) => i.id === item.id);
      if (exists) {
        return prev.filter((i) => i.id !== item.id);
      } else {
        return [...prev, item];
      }
    });
  };

  const handleSubmit = async () => {
    if (isAtBookingLimit()) {
      setError(
        "Maximum of 2 active bookings allowed for students. Please return existing gear first.",
      );
      return;
    }

    if (
      selectedItems.length === 0 ||
      !startDate ||
      !personalEmail ||
      !endDate
    ) {
      setError("Please complete all required fields and enter your email.");
      return;
    }

    const isStudent =
      profile?.role === "Student" ||
      personalEmail.toLowerCase().includes("student") ||
      user.email?.toLowerCase().includes("student");
    if (isStudent) {
      const selectedStart = new Date(`${startDate}T${startTime}`).getTime();
      const minimumAllowed = Date.now() + 24 * 60 * 60 * 1000;
      if (selectedStart < minimumAllowed) {
        setError(
          "Student bookings require at least 24 hours advance notice. Please select a later pick-up date/time.",
        );
        return;
      }
    }

    // Check that return date/time is strictly after pick-up date/time
    const pickUpTime = new Date(`${startDate}T${startTime}`).getTime();
    const returnTime = new Date(`${endDate}T${endTime}`).getTime();
    if (returnTime <= pickUpTime) {
      setError("Return Date & Time must be after Pick-up Date & Time.");
      return;
    }

    // Weekend Validation
    const startDay = new Date(startDate).getUTCDay();
    const endDT = calculateEndTime();
    const endDay = new Date(endDT).getUTCDay();

    if (startDay === 0 || startDay === 6 || endDay === 0 || endDay === 6) {
      setError(
        "Pick-up and Return dates cannot fall on weekends (Saturday or Sunday). The Media & Journalism Department is closed.",
      );
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const endDT = calculateEndTime();
      const startDT = new Date(`${startDate}T${startTime}`).toISOString();

      // Update Local State
      setMyBookings((prev: any) => {
        const isStudent =
          profile?.role === "Student" ||
          personalEmail.toLowerCase().includes("student") ||
          user.email?.toLowerCase().includes("student");
        let idPrefix = "Staff";
        if (isStudent) {
          const emailToUse =
            personalEmail && personalEmail !== "N/A"
              ? personalEmail
              : user.email || "";
          idPrefix = emailToUse.includes("@")
            ? emailToUse.split("@")[0]
            : "Student";
        }

        const userBookings = prev.filter(
          (b: any) =>
            b.userId === user.uid ||
            (personalEmail !== "N/A" &&
              b.userEmail?.toLowerCase() === personalEmail.toLowerCase()),
        );
        const count = userBookings.length + 1;
        const padCount = String(count).padStart(4, "0");
        const bookingId = `${idPrefix}-${padCount}`;

        const bookingData: Booking = {
          id: bookingId,
          userId: user.uid,
          items: selectedItems.map((item) => ({
            id: item.id,
            equipmentId: item.equipmentId,
            name: item.name,
          })),
          userEmail: personalEmail,
          userName: user.displayName,
          startDateTime: startDT,
          endDateTime: endDT,
          status: "Pending",
          createdAt: new Date().toISOString(),
        };

        return [bookingData, ...prev];
      });

      setLastRefreshed(Date.now());
      setAllEquipment((prev: any) =>
        prev.map((e: any) =>
          selectedItems.find((i) => i.id === e.id)
            ? { ...e, status: "Unavailable" }
            : e,
        ),
      );

      onSuccess();
    } catch (err: any) {
      setError("Failed to submit booking.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Equipment Catalog
          </h2>
          <p className="text-neutral-400 dark:text-neutral-500 text-xs mt-0.5">
            Select items to begin your reservation request.
          </p>
        </div>
        <div className="flex gap-2">
          <span className="badge dark:bg-neutral-800 dark:text-neutral-300">
            Total Selection: {selectedItems.length} items
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Catalog List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                type="text"
                placeholder="Filter by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-neutral-900 border border-card-border dark:border-neutral-800 rounded-lg py-3 pl-10 pr-4 text-xs focus:ring-1 focus:ring-primary outline-none transition-colors dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shrink-0 border",
                    selectedCategory === cat
                      ? "bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100 shadow-lg shadow-neutral-200 dark:shadow-none"
                      : "bg-white dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 border-neutral-200 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400",
                  )}
                >
                  {cat || "All"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {selectedCategory === null ? (
              <div className="col-span-full py-20 text-center border-2 border-dashed border-card-border rounded-2xl bg-neutral-50/50 dark:bg-neutral-800/30">
                <Package className="w-10 h-10 text-neutral-300 dark:text-neutral-600 mx-auto mb-4" />
                <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                  Select a category above to browse equipment
                </p>
              </div>
            ) : equipmentList.length > 0 ? (
              equipmentList.map((group: any) => {
                const isStudent = profile?.role === "Student";
                const studentCourse = profile?.course;

                // Find first available item in group that is both physically available and allowed for this student
                const firstAvailable = group.items.find((i: any) => {
                  const isRoleAllowed =
                    !isStudent ||
                    !i.allowedRoles ||
                    i.allowedRoles.length === 0 ||
                    (studentCourse && i.allowedRoles.includes(studentCourse));
                  return (
                    i.status === "Available" &&
                    isRoleAllowed &&
                    !selectedItems.find((si) => si.id === i.id)
                  );
                });

                const selectedCount = group.items.filter((i: any) =>
                  selectedItems.find((si) => si.id === i.id),
                ).length;

                const hasPhysicalUnits = group.availableCount > 0;
                const hasStudentUnits = group.studentAvailableCount > 0;
                const isCourseRestricted =
                  isStudent && hasPhysicalUnits && !hasStudentUnits;

                const displayAvailableCount = isStudent
                  ? group.studentAvailableCount
                  : group.availableCount;
                const isSelectable = !isCourseRestricted && !!firstAvailable;

                return (
                  <div
                    key={group.name}
                    onClick={() => {
                      if (isSelectable && firstAvailable) {
                        toggleItem(firstAvailable);
                      }
                    }}
                    className={cn(
                      "p-5 rounded-2xl border text-left transition-all active:scale-[0.98] relative overflow-hidden cursor-pointer",
                      selectedCount > 0
                        ? "border-primary ring-1 ring-primary shadow-lg bg-primary/5 dark:bg-primary/10"
                        : "border-card-border bg-white dark:bg-neutral-900 hover:border-muted-foreground dark:hover:border-neutral-400 shadow-sm",
                      (isCourseRestricted ||
                        (group.availableCount === 0 && selectedCount === 0)) &&
                        "opacity-50 cursor-not-allowed pointer-events-none",
                    )}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center overflow-hidden border border-neutral-100 dark:border-neutral-700 flex-shrink-0">
                            {group.imageUrl ? (
                              <img
                                src={group.imageUrl}
                                alt=""
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-neutral-300 dark:text-neutral-600" />
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="badge w-fit dark:bg-neutral-800 dark:text-neutral-300">
                              {group.prefix}
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <div
                                className={cn(
                                  "w-1 h-1 rounded-full animate-pulse",
                                  isCourseRestricted
                                    ? "bg-amber-500"
                                    : displayAvailableCount > 0
                                      ? "bg-emerald-500"
                                      : "bg-red-500",
                                )}
                              />
                              <span
                                className={cn(
                                  "text-[8px] font-bold uppercase tracking-wider",
                                  isCourseRestricted
                                    ? "text-amber-600 dark:text-amber-400 animate-pulse font-black"
                                    : displayAvailableCount > 0
                                      ? "text-emerald-600 dark:text-emerald-400"
                                      : "text-red-600 dark:text-red-400",
                                )}
                              >
                                {isCourseRestricted
                                  ? "Course Restricted"
                                  : displayAvailableCount > 0
                                    ? "In Stock"
                                    : "Unavailable"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onInfoRequest(group.items[0]);
                          }}
                          className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-neutral-400 dark:text-neutral-500 group/info transition-colors"
                        >
                          <MoreVertical className="w-3.5 h-3.5 group-hover/info:text-neutral-900 dark:group-hover/info:text-neutral-100" />
                        </button>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500">
                            Availability
                          </p>
                          <p className="text-sm font-black text-neutral-900 dark:text-neutral-100">
                            {displayAvailableCount}
                            <span className="text-neutral-300 dark:text-neutral-600 font-medium">
                              /{group.totalCount}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="font-bold text-base mb-1 text-neutral-900 dark:text-neutral-100 truncate">
                      {group.name}
                    </p>

                    <div className="mt-4 space-y-2">
                      <div className="h-1 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${(displayAvailableCount / group.totalCount) * 100}%`,
                          }}
                          className={cn(
                            "h-full rounded-full transition-all duration-1000",
                            displayAvailableCount / group.totalCount > 0.5
                              ? "bg-emerald-500"
                              : displayAvailableCount / group.totalCount > 0
                                ? "bg-amber-500"
                                : "bg-red-500",
                          )}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] text-neutral-500 dark:text-neutral-400 uppercase font-black tracking-widest">
                          {group.items[0].type}
                        </p>
                        {selectedCount > 0 && (
                          <div className="flex items-center gap-1">
                            <span className="w-2 h-2 bg-primary rounded-full animate-ping" />
                            <span className="text-[10px] font-black text-primary uppercase">
                              Added: {selectedCount}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full py-20 text-center">
                <p className="text-sm text-neutral-500 italic">
                  No equipment found matching your criteria
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Form Sidebar */}
        <aside className="lg:sticky lg:top-8 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2 scrollbar-hide">
          <div className="card p-8 space-y-8">
            <div className="section-title text-sm font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 border-b border-card-border pb-4 mb-0">
              Create Booking
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-2">
                  Selected Gear ({selectedItems.length})
                </label>
                <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
                  {selectedItems.length > 0 ? (
                    selectedItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-2 bg-neutral-50 dark:bg-neutral-800/50 border border-card-border dark:border-neutral-700 rounded font-medium text-[10px] flex justify-between items-center dark:text-neutral-100 transition-colors"
                      >
                        <span>
                          {item.name}{" "}
                          <span className="text-neutral-400 dark:text-neutral-500 text-[8px]">
                            ({item.equipmentId})
                          </span>
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleItem(item);
                          }}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 bg-neutral-50 dark:bg-neutral-800/20 border border-dashed border-card-border dark:border-neutral-700 rounded text-muted-foreground dark:text-neutral-500 text-[10px] text-center italic transition-colors">
                      No items selected
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-[10px] font-bold text-muted dark:text-neutral-400 uppercase tracking-wider">
                  Reservation Details
                </label>

                <div>
                  <label className="block text-[8px] text-muted-foreground dark:text-neutral-500 uppercase mb-1">
                    Student/Personal Email (Required)
                  </label>
                  <input
                    type={profile?.role === "Staff" ? "text" : "email"}
                    value={personalEmail}
                    onChange={(e) => setPersonalEmail(e.target.value)}
                    placeholder={
                      profile?.role === "Staff"
                        ? "Enter N/A or email"
                        : "e.g. s123456@student.harlow-college.ac.uk"
                    }
                    required
                    disabled={profile?.role === "Student"}
                    className={cn(
                      "w-full text-xs p-2.5 bg-white dark:bg-neutral-900 border border-card-border dark:border-neutral-700 rounded focus:ring-1 focus:ring-primary outline-none transition-colors dark:text-neutral-100",
                      profile?.role === "Student" &&
                        "bg-neutral-50 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-600 cursor-not-allowed border-neutral-100 dark:border-neutral-800",
                    )}
                  />
                </div>

                <div className="space-y-4">
                  <div className="p-3 bg-neutral-50 dark:bg-neutral-800/20 border border-card-border dark:border-neutral-700/50 rounded-xl space-y-3">
                    <p className="text-[9px] font-black uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                      1. PICK-UP TIME
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[8px] text-muted-foreground dark:text-neutral-500 uppercase mb-1">
                          Date
                        </label>
                        <input
                          type="date"
                          value={startDate}
                          min={minDate}
                          onChange={(e) => {
                            setStartDate(e.target.value);
                            if (new Date(endDate) < new Date(e.target.value)) {
                              setEndDate(e.target.value);
                            }
                          }}
                          className={cn(
                            "w-full text-xs p-2.5 bg-white dark:bg-neutral-900 border rounded focus:ring-1 focus:ring-primary outline-none transition-colors dark:text-neutral-100",
                            new Date(startDate).getUTCDay() === 0 ||
                              new Date(startDate).getUTCDay() === 6
                              ? "border-red-500 bg-red-50/10"
                              : "border-card-border dark:border-neutral-700",
                          )}
                        />
                        {(new Date(startDate).getUTCDay() === 0 ||
                          new Date(startDate).getUTCDay() === 6) && (
                          <p className="text-[9px] text-red-500 font-bold mt-1 animate-pulse">
                            Closed on weekends
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-[8px] text-muted-foreground dark:text-neutral-500 uppercase mb-1">
                          Time (15m slot)
                        </label>
                        <select
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                          className="w-full text-xs p-2.5 bg-white dark:bg-neutral-900 border border-card-border dark:border-neutral-700 rounded focus:ring-1 focus:ring-primary outline-none transition-colors dark:text-neutral-100"
                        >
                          {BOOKING_TIME_SLOTS.map((slot) => (
                            <option
                              key={slot}
                              value={slot}
                              className="dark:bg-neutral-900 dark:text-neutral-100"
                            >
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-neutral-50 dark:bg-neutral-800/20 border border-card-border dark:border-neutral-700/50 rounded-xl space-y-3">
                    <p className="text-[9px] font-black uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                      2. RETURN TIME
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[8px] text-muted-foreground dark:text-neutral-500 uppercase mb-1">
                          Date
                        </label>
                        <input
                          type="date"
                          value={endDate}
                          min={startDate || minDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className={cn(
                            "w-full text-xs p-2.5 bg-white dark:bg-neutral-900 border rounded focus:ring-1 focus:ring-primary outline-none transition-colors dark:text-neutral-100",
                            new Date(endDate).getUTCDay() === 0 ||
                              new Date(endDate).getUTCDay() === 6
                              ? "border-red-500 bg-red-50/10"
                              : "border-card-border dark:border-neutral-700",
                          )}
                        />
                        {(new Date(endDate).getUTCDay() === 0 ||
                          new Date(endDate).getUTCDay() === 6) && (
                          <p className="text-[9px] text-red-500 font-bold mt-1 animate-pulse">
                            Closed on weekends
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-[8px] text-muted-foreground dark:text-neutral-500 uppercase mb-1">
                          Time (15m slot)
                        </label>
                        <select
                          value={endTime}
                          onChange={(e) => setEndTime(e.target.value)}
                          className="w-full text-xs p-2.5 bg-white dark:bg-neutral-900 border border-card-border dark:border-neutral-700 rounded focus:ring-1 focus:ring-primary outline-none transition-colors dark:text-neutral-100"
                        >
                          {BOOKING_TIME_SLOTS.map((slot) => (
                            <option
                              key={slot}
                              value={slot}
                              className="dark:bg-neutral-900 dark:text-neutral-100"
                            >
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div
                    className={cn(
                      "p-3 rounded-xl flex flex-col gap-2 transition-colors border text-xs",
                      new Date(calculateEndTime()).getUTCDay() === 0 ||
                        new Date(calculateEndTime()).getUTCDay() === 6 ||
                        new Date(startDate).getUTCDay() === 0 ||
                        new Date(startDate).getUTCDay() === 6
                        ? "bg-red-50/50 dark:bg-red-900/10 border-red-100 dark:border-red-900/20"
                        : "bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/20",
                    )}
                  >
                    <div className="flex items-center justify-between border-b pb-1 border-neutral-200 dark:border-neutral-800">
                      <span
                        className={cn(
                          "text-[10px] font-black uppercase tracking-wider",
                          new Date(calculateEndTime()).getUTCDay() === 0 ||
                            new Date(calculateEndTime()).getUTCDay() === 6 ||
                            new Date(startDate).getUTCDay() === 0 ||
                            new Date(startDate).getUTCDay() === 6
                            ? "text-red-700 dark:text-red-400"
                            : "text-blue-700 dark:text-blue-400",
                        )}
                      >
                        Loan Details
                      </span>
                    </div>
                    <div className="space-y-1 text-[10px] font-medium">
                      <div className="flex justify-between">
                        <span className="text-neutral-500 dark:text-neutral-400">
                          Pick-up Time:
                        </span>
                        <span className="font-bold text-neutral-900 dark:text-neutral-100">
                          {startDate
                            ? formatDate(new Date(`${startDate}T${startTime}`))
                            : "Not specified"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500 dark:text-neutral-400">
                          Return Time:
                        </span>
                        <span className="font-bold text-neutral-900 dark:text-neutral-100">
                          {formatDate(calculateEndTime())}
                        </span>
                      </div>
                    </div>
                    {(new Date(calculateEndTime()).getUTCDay() === 0 ||
                      new Date(calculateEndTime()).getUTCDay() === 6 ||
                      new Date(startDate).getUTCDay() === 0 ||
                      new Date(startDate).getUTCDay() === 6) && (
                      <p className="text-[9px] text-red-500 font-bold text-center animate-pulse mt-0.5">
                        Closed on weekends
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {error && (
                <p className="text-red-500 dark:text-red-400 text-[10px] font-bold italic">
                  {error}
                </p>
              )}

              <div className="p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/20 rounded-lg mb-4 transition-colors">
                <p className="text-[10px] text-blue-700 dark:text-blue-400 font-medium leading-relaxed">
                  <span className="font-bold">Notice:</span> You will receive a
                  confirmation email once a staff member has reviewed and
                  accepted your booking request.
                </p>
              </div>

              <button
                disabled={
                  submitting ||
                  selectedItems.length === 0 ||
                  !startDate ||
                  !personalEmail
                }
                onClick={handleSubmit}
                className="btn-primary w-full text-[11px] py-4 uppercase font-black tracking-widest shadow-xl shadow-primary/20 dark:shadow-none hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                {submitting ? "Processing..." : "Confirm Booking"}
              </button>
              <p className="text-[10px] text-muted-foreground dark:text-neutral-500 text-center font-bold">
                Max 2 active bookings allowed.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}

// --- ROOM BOOKING VIEW ---

function RoomBookingView({
  user,
  profile,
  equipment,
  bookings,
  onSuccess,
  setMyBookings,
  setLastRefreshed,
  setAllEquipment,
  isAtBookingLimit,
  onInfoRequest,
  catalogMetadata,
}: any) {
  const isStudentState = profile?.role === "Student";
  const minDate = isStudentState
    ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    : new Date().toISOString().split("T")[0];

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [startDate, setStartDate] = useState(minDate);
  const [personalEmail, setPersonalEmail] = useState(
    profile?.role === "Staff" ? "N/A" : user?.email || "",
  );
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<"AM" | "PM" | "Full Day">(
    profile?.role === "Staff" ? "Full Day" : "AM",
  );

  // Show all rooms (including those marked as Unavailable or Maintenance)
  const rooms = useMemo(() => {
    // Filter rooms and deduplicate by name to handle any remaining data inconsistencies
    const roomItems = equipment.filter((e: any) =>
      e.type?.toLowerCase().includes("room"),
    );

    // Sort roomItems so that 'Available' units are processed first to display their best state
    const sortedRoomItems = [...roomItems].sort((a: any, b: any) => {
      if (a.status === "Available" && b.status !== "Available") return -1;
      if (a.status !== "Available" && b.status === "Available") return 1;
      return 0;
    });

    const uniqueRooms: any[] = [];
    const seenNames = new Set();

    sortedRoomItems.forEach((r: any) => {
      const normalizedName = r.name.trim().toLowerCase();
      if (!seenNames.has(normalizedName)) {
        uniqueRooms.push(r);
        seenNames.add(normalizedName);
      }
    });
    return uniqueRooms;
  }, [equipment]);

  const isSlotBooked = (roomId: string, date: string, slot: string) => {
    return bookings.some((b: Booking) => {
      const isSameDate =
        new Date(b.startDateTime).toDateString() ===
        new Date(date).toDateString();
      const isSameRoom = b.items.some((i) => i.id === roomId);
      const isNotCancelled = b.status !== "Cancelled";

      if (!isSameDate || !isSameRoom || !isNotCancelled) return false;

      const startHour = new Date(b.startDateTime).getHours();
      const endHour = new Date(b.endDateTime).getHours();

      // Slot check logic
      if (slot === "Full Day") return true; // Any booking blocks a full day request
      if (slot === "AM") {
        // If there's a Full Day booking (starts at 9, ends at 16) or an AM booking (starts at 9, ends at 12)
        return startHour === 9;
      }
      if (slot === "PM") {
        // If there's a Full Day booking (starts at 9, ends at 16) or a PM booking (starts at 13)
        return (startHour === 9 && endHour === 16) || startHour >= 13;
      }

      return false;
    });
  };

  const handleBookRoom = async (room: any) => {
    if (room.status !== "Available") {
      setError(
        `This space is currently ${room.status === "Unavailable" ? "Unavailable" : room.status.toLowerCase()} and cannot be booked.`,
      );
      return;
    }

    const studentCourse = profile?.course;
    const isRoleAllowed =
      !isStudentState ||
      !room.allowedRoles ||
      room.allowedRoles.length === 0 ||
      (studentCourse && room.allowedRoles.includes(studentCourse));
    if (isStudentState && !isRoleAllowed) {
      setError(
        "This space is restricted and not available for your course/role.",
      );
      return;
    }

    if (isAtBookingLimit()) {
      setError("Maximum of 2 active bookings allowed.");
      return;
    }

    if (!personalEmail) {
      setError("Please enter your email address.");
      return;
    }

    const startDay = new Date(startDate).getUTCDay();
    if (startDay === 0 || startDay === 6) {
      setError("Room bookings are not available on weekends.");
      return;
    }

    if (isSlotBooked(room.id, startDate, selectedSlot)) {
      setError("This slot is already reserved.");
      return;
    }

    const isStudent =
      profile?.role === "Student" ||
      personalEmail.toLowerCase().includes("student") ||
      user.email?.toLowerCase().includes("student");
    if (isStudent) {
      let startH = 9,
        startM = 30;
      if (selectedSlot === "PM") {
        startH = 13;
        startM = 30;
      }
      const selectedStart = new Date(
        `${startDate}T${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}:00`,
      ).getTime();
      const minimumAllowed = Date.now() + 24 * 60 * 60 * 1000;
      if (selectedStart < minimumAllowed) {
        setError(
          "Student room bookings require at least 24 hours advance notice. Please select a later date or slot.",
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      let startH = 9,
        startM = 30,
        endH = 16,
        endM = 30;

      if (selectedSlot === "AM") {
        endH = 12;
        endM = 30;
      } else if (selectedSlot === "PM") {
        startH = 13;
        startM = 30;
      }

      const startDT = new Date(
        `${startDate}T${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}:00`,
      ).toISOString();
      const endDT = new Date(
        `${startDate}T${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}:00`,
      ).toISOString();

      setMyBookings((prev: any) => {
        const isStudent =
          profile?.role === "Student" ||
          personalEmail.toLowerCase().includes("student") ||
          user.email?.toLowerCase().includes("student");
        let idPrefix = "Staff";
        if (isStudent) {
          const emailToUse =
            personalEmail && personalEmail !== "N/A"
              ? personalEmail
              : user.email || "";
          idPrefix = emailToUse.includes("@")
            ? emailToUse.split("@")[0]
            : "Student";
        }

        const userBookings = prev.filter(
          (b: any) =>
            b.userId === user.uid ||
            (personalEmail !== "N/A" &&
              b.userEmail?.toLowerCase() === personalEmail.toLowerCase()),
        );
        const count = userBookings.length + 1;
        const padCount = String(count).padStart(4, "0");
        const bookingId = `${idPrefix}-${padCount}`;

        const booking: Booking = {
          id: bookingId,
          userId: user.uid,
          items: [
            { id: room.id, equipmentId: room.equipmentId, name: room.name },
          ],
          userEmail: personalEmail,
          userName: user.displayName,
          startDateTime: startDT,
          endDateTime: endDT,
          status: "Pending",
          createdAt: new Date().toISOString(),
        };

        return [booking, ...prev];
      });

      setLastRefreshed(Date.now());
      onSuccess();
    } catch (e) {
      setError("Failed to book room.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto"
    >
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black tracking-tighter text-neutral-900 dark:text-neutral-100 transition-colors uppercase">
            STUDIO & ROOMS
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 font-medium text-sm mt-1">
            Select a space and your preferred time slot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 bg-neutral-100/50 dark:bg-neutral-900/50 p-2 rounded-2xl border border-neutral-100 dark:border-neutral-800 transition-colors shadow-inner">
          <div
            className={cn(
              "flex flex-col px-3 py-1 rounded-xl transition-colors",
              new Date(startDate).getUTCDay() === 0 ||
                new Date(startDate).getUTCDay() === 6
                ? "bg-red-50 dark:bg-red-900/10 shadow-sm"
                : "bg-transparent",
            )}
          >
            <span
              className={cn(
                "text-[9px] font-black uppercase tracking-widest mb-1",
                new Date(startDate).getUTCDay() === 0 ||
                  new Date(startDate).getUTCDay() === 6
                  ? "text-red-500"
                  : "text-neutral-400 dark:text-neutral-500",
              )}
            >
              {new Date(startDate).getUTCDay() === 0 ||
              new Date(startDate).getUTCDay() === 6
                ? "Closed (Weekend)"
                : "Booking Date"}
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              min={minDate}
              className={cn(
                "bg-transparent text-xs font-black outline-none cursor-pointer",
                new Date(startDate).getUTCDay() === 0 ||
                  new Date(startDate).getUTCDay() === 6
                  ? "text-red-600 dark:text-red-400"
                  : "text-neutral-900 dark:text-neutral-100",
              )}
            />
          </div>
          <div className="w-px h-8 bg-neutral-200 dark:bg-neutral-800 hidden sm:block" />
          <div className="flex gap-1.5 p-1 bg-neutral-200/50 dark:bg-neutral-800/50 rounded-xl">
            {["AM", "PM", "Full Day"].map((slot: any) => {
              if (slot === "Full Day" && profile?.role !== "Staff") return null;
              return (
                <button
                  key={slot}
                  onClick={() => setSelectedSlot(slot)}
                  className={cn(
                    "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    selectedSlot === slot
                      ? "bg-neutral-900 dark:bg-neutral-700 text-white shadow-lg"
                      : "text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800",
                  )}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8 p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-2xl flex items-center gap-3 transition-colors"
        >
          <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <Info className="w-5 h-5 text-white" />
          </div>
          <p className="text-xs font-bold text-red-900 dark:text-red-200">
            {error}
          </p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room: any) => {
          const isBooked = isSlotBooked(room.id, startDate, selectedSlot);
          const studentCourse = profile?.course;
          const isRoleAllowed =
            !isStudentState ||
            !room.allowedRoles ||
            room.allowedRoles.length === 0 ||
            (studentCourse && room.allowedRoles.includes(studentCourse));
          const isCourseRestricted = isStudentState && !isRoleAllowed;

          return (
            <div
              key={room.id}
              className={cn(
                "group relative bg-white dark:bg-neutral-900 rounded-[2rem] border-2 transition-all duration-300 overflow-hidden flex flex-col",
                room.status !== "Available" || isCourseRestricted
                  ? "opacity-60 border-neutral-100 dark:border-neutral-800"
                  : isBooked
                    ? "opacity-75 border-neutral-100 dark:border-neutral-800"
                    : "border-neutral-100 dark:border-neutral-800 hover:border-neutral-900 dark:hover:border-neutral-100 hover:shadow-2xl hover:shadow-neutral-200 dark:hover:shadow-none",
              )}
            >
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                      {room.name}
                    </h4>
                    <p className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mt-1">
                      {room.equipmentId}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest text-white",
                        room.status !== "Available" || isCourseRestricted
                          ? "bg-red-500"
                          : isBooked
                            ? "bg-red-500"
                            : "bg-emerald-500",
                      )}
                    >
                      {room.status !== "Available"
                        ? room.status === "Unavailable"
                          ? "Unavailable"
                          : room.status
                        : isCourseRestricted
                          ? "Restricted"
                          : isBooked
                            ? "Reserved"
                            : "Available"}
                    </span>
                    <button
                      onClick={() => onInfoRequest(room)}
                      className="p-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors border border-neutral-100 dark:border-neutral-700"
                    >
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-auto space-y-4">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500 border-t border-neutral-50 dark:border-neutral-800 pt-4">
                    <span>Session: {selectedSlot}</span>
                    <span>
                      {selectedSlot === "AM"
                        ? "09:30-12:30"
                        : selectedSlot === "PM"
                          ? "13:30-16:30"
                          : "09:30-16:30"}
                    </span>
                  </div>

                  <button
                    onClick={() => handleBookRoom(room)}
                    disabled={
                      room.status !== "Available" ||
                      isCourseRestricted ||
                      isBooked ||
                      !personalEmail ||
                      submitting
                    }
                    className={cn(
                      "w-full py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] transition-all",
                      room.status !== "Available" || isCourseRestricted
                        ? "bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 text-red-500 dark:text-red-400 cursor-not-allowed"
                        : isBooked
                          ? "bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 cursor-not-allowed"
                          : !personalEmail
                            ? "bg-neutral-50 dark:bg-neutral-800/50 text-neutral-300 dark:text-neutral-600 cursor-not-allowed"
                            : "bg-neutral-900 dark:bg-neutral-700 text-white hover:bg-neutral-800 dark:hover:bg-neutral-600 shadow-xl shadow-neutral-200 dark:shadow-none active:scale-95",
                    )}
                  >
                    {room.status !== "Available"
                      ? room.status === "Unavailable"
                        ? "Unavailable"
                        : room.status
                      : isCourseRestricted
                        ? "Course Restricted"
                        : isBooked
                          ? "Fully Booked"
                          : submitting
                            ? "Processing"
                            : "Reserve Space"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

function BookingHistoryView({ bookings }: { bookings: Booking[] }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Booking History
          </h2>
          <p className="text-neutral-400 dark:text-neutral-500 text-xs mt-0.5">
            Summary of all your past equipment loans.
          </p>
        </div>
      </header>

      <div className="card overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-neutral-50 dark:bg-neutral-800/50 border-b border-card-border">
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Equipment
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Returned On
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {bookings.length > 0 ? (
              bookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {booking.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <span className="badge dark:bg-neutral-800 dark:text-neutral-300">
                            {item.equipmentId}
                          </span>
                          <p className="font-bold text-sm tracking-tight dark:text-neutral-100">
                            {item.name}
                          </p>
                        </div>
                      ))}
                      {booking.status === "Rejected" &&
                        booking.rejectionReason && (
                          <div className="mt-2 text-[11px] font-semibold text-orange-600 dark:text-orange-400 bg-orange-50/50 dark:bg-orange-950/10 border border-orange-100/50 dark:border-orange-900/20 px-3 py-1.5 rounded-xl inline-block max-w-md break-words">
                            Reason: "{booking.rejectionReason}"
                          </div>
                        )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-semibold dark:text-neutral-300">
                      {formatDate(booking.endDateTime)}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={booking.status} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={3}
                  className="px-6 py-20 text-center text-muted-foreground"
                >
                  <Clock className="w-10 h-10 mx-auto mb-4 opacity-10" />
                  <p className="text-sm">No history records found.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function MyBookingsView({
  bookings,
  setMyBookings,
  setAllEquipment,
  onDeleteBooking,
  onCancelBooking,
  allEquipment,
  profile,
  allProfiles,
}: any) {
  const [filter, setFilter] = useState<"active" | "past">("active");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isModifyingItems, setIsModifyingItems] = useState(false);
  const [addItemSearch, setAddItemSearch] = useState("");

  const activeBookings = bookings.filter((b: any) =>
    ["Confirmed", "Pending", "Overdue", "Collected"].includes(b.status),
  );
  const pastBookings = bookings.filter((b: any) =>
    ["Returned", "Cancelled", "Rejected"].includes(b.status),
  );

  const displayBookings = filter === "active" ? activeBookings : pastBookings;

  const handleCancel = async (booking: Booking) => {
    onCancelBooking(booking);
  };

  const handleDelete = (id: string) => {
    onDeleteBooking(id);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            My Reservations
          </h2>
          <p className="text-neutral-400 dark:text-neutral-500 text-xs mt-0.5">
            Manage your current and past equipment loans.
          </p>
        </div>

        <div className="flex bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl transition-colors">
          <button
            onClick={() => setFilter("active")}
            className={cn(
              "px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
              filter === "active"
                ? "bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm"
                : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300",
            )}
          >
            Active ({activeBookings.length})
          </button>
          <button
            onClick={() => setFilter("past")}
            className={cn(
              "px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
              filter === "past"
                ? "bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm"
                : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300",
            )}
          >
            History ({pastBookings.length})
          </button>
        </div>
      </header>

      <div className="card overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-neutral-50 dark:bg-neutral-800/50 border-b border-card-border">
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Equipment
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {filter === "active" ? "Return Deadline" : "Returned/Ended"}
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Status
              </th>
              {filter === "active" && (
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 text-right">
                  Control Panel
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {displayBookings.length > 0 ? (
              displayBookings.map((booking: Booking) => (
                <tr
                  key={booking.id}
                  className="hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer group/row"
                  onClick={(e) => {
                    // Don't open modal if clicking on control buttons
                    if (
                      (e.target as HTMLElement).closest("button") ||
                      (e.target as HTMLElement).closest("a")
                    )
                      return;
                    setSelectedBooking(booking);
                  }}
                >
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {booking.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <span className="badge dark:bg-neutral-800 dark:text-neutral-300">
                            {item.equipmentId}
                          </span>
                          <p className="font-bold text-sm tracking-tight dark:text-neutral-100">
                            {item.name}
                          </p>
                        </div>
                      ))}
                      {booking.status === "Rejected" &&
                        booking.rejectionReason && (
                          <div className="mt-2 text-[11px] font-semibold text-orange-600 dark:text-orange-400 bg-orange-50/50 dark:bg-orange-950/10 border border-orange-100/50 dark:border-orange-900/20 px-3 py-1.5 rounded-xl inline-block max-w-md break-words">
                            Reason: "{booking.rejectionReason}"
                          </div>
                        )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {filter === "active" ? (
                      <div
                        className={cn(
                          "p-3 rounded-2xl inline-block transition-colors",
                          booking.status === "Overdue"
                            ? "bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30"
                            : "bg-neutral-50 dark:bg-neutral-800/50",
                        )}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Clock
                            className={cn(
                              "w-3 h-3",
                              booking.status === "Overdue"
                                ? "text-red-500"
                                : "text-neutral-400 dark:text-neutral-500",
                            )}
                          />
                          <p
                            className={cn(
                              "text-[10px] font-black uppercase tracking-widest transition-colors",
                              booking.status === "Overdue"
                                ? "text-red-600 dark:text-red-400"
                                : "text-neutral-400 dark:text-neutral-500",
                            )}
                          >
                            {booking.status === "Overdue"
                              ? "OVERDUE RETURN"
                              : "RETURN DEADLINE"}
                          </p>
                        </div>
                        <p
                          className={cn(
                            "text-sm font-black tracking-tight transition-colors",
                            booking.status === "Overdue"
                              ? "text-red-700 dark:text-red-400"
                              : "text-neutral-900 dark:text-neutral-100",
                          )}
                        >
                          {formatDate(booking.endDateTime)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs font-semibold dark:text-neutral-300 transition-colors">
                        {formatDate(booking.endDateTime)}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={booking.status} />
                  </td>
                  {filter === "active" && (
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-3 items-center">
                        <button
                          onClick={() =>
                            generateCourseworkPDF(booking, profile, allProfiles)
                          }
                          className="text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                          title="Download Coursework Evidence PDF"
                        >
                          <FileDown className="w-4 h-4" />
                        </button>
                        {(booking.status === "Confirmed" ||
                          booking.status === "Pending") && (
                          <button
                            onClick={() => handleCancel(booking)}
                            className="text-[10px] font-black uppercase tracking-widest text-amber-600 hover:text-amber-700 transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(booking.id)}
                          className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-600 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={filter === "active" ? 4 : 3}
                  className="px-6 py-20 text-center text-muted-foreground"
                >
                  <Clock className="w-10 h-10 mx-auto mb-4 opacity-10" />
                  <p className="text-sm font-medium">
                    No {filter} reservations found.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Booking Details Modal */}
      <AnimatePresence>
        {selectedBooking && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBooking(null)}
              className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-[200]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white dark:bg-neutral-900 rounded-[2.5rem] p-6 md:p-10 z-[201] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] dark:shadow-none border border-neutral-200 dark:border-neutral-800 transition-colors max-h-[90vh] overflow-y-auto"
            >
              <div className="relative">
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="absolute -top-2 -right-2 p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-neutral-400" />
                </button>

                <div className="flex items-center gap-6 mb-8">
                  <div
                    className={cn(
                      "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors shadow-sm",
                      selectedBooking.status === "Confirmed"
                        ? "bg-emerald-50 dark:bg-emerald-990/10 text-emerald-500"
                        : selectedBooking.status === "Pending"
                          ? "bg-amber-50 dark:bg-amber-990/10 text-amber-500"
                          : selectedBooking.status === "Overdue"
                            ? "bg-red-50 dark:bg-red-990/10 text-red-500"
                            : "bg-neutral-50 dark:bg-neutral-800 text-neutral-500",
                    )}
                  >
                    <Package className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 transition-colors">
                      Booking Details
                    </h3>
                    <p className="text-sm font-medium text-neutral-400">
                      ID: {selectedBooking.id}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  <div className="p-5 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl border border-neutral-100 dark:border-neutral-700 transition-colors">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-2 transition-colors">
                      Pick-up Date & Time
                    </p>
                    <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100 transition-colors">
                      {new Date(selectedBooking.startDateTime).toLocaleString(
                        "en-GB",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </p>
                  </div>
                  <div className="p-5 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl border border-neutral-100 dark:border-neutral-700 transition-colors">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-2 transition-colors">
                      Return Date & Time
                    </p>
                    <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100 transition-colors">
                      {new Date(selectedBooking.endDateTime).toLocaleString(
                        "en-GB",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </p>
                  </div>
                </div>

                {selectedBooking.staffInitials && (
                  <div className="mb-8 p-5 bg-neutral-50/50 dark:bg-neutral-800/20 rounded-2xl border border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                    <span className="text-[10px] uppercase font-black tracking-widest text-neutral-400 dark:text-neutral-500">
                      Processed By Staff
                    </span>
                    <span className="font-extrabold text-neutral-900 dark:text-neutral-100 uppercase tracking-widest bg-white dark:bg-neutral-800 border border-neutral-100 dark:border-neutral-750 px-2.5 py-1 rounded-lg text-xs leading-none">
                      {selectedBooking.staffInitials}
                    </span>
                  </div>
                )}

                <div className="mb-8">
                  <div className="flex items-center justify-between mb-4 px-2">
                    <div className="flex items-center gap-4">
                      <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest transition-colors">
                        Items Reserved
                      </p>
                      {selectedBooking.status === "Pending" && (
                        <button
                          onClick={() => setIsModifyingItems(!isModifyingItems)}
                          className={cn(
                            "px-3 py-1 text-[8px] font-bold uppercase tracking-widest rounded-lg transition-all flex items-center gap-1.5 border",
                            isModifyingItems
                              ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-sm border-neutral-200 dark:border-neutral-700"
                              : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 border-transparent",
                          )}
                        >
                          <Edit2 className="w-2.5 h-2.5" />
                          {isModifyingItems ? "Finish Editing" : "Modify Items"}
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] font-bold px-3 py-1 bg-neutral-100 dark:bg-neutral-800 rounded-full text-neutral-600 dark:text-neutral-400 transition-colors">
                      {selectedBooking.items.length}{" "}
                      {selectedBooking.items.length === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {selectedBooking.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-800 rounded-2xl border border-neutral-100 dark:border-neutral-700 group/item transition-all hover:border-blue-200 dark:hover:border-blue-900"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-white dark:bg-neutral-900 flex items-center justify-center text-xs font-bold text-neutral-400 border border-neutral-200 dark:border-neutral-800 shadow-sm transition-colors">
                            {idx + 1}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100 transition-colors tracking-tight uppercase">
                              {item.name}
                            </p>
                            <p className="text-[10px] font-medium text-neutral-400">
                              {item.equipmentId}
                            </p>
                          </div>
                        </div>
                        {isModifyingItems && (
                          <button
                            onClick={() => {
                              if (
                                confirm(
                                  `Remove ${item.name} from this booking?`,
                                )
                              ) {
                                const updatedItems =
                                  selectedBooking.items.filter(
                                    (i: any) => i.id !== item.id,
                                  );
                                if (updatedItems.length === 0) {
                                  alert(
                                    "A booking must have at least one item. If you wish to cancel the booking, use the delete button instead.",
                                  );
                                  return;
                                }
                                const updatedBooking = {
                                  ...selectedBooking,
                                  items: updatedItems,
                                };

                                // Update global state
                                setMyBookings((prev: Booking[]) =>
                                  prev.map((b) =>
                                    b.id === selectedBooking.id
                                      ? updatedBooking
                                      : b,
                                  ),
                                );
                                setSelectedBooking(updatedBooking);

                                // Update equipment status
                                setAllEquipment((prev: Equipment[]) =>
                                  prev.map((e) =>
                                    e.id === item.id
                                      ? { ...e, status: "Available" }
                                      : e,
                                  ),
                                );
                              }
                            }}
                            className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition-colors"
                            title="Remove Item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}

                    {isModifyingItems && (
                      <div className="pt-4 mt-6 border-t border-neutral-100 dark:border-neutral-800">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="text-[9px] font-black uppercase tracking-widest text-neutral-400">
                            Add More Items
                          </h5>
                          <span className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest">
                            Available Gear Only
                          </span>
                        </div>
                        <div className="relative mb-3">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-neutral-400" />
                          <input
                            type="text"
                            placeholder="Select equipment to add..."
                            value={addItemSearch}
                            onChange={(e) => setAddItemSearch(e.target.value)}
                            className="w-full pl-8 pr-4 py-2 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-[10px] outline-none font-bold placeholder:text-neutral-300 transition-all focus:border-neutral-400"
                          />
                        </div>
                        <div className="max-h-48 overflow-y-auto space-y-1 rounded-xl p-1 bg-neutral-50/50 dark:bg-neutral-800/30 border border-neutral-100 dark:border-neutral-800 scrollbar-hide">
                          {allEquipment
                            .filter(
                              (e: Equipment) =>
                                e.status === "Available" &&
                                e.type !== "Rooms" &&
                                !selectedBooking.items.some(
                                  (si: any) => si.id === e.id,
                                ) &&
                                (e.name
                                  .toLowerCase()
                                  .includes(addItemSearch.toLowerCase()) ||
                                  e.equipmentId
                                    .toLowerCase()
                                    .includes(addItemSearch.toLowerCase())),
                            )
                            .slice(0, 15)
                            .map((e: Equipment) => (
                              <button
                                key={e.id}
                                onClick={() => {
                                  const updatedItems = [
                                    ...selectedBooking.items,
                                    {
                                      id: e.id,
                                      equipmentId: e.equipmentId,
                                      name: e.name,
                                    },
                                  ];
                                  const updatedBooking = {
                                    ...selectedBooking,
                                    items: updatedItems,
                                  };

                                  setMyBookings((prev: Booking[]) =>
                                    prev.map((b) =>
                                      b.id === selectedBooking.id
                                        ? updatedBooking
                                        : b,
                                    ),
                                  );
                                  setSelectedBooking(updatedBooking);
                                  setAllEquipment((prev: Equipment[]) =>
                                    prev.map((eq) =>
                                      eq.id === e.id
                                        ? { ...eq, status: "Unavailable" }
                                        : eq,
                                    ),
                                  );
                                }}
                                className="w-full flex items-center justify-between p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg group transition-colors"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-white dark:bg-neutral-800 rounded-lg flex items-center justify-center border border-neutral-100 dark:border-neutral-700 text-[10px] font-bold text-neutral-400">
                                    {e.equipmentId.slice(0, 3)}
                                  </div>
                                  <div className="text-left">
                                    <p className="text-[10px] font-bold text-neutral-900 dark:text-neutral-100">
                                      {e.name}
                                    </p>
                                    <p className="text-[8px] text-neutral-400 uppercase font-black tracking-widest">
                                      {e.equipmentId}
                                    </p>
                                  </div>
                                </div>
                                <Plus className="w-3 h-3 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </button>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {selectedBooking.status === "Rejected" && (
                  <div className="mb-4 p-5 bg-orange-50/40 dark:bg-orange-950/10 border border-orange-200 dark:border-orange-900/30 rounded-2xl transition-colors">
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg shrink-0 text-orange-600 dark:text-orange-400">
                        <AlertCircle className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[11px] text-orange-800 dark:text-orange-400 leading-relaxed font-bold">
                          Booking Rejected
                        </p>
                        <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed mt-1 font-semibold">
                          Rejection Reason:{" "}
                          <span className="font-bold text-neutral-900 dark:text-neutral-100 italic">
                            "
                            {selectedBooking.rejectionReason ||
                              "No reason provided."}
                            "
                          </span>
                        </p>
                        <p className="text-[10px] text-neutral-500 mt-2 font-medium">
                          Please modify your requests, contact the Media &
                          Journalism Department to clarify, or recreate the
                          booking with correct details.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {["Confirmed", "Pending", "Overdue", "Collected"].includes(
                  selectedBooking.status,
                ) && (
                  <div className="mb-4 p-5 bg-teal-50/40 dark:bg-teal-950/10 rounded-2xl border border-teal-100/50 dark:border-teal-900/20 transition-colors">
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-lg shrink-0 text-teal-600 dark:text-teal-400">
                        <FileDown className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[11px] text-teal-800 dark:text-teal-400 leading-relaxed font-bold">
                          Coursework Evidence PDF
                        </p>
                        <p className="text-[10px] text-teal-600/80 dark:text-teal-400/80 leading-relaxed mt-1">
                          Academic guidelines require submitting equipment
                          reservation proof. Download your Harlow College
                          Coursework Loan Certificate dynamically from this live
                          reservation.
                        </p>
                        <button
                          onClick={() =>
                            generateCourseworkPDF(
                              selectedBooking,
                              profile,
                              allProfiles,
                            )
                          }
                          className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-800 text-white font-extrabold uppercase tracking-widest text-[8px] rounded-lg shadow-sm transition-colors cursor-pointer"
                        >
                          <FileDown className="w-3 h-3" />
                          Download Coursework Certificate (PDF)
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-5 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900/20 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg shrink-0 transition-colors">
                      <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-[11px] text-blue-700 dark:text-blue-400 leading-relaxed font-semibold transition-colors">
                        Need to change something?
                      </p>
                      <p className="text-[10px] text-blue-600/80 dark:text-blue-400/80 leading-relaxed transition-colors mt-1">
                        Please contact the Media & Journalism Department to
                        modify or cancel confirmed bookings.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// --- STAFF VIEW ---

function StaffView({
  allProfiles,
  setAllProfiles,
  allEquipment,
  setAllEquipment,
  allBookings,
  setAllBookings,
  setNotifications,
  onResetData,
  onDeleteBooking,
  onCancelBooking,
  onUpdateStatus,
  onSaveSnapshot,
  onRestoreSnapshot,
  catalogMetadata,
  setCatalogMetadata,
  importCatalogPending,
  setImportCatalogPending,
  importUserListPending,
  setImportUserListPending,
}: any) {
  const [activeTab, setActiveTab] = useState<
    "list" | "calendar" | "approvals" | "inventory"
  >("list");
  const [staffBookingSubTab, setStaffBookingSubTab] = useState<
    "active" | "past"
  >("active");
  const [rejectingBooking, setRejectingBooking] = useState<Booking | null>(
    null,
  );
  const [confirmingBooking, setConfirmingBooking] = useState<Booking | null>(
    null,
  );
  const [rejectionStaffInitials, setRejectionStaffInitials] = useState("");
  const [confirmationStaffInitials, setConfirmationStaffInitials] =
    useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isModifyingItems, setIsModifyingItems] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [editingGroup, setEditingGroup] = useState<any | null>(null);

  // New Item State
  const [newItem, setNewItem] = useState({
    name: "",
    equipmentId: "",
    type: "Cameras" as EquipmentType,
    description: "",
    quantity: 1,
    imageUrl: "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showResetModal, setShowResetModal] = useState<
    false | "hard" | "cohort"
  >(false);
  const [resetPassword, setResetPassword] = useState("");

  // Custom Named Saves & Imports State
  const [namedCatalogs, setNamedCatalogs] = useState<any[]>(() => {
    return localStorageService.getNamedCatalogs();
  });
  const [newSaveName, setNewSaveName] = useState("");
  const [selectedBackupId, setSelectedBackupId] = useState("");

  // Custom Named User List Saves State
  const [namedUserLists, setNamedUserLists] = useState<any[]>(() => {
    return localStorageService.getNamedUserLists();
  });
  const [newUserListName, setNewUserListName] = useState("");
  const [selectedUserBackupId, setSelectedUserBackupId] = useState("");

  const handleCreateNamedSave = () => {
    const name = newSaveName.trim();
    if (!name) {
      alert("Please enter a name for your catalog save.");
      return;
    }
    const newSave = {
      id: Date.now().toString(),
      name: name,
      timestamp: new Date().toISOString(),
      equipment: allEquipment,
      metadata: catalogMetadata,
    };
    const updated = [newSave, ...namedCatalogs];
    setNamedCatalogs(updated);
    localStorageService.saveNamedCatalogs(updated);
    setNewSaveName("");
    alert(`Catalog backup named "${name}" created successfully.`);
  };

  const handleRestoreNamedSave = (backupId: string) => {
    const backup = namedCatalogs.find((b: any) => b.id === backupId);
    if (!backup) {
      alert("Selected catalog backup not found.");
      return;
    }
    if (
      confirm(
        `Are you sure you want to restore the backup "${backup.name}"? This will overwrite your current active catalog, including custom pictures and descriptions.`,
      )
    ) {
      const healedEquipment = backup.equipment.map((e: any) => {
        let updated = { ...e };
        if (!updated.allowedRoles || updated.allowedRoles.length === 0) {
          updated.allowedRoles = getDefaultAllowedRoles(
            updated.name,
            updated.type,
          );
        }
        return updated;
      });

      setAllEquipment(healedEquipment);
      setCatalogMetadata(backup.metadata);
      localStorageService.saveEquipment(healedEquipment);
      localStorageService.saveMetadata(backup.metadata);
      alert(
        `Active catalog successfully restored to the "${backup.name}" snapshot.`,
      );
    }
  };

  const handleDeleteNamedSave = (backupId: string) => {
    const backup = namedCatalogs.find((b: any) => b.id === backupId);
    if (!backup) return;
    if (
      confirm(
        `Are you sure you want to permanently delete the backup "${backup.name}"?`,
      )
    ) {
      const updated = namedCatalogs.filter((b: any) => b.id !== backupId);
      setNamedCatalogs(updated);
      localStorageService.saveNamedCatalogs(updated);
      if (selectedBackupId === backupId) {
        setSelectedBackupId("");
      }
    }
  };

  const handleExportCatalogJSON = () => {
    try {
      const backupData = {
        version: "1.0",
        backupName: `${newSaveName.trim() || "Harlow Catalog Backup"}`,
        createdAt: new Date().toISOString(),
        equipment: allEquipment,
        catalogMetadata: catalogMetadata,
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(backupData, null, 2),
      )}`;

      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", jsonString);
      const filename = `harlow_catalog_backup_${new Date().toISOString().slice(0, 10)}.json`;
      downloadAnchor.setAttribute("download", filename);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      alert(
        "Catalog file exported successfully! Save this file in your OneDrive/Google Drive so you have your pictures and descriptions safely stored offline.",
      );
    } catch (e) {
      alert("Failed to export catalog JSON file.");
    }
  };

  const handleImportCatalogJSON = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (!parsed || !Array.isArray(parsed.equipment)) {
          alert(
            "Error: The uploaded file is not a valid Harlow equipment catalog backup. It must contain an 'equipment' array.",
          );
          event.target.value = "";
          return;
        }

        const backupName = parsed.backupName || file.name.replace(".json", "");
        // Set pending import state instead of using blocking window.confirm inside iframe
        setImportCatalogPending({ parsed, backupName });
        event.target.value = "";
      } catch (err) {
        alert(
          "Failed to parse the selected file. Make sure it is a valid JSON catalog archive.",
        );
        event.target.value = "";
      }
    };
    fileReader.readAsText(file);
  };

  const handleConfirmImportCatalog = () => {
    if (!importCatalogPending) return;
    const { parsed, backupName } = importCatalogPending;

    const healedMetadata = parsed.catalogMetadata || parsed.metadata || {};

    const healedEquipment = parsed.equipment.map((eq: any) => {
      let updated = { ...eq };
      if (!updated.allowedRoles || updated.allowedRoles.length === 0) {
        updated.allowedRoles = getDefaultAllowedRoles(
          updated.name,
          updated.type,
        );
      }
      return updated;
    });

    setAllEquipment(healedEquipment);
    setCatalogMetadata(healedMetadata);
    localStorageService.saveEquipment(healedEquipment);
    localStorageService.saveMetadata(healedMetadata);
    localStorageService.saveSnapshot(healedEquipment, healedMetadata); // Protect master snapshot with newly imported assets

    // Also append to the named saves so it is stored in their on-screen list!
    const newSave = {
      id: Date.now().toString(),
      name: `Imported: ${backupName}`,
      timestamp: new Date().toISOString(),
      equipment: healedEquipment,
      metadata: healedMetadata,
    };
    const updated = [newSave, ...namedCatalogs];
    setNamedCatalogs(updated);
    localStorageService.saveNamedCatalogs(updated);

    setImportCatalogPending(null);
    alert(
      `Successfully imported and restored catalog to "${backupName}". The application will now reload to apply all imported assets.`,
    );
    window.location.reload();
  };

  const handleCreateUserListSave = () => {
    const name = newUserListName.trim();
    if (!name) {
      alert("Please enter a name for your user list backup.");
      return;
    }
    const newSave = {
      id: Date.now().toString(),
      name: name,
      timestamp: new Date().toISOString(),
      profiles: allProfiles,
      bookings: allBookings,
    };
    const updated = [newSave, ...namedUserLists];
    setNamedUserLists(updated);
    localStorageService.saveNamedUserLists(updated);
    setNewUserListName("");
    alert(
      `User list & booking history backup named "${name}" created successfully.`,
    );
  };

  const handleRestoreUserListSave = (backupId: string) => {
    const backup = namedUserLists.find((b: any) => b.id === backupId);
    if (!backup) {
      alert("Selected user list backup not found.");
      return;
    }
    if (
      confirm(
        `Are you sure you want to restore "${backup.name}"? This will overwrite all active user accounts, course enrollments, and complete booking histories.`,
      )
    ) {
      setAllProfiles(backup.profiles);
      setAllBookings(backup.bookings);
      localStorageService.saveAllProfiles(backup.profiles);
      localStorageService.saveBookings(backup.bookings);
      alert(
        `Successfully restored active users & booking histories to "${backup.name}".`,
      );
    }
  };

  const handleDeleteUserListSave = (backupId: string) => {
    const backup = namedUserLists.find((b: any) => b.id === backupId);
    if (!backup) return;
    if (
      confirm(
        `Are you sure you want to permanently delete the backup "${backup.name}"?`,
      )
    ) {
      const updated = namedUserLists.filter((b: any) => b.id !== backupId);
      setNamedUserLists(updated);
      localStorageService.saveNamedUserLists(updated);
      if (selectedUserBackupId === backupId) {
        setSelectedUserBackupId("");
      }
    }
  };

  const handleExportUserListJSON = () => {
    try {
      const backupData = {
        version: "1.0",
        backupName: `${newUserListName.trim() || "Harlow Users Backup"}`,
        createdAt: new Date().toISOString(),
        profiles: allProfiles,
        bookings: allBookings,
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(backupData, null, 2),
      )}`;

      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", jsonString);
      const filename = `harlow_users_backup_${new Date().toISOString().slice(0, 10)}.json`;
      downloadAnchor.setAttribute("download", filename);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      alert("User list & bookings file exported successfully!");
    } catch (e) {
      alert("Failed to export user list JSON file.");
    }
  };

  const handleImportUserListJSON = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (!parsed.profiles || !parsed.bookings) {
          alert(
            "Error: The uploaded file is not a valid Harlow user list backup.",
          );
          event.target.value = "";
          return;
        }

        const backupName = parsed.backupName || file.name.replace(".json", "");
        // Set pending import state instead of using blocking window.confirm inside iframe
        setImportUserListPending({ parsed, backupName });
        event.target.value = "";
      } catch (err) {
        alert("Failed to parse JSON file.");
        event.target.value = "";
      }
    };
    fileReader.readAsText(file);
  };

  const handleConfirmImportUserList = () => {
    if (!importUserListPending) return;
    const { parsed, backupName } = importUserListPending;

    setAllProfiles(parsed.profiles);
    setAllBookings(parsed.bookings);
    localStorageService.saveAllProfiles(parsed.profiles);
    localStorageService.saveBookings(parsed.bookings);

    const newSave = {
      id: Date.now().toString(),
      name: `Imported: ${backupName}`,
      timestamp: new Date().toISOString(),
      profiles: parsed.profiles,
      bookings: parsed.bookings,
    };
    const updated = [newSave, ...namedUserLists];
    setNamedUserLists(updated);
    localStorageService.saveNamedUserLists(updated);

    setImportUserListPending(null);
    alert(
      `Successfully imported and restored active users & booking histories.`,
    );
  };

  const [staffSearchQuery, setStaffSearchQuery] = useState("");
  const [staffSelectedCategory, setStaffSelectedCategory] = useState<
    string | null
  >(null);
  const [addItemSearch, setAddItemSearch] = useState("");

  const bookedItemIds = useMemo(() => {
    const activeStates = ["Pending", "Confirmed", "Overdue", "Collected"];
    const active = allBookings.filter((b: any) =>
      activeStates.includes(b.status),
    );
    return new Set(active.flatMap((b: any) => b.items.map((i: any) => i.id)));
  }, [allBookings]);

  const groupedEquipment = useMemo(() => {
    // If the catalog is empty (e.g. after a hard reset), return empty list immediately to remove all items.
    if (!allEquipment || allEquipment.length === 0) {
      return [];
    }
    // Group equipment by name
    const groups: Record<
      string,
      {
        name: string;
        type: EquipmentType;
        description?: string;
        imageUrl?: string;
        items: Equipment[];
        prefix: string;
      }
    > = {};

    allEquipment.forEach((item: Equipment) => {
      // Robust type handling during grouping
      const normalizedType = TYPE_MIGRATION_MAP[item.type as any] || item.type;
      const key = `${item.name}-${normalizedType}`;

      if (!groups[key]) {
        const prefixMatch = item.equipmentId.match(/^([A-Z]+)/i);
        const prefix = prefixMatch
          ? prefixMatch[1]
          : item.equipmentId.split("-")[0];

        // Look up metadata from our central record
        const meta = catalogMetadata[key] || {};

        groups[key] = {
          name: item.name,
          type: normalizedType,
          description: meta.description || item.description,
          imageUrl: meta.imageUrl,
          items: [],
          prefix: prefix,
        };
      } else {
        if (!groups[key].description && item.description) {
          groups[key].description = item.description;
        }
      }
      groups[key].items.push(item);
    });

    // Add empty groups from metadata
    Object.keys(catalogMetadata).forEach((key) => {
      if (!groups[key]) {
        const parts = key.split("-");
        const type = parts.pop() as EquipmentType;
        const normalizedType = TYPE_MIGRATION_MAP[type as any] || type;
        const name = parts.join("-");

        groups[key] = {
          name: name,
          type: normalizedType,
          description: catalogMetadata[key].description,
          imageUrl: catalogMetadata[key].imageUrl,
          items: [],
          prefix: name.substring(0, 3).toUpperCase(),
        };
      }
    });

    // CRITICAL: Ensure items from RAW_INVENTORY that reached zero units also appear in "Zero Unit Groups"
    // even if metadata hasn't been set yet (to prevent "losing" items like Autocue)
    RAW_INVENTORY.forEach((item) => {
      const normalizedType = TYPE_MIGRATION_MAP[item.type as any] || item.type;
      const key = `${item.name}-${normalizedType}`;
      if (!groups[key]) {
        const meta = catalogMetadata[key] || {};
        groups[key] = {
          name: item.name,
          type: normalizedType as EquipmentType,
          description: meta.description || "",
          imageUrl: meta.imageUrl,
          items: [],
          prefix: item.prefix,
        };
      }
    });

    return Object.values(groups).sort((a, b) => a.name.localeCompare(b.name));
  }, [allEquipment, catalogMetadata]);

  const filteredStaffEquipment = useMemo(() => {
    return groupedEquipment.filter((group) => {
      const matchesSearch = group.name
        .toLowerCase()
        .includes(staffSearchQuery.toLowerCase());
      const matchesCategory =
        !staffSelectedCategory || group.type === staffSelectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [groupedEquipment, staffSearchQuery, staffSelectedCategory]);

  const activeAndPendingBookings = useMemo(() => {
    return allBookings.filter((b: any) =>
      ["Pending", "Confirmed", "Overdue"].includes(b.status),
    );
  }, [allBookings]);

  const pastAndReturnedBookings = useMemo(() => {
    return allBookings.filter((b: any) =>
      ["Returned", "Cancelled", "Rejected"].includes(b.status),
    );
  }, [allBookings]);

  const filteredBookingsForSubTab = useMemo(() => {
    return staffBookingSubTab === "active"
      ? activeAndPendingBookings
      : pastAndReturnedBookings;
  }, [staffBookingSubTab, activeAndPendingBookings, pastAndReturnedBookings]);

  const handleUpdateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGroup) return;

    try {
      const oldKey = `${editingGroup.originalName}-${editingGroup.originalType}`;
      const newKey = `${editingGroup.name}-${editingGroup.type}`;

      // Update central metadata
      setCatalogMetadata((prev: any) => {
        const next = { ...prev };
        if (oldKey !== newKey) {
          delete next[oldKey];
        }
        next[newKey] = {
          description: editingGroup.description,
          imageUrl: editingGroup.imageUrl,
        };
        localStorageService.saveMetadata(next);
        return next;
      });

      const now = new Date().toISOString();
      // Map editingGroup items to have updated name, type, and description
      const updatedGroupItems = editingGroup.items.map((i: any) => ({
        ...i,
        name: editingGroup.name,
        type: editingGroup.type,
        description: editingGroup.description || i.description,
        updatedAt: now,
      }));

      // In allEquipment, remove historical/old items of this group, and insert the updatedGroupItems
      const filteredOtherEquipment = allEquipment.filter(
        (item: any) =>
          !(
            item.name === editingGroup.originalName &&
            item.type === editingGroup.originalType
          ),
      );

      const finalInventory = [...filteredOtherEquipment, ...updatedGroupItems];
      setAllEquipment(finalInventory);

      // Persist equipment list to localStorage
      localStorageService.saveEquipment(finalInventory);

      setEditingGroup(null);
      alert("Changes applied to group and all its items.");
    } catch (err) {
      alert("Failed to update group.");
    }
  };

  const [userSortField, setUserSortField] = useState<"name" | "email">("name");
  const [userSortOrder, setUserSortOrder] = useState<"asc" | "desc">("asc");
  const [groupUsersByCourse, setGroupUsersByCourse] = useState(false);

  // Optimized stats calculation
  const stats = useMemo(
    () => ({
      total: allBookings.length,
      pending: allBookings.filter((b: any) => b.status === "Pending").length,
      confirmed: allBookings.filter((b: any) => b.status === "Confirmed")
        .length,
      overdue: allBookings.filter((b: any) => b.status === "Overdue").length,
      pendingUsers: allProfiles.filter(
        (p) => p.role === "Student" && p.approvalStatus === "Pending",
      ).length,
    }),
    [allBookings, allProfiles],
  );

  const handleUpdateStatus = (
    booking: Booking,
    status: BookingStatus,
    reason?: string,
    initials?: string,
  ) => {
    onUpdateStatus(booking, status, reason, initials);
    setRejectingBooking(null);
    setRejectionReason("");
    setRejectionStaffInitials("");
    setConfirmingBooking(null);
    setConfirmationStaffInitials("");
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    if (!newItem.name.trim()) {
      setFormError("Item name is required");
      return;
    }
    if (!newItem.equipmentId.trim()) {
      setFormError("Identifier is required (e.g. CAM01)");
      return;
    }
    if (newItem.quantity < 1) {
      setFormError("Quantity must be at least 1");
      return;
    }

    // Check for duplicates
    const isDuplicate = allEquipment.some(
      (e: any) =>
        e.equipmentId.toLowerCase() === newItem.equipmentId.toLowerCase(),
    );
    if (isDuplicate) {
      setFormError(
        `Product ID "${newItem.equipmentId}" already exists in the catalog.`,
      );
      return;
    }

    const itemsToAdd: Equipment[] = [];
    const now = new Date().toISOString();
    for (let i = 0; i < newItem.quantity; i++) {
      const idSuffix = newItem.quantity > 1 ? `-${i + 1}` : "";
      itemsToAdd.push({
        id: `${newItem.equipmentId}-${Date.now()}-${i}`,
        equipmentId:
          newItem.quantity > 1
            ? `${newItem.equipmentId}${idSuffix}`
            : newItem.equipmentId,
        name: newItem.name,
        type: newItem.type,
        description: newItem.description,
        status: "Available",
        createdAt: now,
        updatedAt: now,
      });
    }

    // Store metadata separately
    const key = `${newItem.name}-${newItem.type}`;
    setCatalogMetadata((prev: any) => {
      const next = {
        ...prev,
        [key]: {
          description: newItem.description,
          imageUrl: newItem.imageUrl,
        },
      };
      localStorageService.saveMetadata(next);
      return next;
    });

    const updatedEquipment = [...allEquipment, ...itemsToAdd];
    setAllEquipment(updatedEquipment);

    setIsAddingItem(false);
    setNewItem({
      name: "",
      equipmentId: "",
      type: "Cameras",
      description: "",
      quantity: 1,
      imageUrl: "",
    });
    alert(`Successfully added ${newItem.quantity} item(s) to the catalog.`);
  };

  const handleApproveUser = (profile: UserProfile) => {
    const updatedProfiles = allProfiles.map((p) =>
      p.email === profile.email
        ? { ...p, approvalStatus: "Approved" as const }
        : p,
    );
    setAllProfiles(updatedProfiles);
    localStorageService.saveAllProfiles(updatedProfiles);
    alert(`Approved ${profile.displayName}`);
  };

  const handleRejectUser = (profile: UserProfile) => {
    const updatedProfiles = allProfiles.map((p) =>
      p.email === profile.email
        ? { ...p, approvalStatus: "Rejected" as const }
        : p,
    );
    setAllProfiles(updatedProfiles);
    localStorageService.saveAllProfiles(updatedProfiles);
    alert(`Rejected ${profile.displayName}`);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetPassword !== "harlow2024") {
      alert("Invalid admin password.");
      return;
    }

    if (showResetModal === "hard") {
      onResetData(resetPassword);
      localStorage.clear();
      localStorage.setItem("harlow_equipment", JSON.stringify([]));
      localStorage.setItem("harlow_catalog_metadata", JSON.stringify({}));
      window.location.reload();
    } else if (showResetModal === "cohort") {
      // New Cohort: Clear bookings and student profiles, keep equipment
      localStorage.setItem("harlow_bookings", JSON.stringify([]));
      localStorage.setItem(
        "harlow_profiles",
        JSON.stringify(allProfiles.filter((p) => p.role === "Staff")),
      );
      localStorage.removeItem("harlow_user");
      localStorage.removeItem("harlow_profile");
      localStorage.setItem("harlow_notifications", JSON.stringify([]));
      alert("Cohort reset complete. Bookings and student records cleared.");
      window.location.reload();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Staff Dashboard
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-xs mt-0.5">
            Centralized control for all media department assets.
          </p>
        </div>
        <div className="grid grid-cols-2 md:flex bg-neutral-100/50 dark:bg-neutral-800/50 p-1.5 rounded-[2rem] md:rounded-xl w-full md:w-auto transition-colors">
          <button
            onClick={() => setActiveTab("list")}
            className={cn(
              "px-4 py-3 md:py-2 text-[10px] md:text-[10px] font-bold uppercase tracking-widest rounded-2xl md:rounded-lg transition-all",
              activeTab === "list"
                ? "bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm"
                : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300",
            )}
          >
            Bookings
          </button>
          <button
            onClick={() => setActiveTab("approvals")}
            className={cn(
              "px-4 py-3 md:py-2 text-[10px] md:text-[10px] font-bold uppercase tracking-widest rounded-2xl md:rounded-lg transition-all relative",
              activeTab === "approvals"
                ? "bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm"
                : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300",
            )}
          >
            Users
            {stats.pendingUsers > 0 && (
              <span className="absolute top-1 right-1 md:-top-1 md:-right-1 w-4 h-4 bg-amber-500 text-white text-[8px] flex items-center justify-center rounded-full border-2 border-white dark:border-neutral-700">
                {stats.pendingUsers}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("calendar")}
            className={cn(
              "px-4 py-3 md:py-2 text-[10px] md:text-[10px] font-bold uppercase tracking-widest rounded-2xl md:rounded-lg transition-all",
              activeTab === "calendar"
                ? "bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm"
                : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300",
            )}
          >
            Calendar
          </button>
          <button
            onClick={() => setActiveTab("inventory")}
            className={cn(
              "px-4 py-3 md:py-2 text-[10px] md:text-[10px] font-bold uppercase tracking-widest rounded-2xl md:rounded-lg transition-all",
              activeTab === "inventory"
                ? "bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm"
                : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300",
            )}
          >
            Inventory
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Requests",
            value: stats.total,
            color: "text-neutral-900 dark:text-neutral-100",
            bg: "bg-neutral-50 dark:bg-neutral-800",
          },
          {
            label: "Pending Bookings",
            value: stats.pending,
            color: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-50 dark:bg-amber-900/10",
          },
          {
            label: "Confirmed",
            value: stats.confirmed,
            color: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-50 dark:bg-emerald-900/10",
          },
          {
            label: "Overdue",
            value: stats.overdue,
            color: "text-red-600 dark:text-red-400",
            bg: "bg-red-50 dark:bg-red-900/10",
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className={cn(
              "p-6 rounded-3xl border border-card-border transition-colors",
              item.bg,
            )}
          >
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 dark:text-neutral-500 mb-2">
              {item.label}
            </p>
            <p className={cn("text-3xl font-black tabular-nums", item.color)}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {activeTab === "approvals" ? (
        <div className="space-y-8">
          {/* Pending Table */}
          <div className="card overflow-hidden">
            <header className="px-8 py-6 border-b border-card-border bg-amber-50/30 dark:bg-amber-900/10">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-neutral-900 dark:text-neutral-100">
                    Pending Registrations
                  </h3>
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 font-bold uppercase mt-1">
                    Review and approve access for students.
                  </p>
                </div>
                <div className="px-3 py-1 bg-amber-500 text-white text-[10px] font-black rounded-lg">
                  {
                    allProfiles.filter(
                      (p) =>
                        p.role === "Student" && p.approvalStatus === "Pending",
                    ).length
                  }{" "}
                  PENDING
                </div>
              </div>
            </header>
            <table className="w-full text-left">
              <thead>
                <tr className="bg-neutral-50 dark:bg-neutral-800 border-b border-card-border">
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Student Name
                  </th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Identifier
                  </th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Status
                  </th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 text-right">
                    Approval Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {allProfiles.filter(
                  (p) => p.role === "Student" && p.approvalStatus === "Pending",
                ).length > 0 ? (
                  allProfiles
                    .filter(
                      (p) =>
                        p.role === "Student" && p.approvalStatus === "Pending",
                    )
                    .map((p) => (
                      <tr
                        key={p.email}
                        className="hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors text-xs font-medium"
                      >
                        <td className="px-6 py-4">
                          <p className="font-bold text-neutral-900 dark:text-neutral-100">
                            {p.displayName}
                          </p>
                          <p className="text-[9px] text-teal-600 dark:text-teal-400 font-black uppercase tracking-widest">
                            {p.course || "No Course"}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-neutral-400 dark:text-neutral-500 font-mono text-[10px]">
                            {p.email}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-amber-50 text-amber-600">
                            Pending
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleApproveUser(p)}
                              className="px-3 py-1.5 bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 dark:shadow-none"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectUser(p)}
                              className="px-3 py-1.5 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 transition-all border border-red-100 dark:border-red-900/30"
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-20 text-center text-muted-foreground"
                    >
                      <Users className="w-10 h-10 mx-auto mb-4 opacity-10" />
                      <p className="text-sm uppercase font-bold tracking-widest text-neutral-300">
                        No pending registrations
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Approved Table */}
          <div className="card overflow-hidden">
            <header className="px-8 py-6 border-b border-card-border bg-emerald-50/30 dark:bg-emerald-900/10 transition-colors">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-neutral-900 dark:text-neutral-100">
                      Approved Students
                    </h3>
                    <p className="text-[10px] text-neutral-400 dark:text-neutral-500 font-bold uppercase mt-1">
                      Students with active access to the system.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setShowResetModal("cohort")}
                      className="flex items-center gap-2 px-3 py-1.5 bg-amber-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-amber-700 transition-all shadow-sm"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Start New Cohort
                    </button>
                    <button
                      onClick={() => {
                        if (userSortField === "name")
                          setUserSortOrder(
                            userSortOrder === "asc" ? "desc" : "asc",
                          );
                        else {
                          setUserSortField("name");
                          setUserSortOrder("asc");
                        }
                      }}
                      className="px-3 py-1.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-[9px] font-black uppercase tracking-widest hover:border-neutral-900 dark:hover:border-neutral-100 transition-all flex items-center gap-2 text-neutral-900 dark:text-neutral-100"
                    >
                      Sort Name{" "}
                      {userSortField === "name" &&
                        (userSortOrder === "asc" ? "↑" : "↓")}
                    </button>
                  </div>
                </div>
              </div>
            </header>
            <table className="w-full text-left">
              <thead>
                <tr className="bg-neutral-50 dark:bg-neutral-800 border-b border-card-border">
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 w-1/3">
                    Student Details
                  </th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 w-1/4">
                    Booking History
                  </th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 w-1/4">
                    Student Reliability
                  </th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 text-right w-1/6">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {(() => {
                  let students = allProfiles.filter(
                    (p) =>
                      p.role === "Student" && p.approvalStatus === "Approved",
                  );

                  // Default sort: Group by course, then sort by surname
                  const getSurname = (fullName: string) => {
                    const parts = fullName.trim().split(" ");
                    return parts.length > 1
                      ? parts[parts.length - 1]
                      : fullName;
                  };

                  const groupedByCourse: { [key: string]: UserProfile[] } = {};
                  students.forEach((s) => {
                    const c = s.course || "Other";
                    if (!groupedByCourse[c]) groupedByCourse[c] = [];
                    groupedByCourse[c].push(s);
                  });

                  // Sort courses alphabetically
                  const courses = Object.keys(groupedByCourse).sort();

                  return courses.map((course) => {
                    const members = groupedByCourse[course];
                    // Sort members by surname within the course
                    members.sort((a, b) =>
                      getSurname(a.displayName).localeCompare(
                        getSurname(b.displayName),
                      ),
                    );

                    return (
                      <React.Fragment key={course}>
                        <tr className="bg-neutral-50/50 dark:bg-neutral-800/30">
                          <td
                            colSpan={4}
                            className="px-6 py-2 text-[9px] font-black text-teal-600 dark:text-teal-400 uppercase tracking-[0.2em] border-y border-neutral-100 dark:border-neutral-800"
                          >
                            {course} ({members.length})
                          </td>
                        </tr>
                        {members.map((p) => {
                          const studentBookings = allBookings.filter(
                            (b) =>
                              b.userEmail?.toLowerCase() ===
                              p.email.toLowerCase(),
                          );
                          const totalBookingsCount = studentBookings.length;
                          const activeBookingsCount = studentBookings.filter(
                            (b) =>
                              b.status === "Confirmed" ||
                              b.status === "Overdue",
                          ).length;

                          // Compute reliability
                          const relevantBookings = studentBookings.filter((b) =>
                            ["Confirmed", "Overdue", "Returned"].includes(
                              b.status,
                            ),
                          );
                          let reliabilityText = "100%";
                          let reliabilityNum = 100;
                          if (relevantBookings.length > 0) {
                            const halfHourInMs = 30 * 60 * 1000;
                            const now = Date.now();
                            const onTimeCount = relevantBookings.filter((b) => {
                              if (b.status === "Returned") {
                                if (b.returnedAt) {
                                  const returnDelay =
                                    new Date(b.returnedAt).getTime() -
                                    new Date(b.endDateTime).getTime();
                                  return returnDelay <= halfHourInMs;
                                }
                                return !b.wasOverdue;
                              } else {
                                const currentDelay =
                                  now - new Date(b.endDateTime).getTime();
                                return currentDelay <= halfHourInMs;
                              }
                            }).length;
                            reliabilityNum = Math.round(
                              (onTimeCount / relevantBookings.length) * 100,
                            );
                            reliabilityText = `${reliabilityNum}%`;
                          }

                          return (
                            <tr
                              key={p.email}
                              className="hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors text-xs font-medium"
                            >
                              <td className="px-6 py-4">
                                <p className="font-bold text-neutral-900 dark:text-neutral-100">
                                  {p.displayName}
                                </p>
                                <p className="text-neutral-400 dark:text-neutral-500 font-mono text-[9px]">
                                  {p.email}
                                </p>
                              </td>
                              <td className="px-6 py-4">
                                <p className="text-neutral-700 dark:text-neutral-300 font-semibold">
                                  {totalBookingsCount} bookings total
                                </p>
                                {activeBookingsCount > 0 && (
                                  <p className="text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider mt-0.5">
                                    {activeBookingsCount} Active Loan(s)
                                  </p>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                <span
                                  className={cn(
                                    "status-pill inline-flex items-center gap-1.5 font-black text-[10px]",
                                    reliabilityNum >= 90
                                      ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-750 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30"
                                      : reliabilityNum >= 75
                                        ? "bg-amber-50 dark:bg-amber-950/20 text-amber-750 dark:text-amber-400 border-amber-100 dark:border-amber-900/30"
                                        : "bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-100 dark:border-red-900/30 animate-pulse",
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "w-1.5 h-1.5 rounded-full",
                                      reliabilityNum >= 90
                                        ? "bg-emerald-500"
                                        : reliabilityNum >= 75
                                          ? "bg-amber-500"
                                          : "bg-red-500",
                                    )}
                                  />
                                  {reliabilityText} Reliable
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button
                                  onClick={() => handleRejectUser(p)}
                                  className="px-3 py-1.5 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-all border border-red-100 dark:border-red-900/50"
                                >
                                  Revoke Access
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>

          {/* User Database & Booking Backup Center */}
          <div className="card p-8 bg-white dark:bg-neutral-900 border border-card-border rounded-3xl shadow-sm transition-colors mt-8">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 mb-2">
              User & Booking Backup Center
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-450 mb-6 font-sans">
              Create offline backup files and local rollback points for all
              registered user accounts, course enrollments, active loans, and
              complete student booking histories.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              {/* Left Column: Create Named Backup */}
              <div className="space-y-4">
                <div className="section-title text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 border-b border-card-border pb-2">
                  Create New Save
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase mb-1.5 ml-1">
                      Backup Name
                    </label>
                    <input
                      type="text"
                      className="w-full bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl py-3 px-4 text-xs focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400"
                      placeholder="e.g. End of Autumn Term 2026"
                      value={newUserListName}
                      onChange={(e) => setNewUserListName(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={handleCreateUserListSave}
                      className="px-4 py-2.5 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow shadow-indigo-200/50 dark:shadow-none flex items-center gap-1.5 active:scale-[0.98]"
                    >
                      <Plus className="w-3.5 h-3.5" /> Save to System
                    </button>
                    <button
                      onClick={handleExportUserListJSON}
                      className="px-4 py-2.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-black uppercase tracking-widest rounded-xl hover:border-neutral-900 dark:hover:border-neutral-455 transition-all flex items-center gap-1.5 active:scale-[0.98]"
                    >
                      <Download className="w-3.5 h-3.5" /> Export .JSON
                    </button>

                    <label className="px-4 py-2.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-black uppercase tracking-widest rounded-xl hover:border-neutral-900 dark:hover:border-neutral-455 transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98]">
                      <Upload className="w-3.5 h-3.5" /> Import JSON
                      <input
                        type="file"
                        accept=".json"
                        className="hidden"
                        onChange={handleImportUserListJSON}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Right Column: Restore rollback saves */}
              <div className="space-y-4">
                <div className="section-title text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 border-b border-card-border pb-2">
                  Rollback Point Archives
                </div>
                {namedUserLists.length === 0 ? (
                  <div className="py-8 text-center border-2 border-dashed border-neutral-100 dark:border-neutral-800/80 rounded-2xl bg-neutral-50/20 dark:bg-neutral-900/10">
                    <History className="w-7 h-7 text-neutral-300 dark:text-neutral-700 mx-auto mb-2" />
                    <p className="text-[10px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                      No user database saves found
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[12.5rem] overflow-y-auto pr-2">
                    {namedUserLists.map((backup: any) => (
                      <div
                        key={backup.id}
                        className={cn(
                          "p-3 rounded-xl border flex items-center justify-between transition-colors",
                          selectedUserBackupId === backup.id
                            ? "border-indigo-500 bg-indigo-500/5"
                            : "border-card-border bg-neutral-50/10 dark:bg-neutral-900/10 hover:border-neutral-300 dark:hover:border-neutral-700",
                        )}
                      >
                        <div className="space-y-1">
                          <p className="font-bold text-xs text-neutral-900 dark:text-neutral-100">
                            {backup.name}
                          </p>
                          <p className="text-[9px] text-neutral-400 dark:text-neutral-500 font-mono">
                            {new Date(backup.timestamp).toLocaleString()} •{" "}
                            {backup.profiles?.length || 0} users •{" "}
                            {backup.bookings?.length || 0} history records
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleRestoreUserListSave(backup.id)}
                            className="px-2.5 py-1.5 bg-indigo-50 dark:bg-indigo-950/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-[9px] font-black uppercase tracking-wider rounded-lg transition-all"
                          >
                            Restore
                          </button>
                          <button
                            onClick={() => handleDeleteUserListSave(backup.id)}
                            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-neutral-400 hover:text-red-500 dark:text-neutral-500 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === "inventory" ? (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-neutral-900 p-6 rounded-3xl border border-card-border shadow-sm transition-colors">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 dark:text-neutral-500" />
              <input
                type="text"
                value={staffSearchQuery}
                onChange={(e) => setStaffSearchQuery(e.target.value)}
                placeholder="Search inventory..."
                className="w-full pl-11 pr-4 py-3 bg-neutral-50 dark:bg-neutral-800 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-neutral-900/5 dark:focus:ring-white/5 transition-all font-sans text-neutral-900 dark:text-neutral-100"
              />
            </div>
            <div className="flex flex-wrap gap-2 pb-2 md:pb-0 w-full md:w-auto">
              <button
                onClick={() => setStaffSelectedCategory(null)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shrink-0",
                  !staffSelectedCategory
                    ? "bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-lg"
                    : "bg-white dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-100",
                )}
              >
                All
              </button>
              {[
                "Audio",
                "Cameras",
                "Lighting",
                "Tripods",
                "Others",
                "Rooms",
              ].map((category) => (
                <button
                  key={category}
                  onClick={() => setStaffSelectedCategory(category)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shrink-0",
                    staffSelectedCategory === category
                      ? "bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-lg"
                      : "bg-white dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-100",
                  )}
                >
                  {category}
                </button>
              ))}
            </div>
            <button
              onClick={() => setIsAddingItem(true)}
              className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-neutral-800 dark:hover:bg-emerald-700 transition-all shadow-lg shadow-neutral-200 dark:shadow-none shrink-0"
            >
              <PackagePlus className="w-4 h-4" />
              Add New Model
            </button>
          </div>

          <div className="space-y-8">
            <div className="card overflow-hidden">
              <div className="px-6 py-4 border-b border-card-border bg-neutral-50/30 dark:bg-neutral-800/30">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500">
                  Active Inventory
                </h4>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-neutral-50 dark:bg-neutral-800/50 border-b border-card-border transition-colors">
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 italic">
                      Group Info
                    </th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      Qty
                    </th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {filteredStaffEquipment.filter(
                    (g) =>
                      g.items.length > 0 &&
                      !g.items.every(
                        (i) =>
                          i.status === "Unavailable" &&
                          !bookedItemIds.has(i.id),
                      ),
                  ).length > 0 ? (
                    filteredStaffEquipment
                      .filter(
                        (g) =>
                          g.items.length > 0 &&
                          !g.items.every(
                            (i) =>
                              i.status === "Unavailable" &&
                              !bookedItemIds.has(i.id),
                          ),
                      )
                      .map((group) => {
                        const availableCount = group.items.filter(
                          (i) => i.status === "Available",
                        ).length;
                        return (
                          <tr
                            key={`${group.name}-${group.type}`}
                            className="hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors text-xs font-medium"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center overflow-hidden border border-neutral-100 dark:border-neutral-700 flex-shrink-0">
                                    {group.imageUrl ? (
                                      <img
                                        src={group.imageUrl}
                                        alt=""
                                        className="w-full h-full object-cover"
                                        referrerPolicy="no-referrer"
                                      />
                                    ) : (
                                      <Package className="w-5 h-5 text-neutral-300 dark:text-neutral-600" />
                                    )}
                                  </div>
                                  <div className="flex flex-col animate-fade-in">
                                    <p className="font-bold text-neutral-900 dark:text-neutral-100">
                                      {group.name}
                                    </p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className="text-[9px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500 bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded-md transition-colors">
                                        {group.type}
                                      </span>
                                      <span className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500 font-bold">
                                        Ref: {group.prefix}*
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <button
                                  onClick={() =>
                                    setEditingGroup({
                                      ...group,
                                      originalName: group.name,
                                      originalType: group.type,
                                      originalPrefix: group.prefix,
                                      quantity: group.items.length,
                                    })
                                  }
                                  className="md:hidden p-2 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                                  title="Edit Details"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-black text-neutral-900 dark:text-neutral-100 tabular-nums">
                                    {group.items.length}
                                  </span>
                                  <span className="text-[8px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500 font-mono">
                                    In Stock
                                  </span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center gap-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold uppercase">
                                      {availableCount}
                                    </span>
                                  </div>
                                  {group.items.filter(
                                    (i) => i.status === "Maintenance",
                                  ).length > 0 && (
                                    <div className="flex items-center gap-1">
                                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                      <span className="text-[9px] text-amber-600 dark:text-amber-400 font-bold uppercase">
                                        {
                                          group.items.filter(
                                            (i) => i.status === "Maintenance",
                                          ).length
                                        }
                                      </span>
                                    </div>
                                  )}
                                  {group.items.filter(
                                    (i) => i.status === "Unavailable",
                                  ).length > 0 && (
                                    <div className="flex items-center gap-1">
                                      <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                                      <span className="text-[9px] text-red-500 dark:text-red-400 font-bold uppercase">
                                        {
                                          group.items.filter(
                                            (i) => i.status === "Unavailable",
                                          ).length
                                        }
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() =>
                                    setEditingGroup({
                                      ...group,
                                      originalName: group.name,
                                      originalType: group.type,
                                      originalPrefix: group.prefix,
                                      quantity: group.items.length,
                                    })
                                  }
                                  className="p-2 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                                  title="Edit Details"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                  ) : (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-6 py-20 text-center text-neutral-400 dark:text-neutral-600 italic transition-colors"
                      >
                        {staffSearchQuery
                          ? `No active items found matching "${staffSearchQuery}"`
                          : "No active equipment."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="card overflow-hidden border-dashed">
              <div className="px-6 py-4 border-b border-card-border bg-neutral-50/30 dark:bg-neutral-800/30 transition-colors">
                <div className="flex items-center gap-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500">
                    Zero Unit Groups
                  </h4>
                  <span className="text-[8px] font-bold text-neutral-300 dark:text-neutral-600 uppercase transition-colors">
                    Hidden from Catalog
                  </span>
                </div>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-neutral-50 dark:bg-neutral-800/50 border-b border-card-border transition-colors">
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 italic">
                      Group Info
                    </th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 text-right">
                      Management
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {filteredStaffEquipment.filter(
                    (g) =>
                      g.items.length === 0 ||
                      g.items.every(
                        (i) =>
                          i.status === "Unavailable" &&
                          !bookedItemIds.has(i.id),
                      ),
                  ).length > 0 ? (
                    filteredStaffEquipment
                      .filter(
                        (g) =>
                          g.items.length === 0 ||
                          g.items.every(
                            (i) =>
                              i.status === "Unavailable" &&
                              !bookedItemIds.has(i.id),
                          ),
                      )
                      .map((group) => (
                        <tr
                          key={`${group.name}-${group.type}`}
                          className="hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors text-xs font-medium bg-neutral-50/20 dark:bg-neutral-800/10"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-between gap-4">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center overflow-hidden border border-neutral-100 dark:border-neutral-700 flex-shrink-0">
                                  {group.imageUrl ? (
                                    <img
                                      src={group.imageUrl}
                                      alt=""
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                  ) : (
                                    <Package className="w-5 h-5 text-neutral-300 dark:text-neutral-600" />
                                  )}
                                </div>
                                <div className="flex flex-col animate-fade-in">
                                  <p className="font-bold text-neutral-900 dark:text-neutral-100">
                                    {group.name}
                                  </p>
                                  <p className="text-[9px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500">
                                    {group.type}
                                  </p>
                                </div>
                              </div>
                              <button
                                onClick={() =>
                                  setEditingGroup({
                                    ...group,
                                    originalName: group.name,
                                    originalType: group.type,
                                    originalPrefix: group.prefix,
                                    quantity: group.items.length,
                                  })
                                }
                                className="md:hidden p-2 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                                title="Edit Details"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() =>
                                  setEditingGroup({
                                    ...group,
                                    originalName: group.name,
                                    originalType: group.type,
                                    originalPrefix: group.prefix,
                                    quantity: group.items.length,
                                  })
                                }
                                className="px-3 py-1.5 bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-all border border-neutral-200 dark:border-neutral-700"
                              >
                                Restore Units
                              </button>
                              <button
                                onClick={() => {
                                  if (
                                    confirm(
                                      `Permanently delete group "${group.name}"? This will remove all associated metadata.`,
                                    )
                                  ) {
                                    // Since items are 0, we just need to remove the metadata entry which triggers group presence
                                    setCatalogMetadata((prev: any) => {
                                      const next = { ...prev };
                                      delete next[
                                        `${group.name}-${group.type}`
                                      ];
                                      return next;
                                    });
                                  }
                                }}
                                className="p-2 text-neutral-300 hover:text-red-600 transition-colors"
                                title="Delete Group"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td
                        colSpan={2}
                        className="px-6 py-12 text-center text-neutral-300 italic text-[10px]"
                      >
                        {staffSearchQuery
                          ? `No empty groups matching "${staffSearchQuery}"`
                          : "No groups have zero units."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === "list" ? (
        <div className="card overflow-hidden">
          <div className="flex border-b border-card-border bg-neutral-100/30 dark:bg-neutral-800/10 p-2 gap-2">
            <button
              onClick={() => setStaffBookingSubTab("active")}
              className={cn(
                "px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all",
                staffBookingSubTab === "active"
                  ? "bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-sm"
                  : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 hover:bg-neutral-100/50 dark:hover:bg-neutral-800/50",
              )}
            >
              Active & Pending ({activeAndPendingBookings.length})
            </button>
            <button
              onClick={() => setStaffBookingSubTab("past")}
              className={cn(
                "px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all",
                staffBookingSubTab === "past"
                  ? "bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-sm"
                  : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 hover:bg-neutral-100/50 dark:hover:bg-neutral-800/50",
              )}
            >
              Completed & Returned ({pastAndReturnedBookings.length})
            </button>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="bg-background border-b border-card-border">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  User
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Equipment
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right tracking-widest">
                  Control Panel
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border">
              {filteredBookingsForSubTab.length > 0 ? (
                filteredBookingsForSubTab.map((booking) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-background/50 transition-colors text-xs font-medium cursor-pointer"
                    onClick={() => setSelectedBooking(booking)}
                  >
                    <td className="px-6 py-4">
                      <p className="font-bold text-neutral-900 dark:text-neutral-100">
                        {booking.userName}
                      </p>
                      <p className="text-[10px] text-neutral-400 font-medium">
                        {booking.userEmail === "staff@harlow.ac.uk"
                          ? "n/a"
                          : booking.userEmail}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5 mb-1.5">
                        {booking.items.map((item) => (
                          <span
                            key={item.id}
                            className="px-2 py-0.5 bg-neutral-100 rounded text-[9px] font-bold text-neutral-600"
                          >
                            {item.equipmentId}
                          </span>
                        ))}
                      </div>
                      <div
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-tight",
                          booking.status === "Overdue"
                            ? "bg-red-50 text-red-700"
                            : "bg-neutral-50 text-neutral-500",
                        )}
                      >
                        <Clock className="w-3 h-3" />
                        <span>
                          {booking.status === "Overdue"
                            ? "Overdue Since:"
                            : "Due:"}{" "}
                          {formatDate(booking.endDateTime)}
                        </span>
                      </div>
                    </td>
                    <td
                      className="px-6 py-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex justify-end items-center gap-3">
                        <StatusBadge status={booking.status} />
                        <div className="w-px h-6 bg-card-border mx-1" />
                        <div className="flex gap-1">
                          {booking.status === "Pending" && (
                            <div className="flex gap-1">
                              <button
                                onClick={() => {
                                  setConfirmingBooking(booking);
                                  setConfirmationStaffInitials("");
                                }}
                                className="p-2 transition-all hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg"
                                title="Confirm Booking"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setRejectingBooking(booking);
                                  setRejectionStaffInitials("");
                                }}
                                className="p-2 transition-all hover:bg-orange-50 dark:hover:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-lg"
                                title="Reject Booking"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                          {(booking.status === "Confirmed" ||
                            booking.status === "Overdue") && (
                            <button
                              onClick={() =>
                                handleUpdateStatus(booking, "Returned")
                              }
                              className="p-2 transition-all hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg"
                              title="Mark as Returned"
                            >
                              <Package className="w-4 h-4" />
                            </button>
                          )}
                          {["Confirmed", "Pending", "Overdue"].includes(
                            booking.status,
                          ) && (
                            <button
                              onClick={() => onCancelBooking(booking)}
                              className="p-2 transition-all hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 dark:text-neutral-500 rounded-lg"
                              title="Cancel Booking"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteBooking(booking.id)}
                            className="p-2 transition-all hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg"
                            title="Delete Permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={3}
                    className="px-6 py-20 text-center text-muted-foreground"
                  >
                    <Clock className="w-10 h-10 mx-auto mb-4 opacity-10" />
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                      No bookings available in this section
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Rejection Modal */}
          <AnimatePresence>
            {rejectingBooking && (
              <>
                <div
                  className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-[100]"
                  onClick={() => setRejectingBooking(null)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-neutral-900 rounded-3xl p-8 z-[101] shadow-2xl dark:shadow-none border border-neutral-200 dark:border-neutral-800 transition-colors"
                >
                  <h3 className="text-xl font-bold mb-2 text-neutral-900 dark:text-neutral-100">
                    Reject Booking
                  </h3>
                  <p className="text-neutral-400 dark:text-neutral-500 text-xs mb-6 font-medium">
                    Please provide a reason and your staff initials for
                    rejecting {rejectingBooking.userName}'s request.
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-1.5 block">
                        Rejection Reason
                      </label>
                      <textarea
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="e.g. Booking form incomplete, or gear reserved for maintenance."
                        className="w-full h-24 p-4 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-orange-500/20 dark:focus:ring-orange-400/20 transition-all font-sans text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-404 dark:placeholder:text-neutral-600"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-1.5 block">
                        Staff Initials
                      </label>
                      <input
                        type="text"
                        maxLength={5}
                        placeholder="e.g. JB"
                        value={rejectionStaffInitials}
                        onChange={(e) =>
                          setRejectionStaffInitials(
                            e.target.value.toUpperCase(),
                          )
                        }
                        className="w-full px-4 py-3 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-orange-500/20 dark:focus:ring-orange-400/20 transition-all font-sans text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600 uppercase"
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => {
                          setRejectingBooking(null);
                          setRejectionStaffInitials("");
                        }}
                        className="flex-1 py-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 font-bold rounded-xl text-xs uppercase hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        disabled={
                          !rejectionStaffInitials.trim() ||
                          !rejectionReason.trim()
                        }
                        onClick={() => {
                          handleUpdateStatus(
                            rejectingBooking,
                            "Rejected",
                            rejectionReason,
                            rejectionStaffInitials.trim(),
                          );
                        }}
                        className="flex-1 py-3 bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs uppercase shadow-lg shadow-orange-200 disabled:shadow-none hover:bg-orange-700 transition-all"
                      >
                        Confirm Rejection
                      </button>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Confirmation Modal */}
          <AnimatePresence>
            {confirmingBooking && (
              <>
                <div
                  className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-[100]"
                  onClick={() => setConfirmingBooking(null)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-neutral-900 rounded-3xl p-8 z-[101] shadow-2xl dark:shadow-none border border-neutral-200 dark:border-neutral-800 transition-colors"
                >
                  <h3 className="text-xl font-bold mb-2 text-neutral-900 dark:text-neutral-100">
                    Confirm Booking
                  </h3>
                  <p className="text-neutral-400 dark:text-neutral-500 text-xs mb-6 font-medium">
                    Please enter your staff initials to approve{" "}
                    {confirmingBooking.userName}'s booking.
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-1.5 block">
                        Staff Initials
                      </label>
                      <input
                        type="text"
                        maxLength={5}
                        placeholder="e.g. JB"
                        value={confirmationStaffInitials}
                        onChange={(e) =>
                          setConfirmationStaffInitials(
                            e.target.value.toUpperCase(),
                          )
                        }
                        className="w-full px-4 py-3 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 transition-all font-sans text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600 uppercase"
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => {
                          setConfirmingBooking(null);
                          setConfirmationStaffInitials("");
                        }}
                        className="flex-1 py-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 font-bold rounded-xl text-xs uppercase hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        disabled={!confirmationStaffInitials.trim()}
                        onClick={() => {
                          handleUpdateStatus(
                            confirmingBooking,
                            "Confirmed",
                            undefined,
                            confirmationStaffInitials.trim(),
                          );
                        }}
                        className="flex-1 py-3 bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs uppercase shadow-lg shadow-emerald-200 disabled:shadow-none hover:bg-emerald-700 transition-colors"
                      >
                        Approve Booking
                      </button>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <StaffCalendar
          bookings={allBookings}
          onBookingClick={setSelectedBooking}
        />
      )}

      {/* Admin Controls Fixed at Bottom - Only visible in Inventory tab */}
      {activeTab === "inventory" && (
        <div className="mt-12 pt-8 border-t border-neutral-200 dark:border-neutral-800 transition-colors">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h4 className="text-sm font-black uppercase tracking-widest text-neutral-800 dark:text-neutral-200 flex items-center gap-2">
                <Database className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
                Catalog Archives & Backup Center
              </h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 font-medium mt-1">
                Establish catalog baselines, manage named system restore states, or download physical JSON configurations.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left side: Named Snapshots */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 p-6 md:p-8 rounded-[2rem] shadow-sm flex flex-col transition-all">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="text-xs font-black uppercase tracking-widest text-neutral-800 dark:text-neutral-200">
                    Local Snapshot Vault
                  </h5>
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 font-medium">
                    Create in-browser restore guidelines to baseline catalog versions.
                  </p>
                </div>
              </div>

              {/* Snapshot creation box */}
              <div className="flex flex-col sm:flex-row gap-2 mb-6">
                <input
                  type="text"
                  placeholder="Backup name (e.g., June Baseline, Term Start Catalog)"
                  value={newSaveName}
                  onChange={(e) => setNewSaveName(e.target.value)}
                  className="flex-1 px-4 py-3 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-xs font-bold outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-neutral-400 focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-500 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={handleCreateNamedSave}
                  className="px-5 py-3 text-xs font-extrabold uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Baseline
                </button>
              </div>

              {/* Scrollable restore lists */}
              <div className="flex-1 min-h-[220px] max-h-[300px] overflow-y-auto border border-neutral-100 dark:border-neutral-800 rounded-2xl bg-neutral-50/30 dark:bg-neutral-950/10 divide-y divide-neutral-100 dark:divide-neutral-800">
                {namedCatalogs.length === 0 ? (
                  <div className="p-12 text-center flex flex-col items-center justify-center h-full">
                    <Database className="w-8 h-8 text-neutral-300 dark:text-neutral-700 mb-2.5 animate-pulse" />
                    <p className="text-xs text-neutral-400 dark:text-neutral-500 font-semibold mb-1">
                      No Snapshots Found
                    </p>
                    <p className="text-[10px] text-neutral-400/80 dark:text-neutral-600 max-w-[240px] leading-relaxed">
                      Enter a name above and click Save Baseline to build your first local backup.
                    </p>
                  </div>
                ) : (
                  namedCatalogs.map((backup: any) => (
                    <div
                      key={backup.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/20 transition-all rounded-xl"
                    >
                      <div className="flex-1 min-w-0 flex items-start gap-3">
                        <div className="p-2 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-lg shrink-0 mt-0.5">
                          <Database className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-extrabold text-neutral-800 dark:text-neutral-200 uppercase tracking-tight text-xs truncate">
                            {backup.name}
                          </p>
                          <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-1 font-mono flex items-center gap-1.5 flex-wrap">
                            <span>
                              {new Date(backup.timestamp).toLocaleString(
                                undefined,
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </span>
                            <span className="text-neutral-300 dark:text-neutral-700">•</span>
                            <span className="font-bold text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-md">
                              {(backup.equipment || []).length} items
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleRestoreNamedSave(backup.id)}
                          className="px-3 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                          title="Restore current view to this catalog snapshot"
                        >
                          <History className="w-3.5 h-3.5" />
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteNamedSave(backup.id)}
                          className="p-2.5 text-neutral-400 hover:text-red-600 dark:text-neutral-600 dark:hover:text-red-400 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 transition-all active:scale-95 cursor-pointer"
                          title="Delete snapshot permanently"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right side: Offline & Physical Backup files */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 p-6 md:p-8 rounded-[2rem] shadow-sm flex flex-col justify-between gap-6 transition-all">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                    <Download className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-black uppercase tracking-widest text-neutral-800 dark:text-neutral-200">
                      Offline File Terminal
                    </h5>
                    <p className="text-[10px] text-neutral-400 dark:text-neutral-500 font-medium">
                      Physically back up or reload configurations through client-side JSON files.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={handleExportCatalogJSON}
                    className="flex flex-col items-center justify-center p-6 bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/50 dark:border-neutral-700/50 rounded-2xl text-center group transition-all hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-600 cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <FileDown className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-neutral-800 dark:text-neutral-200">
                      Export Catalog
                    </span>
                    <span className="text-[9px] text-neutral-400 dark:text-neutral-500 mt-1.5 leading-relaxed max-w-[150px] font-medium">
                      Download baseline configurations to your computer.
                    </span>
                  </button>

                  <div className="relative">
                    <input
                      type="file"
                      id="import-catalog-file-input"
                      accept=".json"
                      onChange={handleImportCatalogJSON}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById("import-catalog-file-input")
                          ?.click()
                      }
                      className="w-full h-full flex flex-col items-center justify-center p-6 bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/50 dark:border-neutral-700/50 rounded-2xl text-center group transition-all hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-600 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Upload className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-neutral-800 dark:text-neutral-200">
                        Import Backup
                      </span>
                      <span className="text-[9px] text-neutral-400 dark:text-neutral-500 mt-1.5 leading-relaxed max-w-[150px] font-medium">
                        Upload and restore inventory baselines instantly.
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Maintenance Reset Alert Panel */}
              <div className="pt-6 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-red-50/30 dark:bg-red-950/10 p-5 rounded-2xl border border-red-500/10">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg mt-0.5">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h6 className="text-[10px] font-black uppercase tracking-widest text-red-700 dark:text-red-400 font-bold">
                      Hard Maintenance Reset
                    </h6>
                    <p className="text-[9px] text-neutral-400 dark:text-neutral-500 font-medium mt-0.5 leading-relaxed max-w-[300px]">
                      Danger zone. Completely clears the live equipment inventory and active mappings. No default inventory items will populate until a configuration JSON is uploaded.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowResetModal("hard")}
                  className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/20 border border-red-200/50 dark:border-red-800/30 rounded-xl transition-all cursor-pointer select-none whitespace-nowrap active:scale-95"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Security Modal */}
      <AnimatePresence>
        {editingGroup && (
          <>
            <div
              className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-[200]"
              onClick={() => setEditingGroup(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white dark:bg-neutral-900 rounded-3xl p-8 z-[201] shadow-2xl dark:shadow-none border border-neutral-200 dark:border-neutral-800 transition-colors overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
                  Edit Group: {editingGroup.originalName}
                </h3>
                <button
                  onClick={() => setEditingGroup(null)}
                  className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-neutral-400 dark:text-neutral-500" />
                </button>
              </div>

              <form onSubmit={handleUpdateGroup} className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                    Description
                  </label>
                  <textarea
                    value={editingGroup.description || ""}
                    onChange={(e) =>
                      setEditingGroup({
                        ...editingGroup,
                        description: e.target.value,
                      })
                    }
                    placeholder="Enter model description..."
                    className="w-full p-4 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-white/10 outline-none transition-all h-32 resize-none text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                    Model Picture (Optional)
                  </label>
                  <div className="flex items-center gap-4 p-4 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl">
                    <div className="w-16 h-16 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {editingGroup.imageUrl ? (
                        <img
                          src={editingGroup.imageUrl}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <Package className="w-8 h-8 text-neutral-300 dark:text-neutral-600" />
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        id="edit-group-image-upload"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const base64 = await processImage(file);
                              setEditingGroup((prev: any) => ({
                                ...prev,
                                imageUrl: base64,
                              }));
                            } catch (err) {
                              alert("Failed to process uploaded image.");
                            }
                          }
                        }}
                      />
                      <label
                        htmlFor="edit-group-image-upload"
                        className="px-3 py-2 bg-white dark:bg-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-600 border border-neutral-200 dark:border-neutral-600 rounded-lg text-[10px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-200 text-center cursor-pointer transition-colors"
                      >
                        {editingGroup.imageUrl ? "Change Picture" : "Upload Picture"}
                      </label>
                      {editingGroup.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setEditingGroup((prev: any) => ({ ...prev, imageUrl: "" }))}
                          className="text-[9px] font-black text-red-500 hover:text-red-700 uppercase tracking-wider text-center"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>



                <div className="pt-6 border-t border-neutral-100 dark:border-neutral-800 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 dark:text-neutral-500 mb-1">
                        Stock Management
                      </h4>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">
                        Control total pool and status distribution
                      </p>
                    </div>
                    <div className="px-4 py-2 bg-neutral-900 dark:bg-neutral-800 text-white rounded-xl text-center">
                      <span className="block text-[8px] font-black uppercase tracking-widest opacity-60">
                        Total Units
                      </span>
                      <span className="text-lg font-mono font-bold leading-tight">
                        {editingGroup.items.length}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {/* Available / Base Pool */}
                    <div className="flex items-center justify-between p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/20 rounded-2xl transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700/60 dark:text-emerald-400/60">
                            Available for Booking
                          </span>
                          <span className="text-xl font-mono font-bold text-emerald-900 dark:text-emerald-100 transition-colors">
                            {
                              editingGroup.items.filter(
                                (i: any) => i.status === "Available",
                              ).length
                            }
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const available = editingGroup.items.filter(
                              (i: any) => i.status === "Available",
                            );
                            if (available.length > 0) {
                              const toRemove = available[available.length - 1];

                              setEditingGroup({
                                ...editingGroup,
                                items: editingGroup.items.filter(
                                  (i: any) => i.id !== toRemove.id,
                                ),
                              });
                            }
                          }}
                          disabled={
                            editingGroup.items.filter(
                              (i: any) => i.status === "Available",
                            ).length === 0
                          }
                          className="w-10 h-10 flex items-center justify-center bg-white dark:bg-neutral-800 border border-emerald-200 dark:border-emerald-700 rounded-xl text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 disabled:opacity-30 transition-all shadow-sm"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const now = new Date().toISOString();
                            const nextNum = editingGroup.items.length + 1;
                            const newEquipId = `${editingGroup.prefix}${nextNum}`;
                            const newItem = {
                              id: `${newEquipId}-${Date.now()}`,
                              equipmentId: newEquipId,
                              name: editingGroup.name,
                              type: editingGroup.type,
                              status: "Available" as EquipmentStatus,
                              createdAt: now,
                              updatedAt: now,
                            };

                            setEditingGroup({
                              ...editingGroup,
                              items: [...editingGroup.items, newItem],
                            });
                          }}
                          className="w-10 h-10 flex items-center justify-center bg-white dark:bg-neutral-800 border border-emerald-200 dark:border-emerald-700 rounded-xl text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-all shadow-sm"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Maintenance */}
                    <div className="flex items-center justify-between p-4 bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 rounded-2xl transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                          <Wrench className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-wider text-amber-700/60 dark:text-amber-400/60">
                            In Maintenance
                          </span>
                          <span className="text-xl font-mono font-bold text-amber-900 dark:text-neutral-100 transition-colors">
                            {
                              editingGroup.items.filter(
                                (i: any) => i.status === "Maintenance",
                              ).length
                            }
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const pool = editingGroup.items.filter(
                              (i: any) => i.status === "Maintenance",
                            );
                            if (pool.length > 0) {
                              const item = pool[pool.length - 1];

                              setEditingGroup({
                                ...editingGroup,
                                items: editingGroup.items.map((i: any) =>
                                  i.id === item.id
                                    ? { ...i, status: "Available" }
                                    : i,
                                ),
                              });
                            }
                          }}
                          disabled={
                            editingGroup.items.filter(
                              (i: any) => i.status === "Maintenance",
                            ).length === 0
                          }
                          className="w-10 h-10 flex items-center justify-center bg-white dark:bg-neutral-800 border border-amber-200 dark:border-neutral-700 rounded-xl text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 disabled:opacity-30 transition-all shadow-sm"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const available = editingGroup.items.filter(
                              (i: any) => i.status === "Available",
                            );
                            if (available.length > 0) {
                              const item = available[available.length - 1];

                              setEditingGroup({
                                ...editingGroup,
                                items: editingGroup.items.map((i: any) =>
                                  i.id === item.id
                                    ? { ...i, status: "Maintenance" }
                                    : i,
                                ),
                              });
                            }
                          }}
                          disabled={
                            editingGroup.items.filter(
                              (i: any) => i.status === "Available",
                            ).length === 0
                          }
                          className="w-10 h-10 flex items-center justify-center bg-white dark:bg-neutral-800 border border-amber-200 dark:border-neutral-700 rounded-xl text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 disabled:opacity-30 transition-all shadow-sm"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Unavailable */}
                    <div className="flex items-center justify-between p-4 bg-red-50/50 border border-red-100 rounded-2xl">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                          <Ban className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-wider text-red-700/60">
                            Unavailable / Lost
                          </span>
                          <span className="text-xl font-mono font-bold text-red-900">
                            {
                              editingGroup.items.filter(
                                (i: any) => i.status === "Unavailable",
                              ).length
                            }
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const pool = editingGroup.items.filter(
                              (i: any) => i.status === "Unavailable",
                            );
                            if (pool.length > 0) {
                              const item = pool[pool.length - 1];

                              setEditingGroup({
                                ...editingGroup,
                                items: editingGroup.items.map((i: any) =>
                                  i.id === item.id
                                    ? { ...i, status: "Available" }
                                    : i,
                                ),
                              });
                            }
                          }}
                          disabled={
                            editingGroup.items.filter(
                              (i: any) => i.status === "Unavailable",
                            ).length === 0
                          }
                          className="w-10 h-10 flex items-center justify-center bg-white border border-red-200 rounded-xl text-red-600 hover:bg-red-100 disabled:opacity-30 transition-all shadow-sm"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const available = editingGroup.items.filter(
                              (i: any) => i.status === "Available",
                            );
                            if (available.length > 0) {
                              const item = available[available.length - 1];

                              setEditingGroup({
                                ...editingGroup,
                                items: editingGroup.items.map((i: any) =>
                                  i.id === item.id
                                    ? { ...i, status: "Unavailable" }
                                    : i,
                                ),
                              });
                            }
                          }}
                          disabled={
                            editingGroup.items.filter(
                              (i: any) => i.status === "Available",
                            ).length === 0
                          }
                          className="w-10 h-10 flex items-center justify-center bg-white dark:bg-neutral-800 border border-red-200 dark:border-red-900/30 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-30 transition-all shadow-sm"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Access Control (Student Roles) Section */}
                <div className="pt-6 border-t border-neutral-100 dark:border-neutral-800 space-y-4">
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 dark:text-neutral-500 mb-1">
                      Access Control & Student Roles
                    </h4>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 font-sans">
                      Toggle which student courses (roles) are authorized to
                      book this equipment.
                    </p>
                  </div>

                  <div className="p-4 bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-750/30 rounded-2xl space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {COURSES.map((course) => {
                        const allHaveIt = editingGroup.items.every((i: any) => {
                          const roles = i.allowedRoles || [...COURSES];
                          return roles.includes(course);
                        });

                        return (
                          <button
                            key={course}
                            type="button"
                            onClick={() => {
                              const nextVal = !allHaveIt;
                              const updatedItems = editingGroup.items.map(
                                (i: any) => {
                                  const currentRoles = i.allowedRoles || [
                                    ...COURSES,
                                  ];
                                  const alreadyHas =
                                    currentRoles.includes(course);
                                  let newRoles = [...currentRoles];
                                  if (nextVal && !alreadyHas) {
                                    newRoles.push(course);
                                  } else if (!nextVal && alreadyHas) {
                                    newRoles = newRoles.filter(
                                      (r) => r !== course,
                                    );
                                  }
                                  return { ...i, allowedRoles: newRoles };
                                },
                              );
                              setEditingGroup((prev: any) => ({
                                ...prev,
                                items: updatedItems,
                              }));
                            }}
                            className={cn(
                              "px-2.5 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all tracking-wider border",
                              allHaveIt
                                ? "bg-indigo-600 border-indigo-600 text-white dark:bg-indigo-500 dark:border-indigo-500 shadow-sm"
                                : "bg-white dark:bg-neutral-850 text-neutral-500 dark:text-neutral-400 border-neutral-250 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700",
                            )}
                          >
                            {course.replace("Level ", "L")}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-6 border-t border-neutral-100 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setEditingGroup(null)}
                    className="flex-1 py-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 font-bold rounded-xl text-xs uppercase hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-bold rounded-xl text-xs uppercase shadow-lg shadow-neutral-200 dark:shadow-none hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all"
                  >
                    Apply Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}

        {isAddingItem && (
          <>
            <div
              className="fixed inset-0 bg-neutral-900/60 dark:bg-black/80 backdrop-blur-sm z-[200]"
              onClick={() => setIsAddingItem(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white dark:bg-neutral-900 rounded-3xl p-8 z-[201] shadow-2xl dark:shadow-none border border-neutral-200 dark:border-neutral-800 transition-colors"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold dark:text-neutral-100">
                  Add Equipment
                </h3>
                <button
                  onClick={() => setIsAddingItem(false)}
                  className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-neutral-400 dark:text-neutral-500" />
                </button>
              </div>

              <form onSubmit={handleAddItem} className="space-y-4">
                {formError && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-xl flex items-center gap-2 text-red-600 dark:text-red-400 text-[10px] font-bold uppercase tracking-widest transition-colors">
                    <AlertCircle className="w-4 h-4" />
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                      Item Name
                    </label>
                    <input
                      type="text"
                      value={newItem.name}
                      onChange={(e) =>
                        setNewItem({ ...newItem, name: e.target.value })
                      }
                      placeholder="e.g. Sony A7 III"
                      className="w-full p-3 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-white/10 outline-none transition-all text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                      Identifier Prefix
                    </label>
                    <input
                      type="text"
                      value={newItem.equipmentId}
                      onChange={(e) =>
                        setNewItem({ ...newItem, equipmentId: e.target.value })
                      }
                      placeholder="e.g. CAM-A"
                      className="w-full p-3 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-white/10 outline-none transition-all font-mono text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                    Category
                  </label>
                  <select
                    value={newItem.type}
                    onChange={(e) =>
                      setNewItem({
                        ...newItem,
                        type: e.target.value as EquipmentType,
                      })
                    }
                    className="w-full p-3 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-white/10 outline-none transition-all appearance-none cursor-pointer text-neutral-900 dark:text-neutral-100"
                  >
                    {[
                      "Audio",
                      "Cameras",
                      "Lighting",
                      "Tripods",
                      "Others",
                      "Rooms",
                    ].map((t) => (
                      <option
                        key={t}
                        value={t}
                        className="bg-white dark:bg-neutral-900"
                      >
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5 flex flex-col justify-end">
                    <label className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newItem.quantity}
                      onChange={(e) =>
                        setNewItem({
                          ...newItem,
                          quantity: parseInt(e.target.value) || 1,
                        })
                      }
                      className="w-full p-4 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-white/10 outline-none transition-all text-neutral-900 dark:text-neutral-100"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                    Description
                  </label>
                  <textarea
                    value={newItem.description}
                    onChange={(e) =>
                      setNewItem({ ...newItem, description: e.target.value })
                    }
                    placeholder="Maintenance notes, included accessories, etc."
                    className="w-full h-32 p-4 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-white/10 outline-none transition-all resize-none text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                    Model Picture (Optional)
                  </label>
                  <div className="flex items-center gap-4 p-4 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl">
                    <div className="w-16 h-16 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {newItem.imageUrl ? (
                        <img
                          src={newItem.imageUrl}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <Package className="w-8 h-8 text-neutral-300 dark:text-neutral-600" />
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        id="new-item-image-upload"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const base64 = await processImage(file);
                              setNewItem((prev: any) => ({
                                ...prev,
                                imageUrl: base64,
                              }));
                            } catch (err) {
                              alert("Failed to process uploaded image.");
                            }
                          }
                        }}
                      />
                      <label
                        htmlFor="new-item-image-upload"
                        className="px-3 py-2 bg-white dark:bg-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-600 border border-neutral-200 dark:border-neutral-600 rounded-lg text-[10px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-200 text-center cursor-pointer transition-colors"
                      >
                        {newItem.imageUrl ? "Change Picture" : "Upload Picture"}
                      </label>
                      {newItem.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setNewItem((prev: any) => ({ ...prev, imageUrl: "" }))}
                          className="text-[9px] font-black text-red-500 hover:text-red-700 uppercase tracking-wider text-center"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                  <button
                    type="submit"
                    disabled={
                      !newItem.name || !newItem.equipmentId || !newItem.type
                    }
                    className="w-full py-4 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-xl shadow-neutral-200 dark:shadow-none hover:scale-[1.02] transition-all active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    Create Model Group
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Admin Security Modal */}
      <AnimatePresence>
        {showResetModal && (
          <>
            <div
              className="fixed inset-0 bg-neutral-900/60 dark:bg-black/80 backdrop-blur-sm z-[200]"
              onClick={() => setShowResetModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white dark:bg-neutral-900 rounded-3xl p-8 z-[201] shadow-2xl dark:shadow-none border border-neutral-200 dark:border-neutral-800 transition-colors"
            >
              <div
                className={cn(
                  "flex items-center justify-center w-12 h-12 rounded-xl mb-6",
                  showResetModal === "hard"
                    ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                    : "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400",
                )}
              >
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2 dark:text-neutral-100">
                Admin Authorization
              </h3>
              <p className="text-neutral-400 dark:text-neutral-500 text-xs mb-6 font-medium leading-relaxed transition-colors">
                {showResetModal === "hard"
                  ? "A hard reset will wipe ALL system data including equipment catalog. Please enter the master password to continue."
                  : "Start New Cohort: This will delete ALL bookings and student profiles. Equipment will be kept. Please enter the master password to continue."}
              </p>

              <form onSubmit={handleResetSubmit} className="space-y-4">
                <input
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  placeholder="Master Password"
                  autoFocus
                  className="w-full p-4 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-neutral-900/20 dark:focus:ring-white/10 transition-all font-mono text-neutral-900 dark:text-neutral-100"
                />
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowResetModal(false)}
                    className="flex-1 py-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 font-bold rounded-xl text-xs uppercase hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={cn(
                      "flex-1 py-3 text-white font-bold rounded-xl text-xs uppercase shadow-lg transition-all",
                      showResetModal === "hard"
                        ? "bg-red-600 shadow-red-200 dark:shadow-none hover:bg-red-700"
                        : "bg-amber-600 shadow-amber-200 dark:shadow-none hover:bg-amber-700",
                    )}
                  >
                    Confirm{" "}
                    {showResetModal === "hard" ? "Hard Reset" : "New Cohort"}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Import Catalog Backup Confirmation Modal */}
      <AnimatePresence>
        {importCatalogPending && (
          <>
            <div
              className="fixed inset-0 bg-neutral-900/60 dark:bg-black/80 backdrop-blur-sm z-[200]"
              onClick={() => setImportCatalogPending(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white dark:bg-neutral-900 rounded-3xl p-8 z-[201] shadow-2xl dark:shadow-none border border-neutral-200 dark:border-neutral-800 transition-colors"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-xl mb-6 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2 dark:text-neutral-100">
                Restore Catalog Backup
              </h3>
              <p className="text-neutral-500 dark:text-neutral-400 text-xs mb-6 font-medium leading-relaxed transition-colors">
                Valid backup file found: <strong className="text-neutral-900 dark:text-white font-black">"{importCatalogPending.backupName}"</strong> ({importCatalogPending.parsed.equipment?.length || 0} items).
                <br /><br />
                Would you like to restore this backup immediately? This will overwrite the active equipment database and reinstatement metadata including pictures and descriptions.
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setImportCatalogPending(null)}
                  className="flex-1 py-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 font-bold rounded-xl text-xs uppercase hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImportCatalog}
                  className="flex-1 py-3 text-white font-bold rounded-xl text-xs uppercase shadow-lg transition-all bg-blue-600 shadow-blue-200 dark:shadow-none hover:bg-blue-700"
                >
                  Confirm Restore
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Import User List Backup Confirmation Modal */}
      <AnimatePresence>
        {importUserListPending && (
          <>
            <div
              className="fixed inset-0 bg-neutral-900/60 dark:bg-black/80 backdrop-blur-sm z-[200]"
              onClick={() => setImportUserListPending(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white dark:bg-neutral-900 rounded-3xl p-8 z-[201] shadow-2xl dark:shadow-none border border-neutral-200 dark:border-neutral-800 transition-colors"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-xl mb-6 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2 dark:text-neutral-100">
                Restore User & Booking Backup
              </h3>
              <p className="text-neutral-500 dark:text-neutral-400 text-xs mb-6 font-medium leading-relaxed transition-colors">
                Valid backup file found: <strong className="text-neutral-900 dark:text-white font-black">"{importUserListPending.backupName}"</strong> ({importUserListPending.parsed.profiles?.length || 0} users, {importUserListPending.parsed.bookings?.length || 0} bookings).
                <br /><br />
                Would you like to restore this backup immediately? This will overwrite your active student list, cohort profiles, and booking histories.
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setImportUserListPending(null)}
                  className="flex-1 py-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 font-bold rounded-xl text-xs uppercase hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImportUserList}
                  className="flex-1 py-3 text-white font-bold rounded-xl text-xs uppercase shadow-lg transition-all bg-indigo-600 shadow-indigo-200 dark:shadow-none hover:bg-indigo-700"
                >
                  Confirm Restore
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Booking Details Modal */}
      <AnimatePresence>
        {selectedBooking && (
          <>
            <div
              className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-[110]"
              onClick={() => {
                setSelectedBooking(null);
                setIsModifyingItems(false);
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white dark:bg-neutral-900 rounded-[2.5rem] p-6 md:p-10 z-[111] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] dark:shadow-none border border-neutral-200 dark:border-neutral-800 transition-colors max-h-[90vh] overflow-y-auto"
            >
              <div className="relative">
                <button
                  onClick={() => {
                    setSelectedBooking(null);
                    setIsModifyingItems(false);
                  }}
                  className="absolute -top-2 -right-2 md:-top-4 md:-right-4 p-3 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-neutral-400"
                >
                  <X className="w-6 h-6" />
                </button>

                <header className="mb-6 md:mb-10">
                  <div className="flex items-center gap-4 mb-4">
                    <StatusBadge status={selectedBooking.status} />
                    <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">
                      Booking Details
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-neutral-900 dark:text-neutral-100 tracking-tight mb-2 transition-colors">
                    {selectedBooking.userName}
                  </h3>
                  <div className="flex items-center gap-3 text-neutral-400 font-medium">
                    <Users className="w-4 h-4" />
                    <span className="text-sm">{selectedBooking.userEmail}</span>
                  </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                  <div className="space-y-6">
                    <div>
                      {selectedBooking.status === "Pending" && (
                        <div className="flex bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl w-fit mb-4 transition-colors">
                          <button
                            onClick={() =>
                              setIsModifyingItems(!isModifyingItems)
                            }
                            className={cn(
                              "px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all flex items-center gap-2",
                              isModifyingItems
                                ? "bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm"
                                : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300",
                            )}
                          >
                            <Edit2 className="w-3 h-3" />
                            {isModifyingItems ? "Finish Editing" : "Edit Items"}
                          </button>
                        </div>
                      )}
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-4 flex items-center gap-2">
                        <Package className="w-3 h-3" />
                        Loaned Equipment
                      </h4>
                      <div className="space-y-3">
                        {selectedBooking.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-4 bg-neutral-50 dark:bg-neutral-800/50 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 group transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-white dark:bg-neutral-800 rounded-xl flex items-center justify-center border border-neutral-200 dark:border-neutral-700 group-hover:scale-110 transition-all">
                                <span className="text-[10px] font-black text-neutral-900 dark:text-neutral-100">
                                  {item.equipmentId.split("-")[0]}
                                </span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-neutral-900 dark:text-neutral-100 tracking-tight leading-none mb-1 transition-colors">
                                  {item.name}
                                </span>
                                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                                  {item.equipmentId}
                                </span>
                              </div>
                            </div>
                            {isModifyingItems && (
                              <button
                                onClick={() => {
                                  if (
                                    confirm(
                                      `Remove ${item.name} from this booking?`,
                                    )
                                  ) {
                                    const updatedItems =
                                      selectedBooking.items.filter(
                                        (i: any) => i.id !== item.id,
                                      );
                                    if (updatedItems.length === 0) {
                                      alert(
                                        "A booking must have at least one item. If you wish to cancel the booking, use the delete button instead.",
                                      );
                                      return;
                                    }
                                    const updatedBooking = {
                                      ...selectedBooking,
                                      items: updatedItems,
                                    };

                                    // Update global state
                                    setAllBookings((prev: Booking[]) =>
                                      prev.map((b) =>
                                        b.id === selectedBooking.id
                                          ? updatedBooking
                                          : b,
                                      ),
                                    );
                                    setSelectedBooking(updatedBooking);

                                    // Update equipment status
                                    setAllEquipment((prev: Equipment[]) =>
                                      prev.map((e) =>
                                        e.id === item.id
                                          ? { ...e, status: "Available" }
                                          : e,
                                      ),
                                    );
                                  }
                                }}
                                className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition-colors"
                                title="Remove Item"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}

                        {isModifyingItems && (
                          <div className="pt-4 mt-6 border-t border-neutral-100 dark:border-neutral-800">
                            <div className="flex items-center justify-between mb-3">
                              <h5 className="text-[9px] font-black uppercase tracking-widest text-neutral-400">
                                Add Items to Booking
                              </h5>
                              <span className="text-[8px] font-bold text-neutral-300">
                                Only showing available gear
                              </span>
                            </div>
                            <div className="relative mb-3">
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-neutral-400" />
                              <input
                                type="text"
                                placeholder="Search available equipment..."
                                value={addItemSearch}
                                onChange={(e) =>
                                  setAddItemSearch(e.target.value)
                                }
                                className="w-full pl-8 pr-4 py-2 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-[10px] outline-none font-bold placeholder:text-neutral-300 transition-all focus:border-neutral-400"
                              />
                            </div>
                            <div className="max-h-48 overflow-y-auto space-y-1 rounded-xl p-1 bg-neutral-50/50 dark:bg-neutral-800/30 border border-neutral-100 dark:border-neutral-800 scrollbar-hide">
                              {allEquipment
                                .filter(
                                  (e: Equipment) =>
                                    e.status === "Available" &&
                                    e.type !== "Rooms" &&
                                    !selectedBooking.items.some(
                                      (si: any) => si.id === e.id,
                                    ) &&
                                    (e.name
                                      .toLowerCase()
                                      .includes(addItemSearch.toLowerCase()) ||
                                      e.equipmentId
                                        .toLowerCase()
                                        .includes(addItemSearch.toLowerCase())),
                                )
                                .slice(0, 15)
                                .map((e: Equipment) => (
                                  <button
                                    key={e.id}
                                    onClick={() => {
                                      const updatedItems = [
                                        ...selectedBooking.items,
                                        {
                                          id: e.id,
                                          equipmentId: e.equipmentId,
                                          name: e.name,
                                        },
                                      ];
                                      const updatedBooking = {
                                        ...selectedBooking,
                                        items: updatedItems,
                                      };

                                      setAllBookings((prev: Booking[]) =>
                                        prev.map((b) =>
                                          b.id === selectedBooking.id
                                            ? updatedBooking
                                            : b,
                                        ),
                                      );
                                      setSelectedBooking(updatedBooking);
                                      // Don't mark as unavailable globally yet, wait for modification to be finalized?
                                      // To keep it simple and consistent with how other parts work, we update immediately
                                      setAllEquipment((prev: Equipment[]) =>
                                        prev.map((eq) =>
                                          eq.id === e.id
                                            ? { ...eq, status: "Unavailable" }
                                            : eq,
                                        ),
                                      );
                                    }}
                                    className="w-full flex items-center justify-between p-2 hover:bg-white dark:hover:bg-neutral-700 rounded-lg text-left transition-all border border-transparent hover:border-neutral-100 dark:hover:border-neutral-600 group"
                                  >
                                    <div className="flex items-center gap-3">
                                      <span className="text-[8px] font-black px-1.5 py-0.5 bg-neutral-200 dark:bg-neutral-600 rounded uppercase text-neutral-500 dark:text-neutral-300">
                                        {e.equipmentId}
                                      </span>
                                      <span className="text-[10px] font-bold truncate max-w-[150px] dark:text-neutral-200">
                                        {e.name}
                                      </span>
                                    </div>
                                    <div className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Plus className="w-3 h-3 text-emerald-500" />
                                    </div>
                                  </button>
                                ))}
                              {allEquipment.filter(
                                (e: Equipment) =>
                                  e.status === "Available" &&
                                  e.type !== "Rooms" &&
                                  !selectedBooking.items.some(
                                    (si: any) => si.id === e.id,
                                  ) &&
                                  (e.name
                                    .toLowerCase()
                                    .includes(addItemSearch.toLowerCase()) ||
                                    e.equipmentId
                                      .toLowerCase()
                                      .includes(addItemSearch.toLowerCase())),
                              ).length === 0 && (
                                <p className="text-[9px] text-neutral-400 text-center py-6 font-medium italic">
                                  No matching gear available
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-neutral-100">
                      <button
                        onClick={() => {
                          onDeleteBooking(selectedBooking.id);
                          setSelectedBooking(null);
                          setIsModifyingItems(false);
                        }}
                        className="w-full py-4 px-6 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 font-bold rounded-2xl text-[10px] uppercase tracking-widest hover:bg-red-600 dark:hover:bg-red-900/40 hover:text-white transition-all flex items-center justify-center gap-3"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete Booking Permanently
                      </button>
                      <p className="text-[9px] text-neutral-300 font-medium text-center mt-3">
                        This action will free up equipment and wipe records.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-4 flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        Loan Duration
                      </h4>
                      <div className="bg-neutral-50 dark:bg-neutral-800/50 p-4 md:p-6 rounded-2xl border border-neutral-100 dark:border-neutral-800 space-y-4 transition-colors">
                        <div>
                          <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-1">
                            Pick Up
                          </p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                            {formatDate(selectedBooking.startDateTime)}
                          </p>
                        </div>
                        <div className="w-full h-px bg-neutral-200 dark:bg-neutral-700" />
                        <div>
                          <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-1">
                            Return By
                          </p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                            {formatDate(selectedBooking.endDateTime)}
                          </p>
                        </div>
                        {selectedBooking.staffInitials && (
                          <>
                            <div className="w-full h-px bg-neutral-200 dark:bg-neutral-700" />
                            <div>
                              <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-1">
                                Processed By Staff
                              </p>
                              <p className="text-xs font-bold uppercase tracking-widest text-neutral-900 dark:text-neutral-100">
                                {selectedBooking.staffInitials}
                              </p>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {["Confirmed", "Pending", "Overdue", "Collected"].includes(
                      selectedBooking.status,
                    ) && (
                      <div className="pt-2">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-4 flex items-center gap-2">
                          <FileDown className="w-3 h-3 text-neutral-400" />
                          Academic Submission
                        </h4>
                        <div className="p-4 bg-teal-50/40 dark:bg-teal-950/10 border-2 border-teal-100/50 dark:border-teal-900/20 rounded-2xl transition-all flex flex-col gap-2">
                          <p className="text-[10px] text-teal-700 dark:text-teal-400 font-bold">
                            Coursework Evidence PDF
                          </p>
                          <p className="text-[9px] text-teal-600/80 dark:text-teal-400/80 leading-relaxed">
                            Generate and download the A4 loan confirmation slip
                            for this student's coursework file.
                          </p>
                          <button
                            onClick={() =>
                              generateCourseworkPDF(
                                selectedBooking,
                                null,
                                allProfiles,
                              )
                            }
                            className="mt-1 flex items-center justify-between p-3 bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-800 text-white rounded-xl transition-all group cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <FileDown className="w-3.5 h-3.5" />
                              <span className="text-[9px] font-black uppercase tracking-wider">
                                Download PDF slip
                              </span>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all -translate-x-1 group-hover:translate-x-0" />
                          </button>
                        </div>
                      </div>
                    )}

                    {selectedBooking.bookingFormUrl && (
                      <div className="pt-2">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-4">
                          Verification Links
                        </h4>
                        <div className="flex flex-col gap-2">
                          <a
                            href={selectedBooking.bookingFormUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-4 bg-white dark:bg-neutral-800 border-2 border-neutral-900 dark:border-neutral-700 rounded-2xl hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-all group"
                          >
                            <div className="flex items-center gap-3">
                              <FileText className="w-4 h-4 text-neutral-900 dark:text-neutral-100" />
                              <span className="text-xs font-black uppercase tracking-widest text-neutral-900 dark:text-neutral-100">
                                Booking Form
                              </span>
                            </div>
                            <ArrowRight className="w-4 h-4 text-neutral-900 dark:text-neutral-100 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function StaffCalendar({
  bookings,
  onBookingClick,
}: {
  bookings: Booking[];
  onBookingClick: (b: Booking) => void;
}) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const today = new Date();

  const [viewDate, setViewDate] = useState(new Date());

  const currentMonth = viewDate.getMonth();
  const currentYear = viewDate.getFullYear();

  // Adjust firstDayOfMonth for Monday start (0=Mon, 6=Sun)
  const firstDayOfMonth =
    (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const handlePreviousMonth = () => {
    setViewDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleToday = () => {
    setViewDate(new Date());
  };

  const getBookingsForDay = (day: number) => {
    const d = new Date(currentYear, currentMonth, day);
    const dayStart = new Date(d);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(d);
    dayEnd.setHours(23, 59, 59, 999);

    return bookings.filter((b) => {
      const start = new Date(b.startDateTime);
      const end = new Date(b.endDateTime);
      // We also check status to exclude cancelled
      return (
        start <= dayEnd &&
        end >= dayStart &&
        b.status !== "Cancelled" &&
        b.status !== "Rejected"
      );
    });
  };

  return (
    <div className="card p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
        <div className="flex items-center gap-4">
          <h3 className="text-sm font-black uppercase tracking-widest min-w-[140px] dark:text-white">
            {new Intl.DateTimeFormat("en-GB", {
              month: "long",
              year: "numeric",
            }).format(viewDate)}
          </h3>
          <div className="flex bg-neutral-100 dark:bg-neutral-800 p-1 rounded-lg">
            <button
              onClick={handlePreviousMonth}
              className="p-1 hover:bg-white dark:hover:bg-neutral-700 rounded-md transition-all text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-2 text-[9px] font-bold uppercase tracking-widest text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              Today
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 hover:bg-white dark:hover:bg-neutral-700 rounded-md transition-all text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-4 sm:pb-0 border-b sm:border-0 border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-amber-500 rounded-full ring-2 ring-amber-100 dark:ring-amber-900/40" />
            <span className="text-[9px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
              Pending
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-blue-500 rounded-full ring-2 ring-blue-100 dark:ring-blue-900/40" />
            <span className="text-[9px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
              Confirmed
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-emerald-100 dark:ring-emerald-900/40" />
            <span className="text-[9px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
              Returned
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-red-100 dark:ring-red-900/40 animate-pulse" />
            <span className="text-[9px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
              Overdue
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 border-t border-l border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden shadow-sm transition-colors">
        {days.map((day, idx) => (
          <div
            key={day}
            className={cn(
              "p-4 border-r border-b border-neutral-200 dark:border-neutral-800 text-[10px] font-black uppercase tracking-widest text-center transition-colors shadow-sm",
              idx >= 5
                ? "bg-neutral-100 dark:bg-neutral-950 text-neutral-500 dark:text-neutral-500 border-b-2 border-b-neutral-200 dark:border-b-neutral-800/50"
                : "bg-neutral-900 dark:bg-neutral-50 text-white dark:text-neutral-900",
            )}
          >
            {day}
          </div>
        ))}
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className={cn(
              "p-4 border-r border-b border-neutral-200 dark:border-neutral-800 min-h-[120px] sm:min-h-[140px]",
              i % 7 >= 5
                ? "bg-neutral-100/40 dark:bg-neutral-950/80"
                : "bg-neutral-50/10 dark:bg-neutral-900/40",
            )}
          />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dayBookings = getBookingsForDay(day);
          const isToday =
            today.getDate() === day &&
            today.getMonth() === currentMonth &&
            today.getFullYear() === currentYear;
          const dayOfWeek = new Date(currentYear, currentMonth, day).getDay();
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

          return (
            <div
              key={day}
              className={cn(
                "p-1.5 sm:p-2 border-r border-b border-neutral-200 dark:border-neutral-800 min-h-[120px] sm:min-h-[140px] transition-all",
                isToday
                  ? "bg-blue-50/30 dark:bg-blue-900/10"
                  : "bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/50",
                isWeekend && "bg-neutral-50/60 dark:bg-neutral-950/50",
              )}
            >
              <div className="flex justify-between items-center mb-3">
                <span
                  className={cn(
                    "text-[10px] font-black w-7 h-7 flex items-center justify-center rounded-xl transition-all shadow-sm",
                    isToday
                      ? "bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-md"
                      : isWeekend
                        ? "bg-neutral-100 dark:bg-neutral-950 text-neutral-400 dark:text-neutral-600"
                        : "bg-neutral-50 dark:bg-neutral-800 text-neutral-400/80 dark:text-neutral-500",
                  )}
                >
                  {day}
                </span>
                {dayBookings.length > 0 && (
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-[8px] font-black text-white bg-neutral-900 dark:bg-white dark:text-neutral-900 px-1.5 py-0.5 rounded uppercase">
                      {dayBookings.length}{" "}
                      {dayBookings.length === 1 ? "Booking" : "Bookings"}
                    </span>
                  </div>
                )}
              </div>
              <div className="space-y-1">
                {dayBookings.slice(0, 4).map((b) => (
                  <div
                    key={b.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onBookingClick(b);
                    }}
                    className={cn(
                      "p-1.5 rounded-lg text-[9px] font-black truncate border shadow-sm transition-all hover:scale-[1.02] cursor-pointer",
                      b.status === "Pending"
                        ? "bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-800"
                        : b.status === "Confirmed"
                          ? "bg-blue-100 dark:bg-blue-900/40 text-blue-900 dark:text-blue-200 border-blue-300 dark:border-blue-800"
                          : b.status === "Overdue"
                            ? "bg-red-100 dark:bg-red-900/50 text-red-900 dark:text-red-200 border-red-300 dark:border-red-800 animate-pulse"
                            : b.status === "Returned"
                              ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800"
                              : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-400 border-neutral-300 dark:border-neutral-700",
                      new Date(b.endDateTime).getTime() -
                        new Date(b.startDateTime).getTime() >
                        24 * 60 * 60 * 1000 &&
                        "border-l-4 border-l-neutral-900 dark:border-l-white",
                    )}
                    title={`${b.userName}: ${b.items.map((i) => i.name).join(", ")} (Duration: ${Math.ceil((new Date(b.endDateTime).getTime() - new Date(b.startDateTime).getTime()) / (1000 * 60 * 60 * 24))} days)`}
                  >
                    <span className="opacity-60">
                      {b.userName?.split(" ")[0]}:
                    </span>{" "}
                    {b.items[0]?.name || "Unknown Item"}
                  </div>
                ))}
                {dayBookings.length > 4 && (
                  <div className="text-[8px] text-center font-black text-neutral-400 dark:text-neutral-500 uppercase mt-1 tracking-tighter bg-neutral-100 dark:bg-neutral-800 py-0.5 rounded-md">
                    + {dayBookings.length - 4} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
