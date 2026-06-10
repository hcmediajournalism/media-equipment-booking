import type { Equipment, Booking, UserProfile, BookingStatus } from "../types";

const STORAGE_KEYS = {
  EQUIPMENT: "harlow_equipment",
  BOOKINGS: "harlow_bookings",
  PROFILE: "harlow_profile", // Current user profile
  PROFILES: "harlow_profiles", // Global list of profiles
  USER: "harlow_user",
};

export const localStorageService = {
  // All Profiles
  saveAllProfiles(profiles: UserProfile[]) {
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
  },

  getAllProfiles(): UserProfile[] {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILES);
    return data ? JSON.parse(data) : [];
  },
  // Equipment
  saveEquipment(equipment: Equipment[]) {
    localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment));
  },

  getEquipment(): Equipment[] | null {
    const data = localStorage.getItem(STORAGE_KEYS.EQUIPMENT);
    return data ? JSON.parse(data) : null;
  },

  // Catalog Metadata (Descriptions and Images for groups)
  saveMetadata(metadata: Record<string, { description: string; imageUrl?: string }>) {
    localStorage.setItem("harlow_catalog_metadata", JSON.stringify(metadata));
  },

  getMetadata(): Record<string, { description: string; imageUrl?: string }> {
    const data = localStorage.getItem("harlow_catalog_metadata");
    return data ? JSON.parse(data) : {};
  },

  // Bookings
  saveBookings(bookings: Booking[]) {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  },

  getBookings(): Booking[] {
    const data = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    return data ? JSON.parse(data) : [];
  },

  addBooking(booking: Booking) {
    const bookings = this.getBookings();
    const newBookings = [booking, ...bookings];
    this.saveBookings(newBookings);
    return newBookings;
  },

  // Profile
  saveProfile(profile: UserProfile) {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  },

  getProfile(): UserProfile | null {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
    return data ? JSON.parse(data) : null;
  },

  // Mock User (Self-managed since we're removing Auth)
  saveUser(user: any) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  getUser(): any | null {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },

  // Snapshot System
  saveSnapshot(
    equipment: Equipment[],
    metadata: Record<string, { description: string; imageUrl?: string }>,
  ) {
    localStorage.setItem("harlow_catalog_snapshot", JSON.stringify(equipment));
    localStorage.setItem("harlow_snapshot_metadata", JSON.stringify(metadata));
  },

  getSnapshot(): {
    equipment: Equipment[];
    metadata: Record<string, { description: string; imageUrl?: string }>;
  } | null {
    const snapshot = localStorage.getItem("harlow_catalog_snapshot");
    const metadata = localStorage.getItem("harlow_snapshot_metadata");
    if (!snapshot) return null;
    return {
      equipment: JSON.parse(snapshot),
      metadata: metadata ? JSON.parse(metadata) : {},
    };
  },

  getNamedCatalogs(): any[] {
    const data = localStorage.getItem("harlow_named_catalogs");
    return data ? JSON.parse(data) : [];
  },

  saveNamedCatalogs(catalogs: any[]) {
    localStorage.setItem("harlow_named_catalogs", JSON.stringify(catalogs));
  },

  updateEquipmentGroup(allEquipment: Equipment[], editingGroup: any) {
    const now = new Date().toISOString();

    // We update the local allEquipment state, and ensure description is synced if provided
    const updatedList = allEquipment.map((item) => {
      const matchesGroup =
        item.name === editingGroup.originalName &&
        item.type === editingGroup.originalType;

      if (matchesGroup) {
        return {
          ...item,
          name: editingGroup.name,
          type: editingGroup.type,
          description: editingGroup.description || item.description,
          updatedAt: now,
        };
      }
      return item;
    });

    return updatedList;
  },

  updateBookingStatus(
    bookings: Booking[],
    allEquipment: Equipment[],
    booking: Booking,
    status: BookingStatus,
    reason?: string,
    staffInitials?: string,
  ) {
    // 1. Update Booking
    const updatedBookings = bookings.map((b) => {
      if (b.id === booking.id) {
        const wasOverdue = b.status === "Overdue" && status === "Returned";
        const returnedAt =
          status === "Returned" ? new Date().toISOString() : b.returnedAt;
        return {
          ...b,
          status,
          rejectionReason: reason,
          wasOverdue: b.wasOverdue || wasOverdue,
          returnedAt,
          staffInitials: staffInitials || b.staffInitials,
        };
      }
      return b;
    });

    // 2. Update Equipment statuses based on booking state
    const isReleasing =
      status === "Returned" || status === "Cancelled" || status === "Rejected";
    const equipStatus = isReleasing ? "Available" : "Unavailable";

    const updatedEquipment = allEquipment.map((e) =>
      booking.items.find((i) => i.id === e.id)
        ? { ...e, status: equipStatus }
        : e,
    );

    this.saveBookings(updatedBookings);
    this.saveEquipment(updatedEquipment);

    return { updatedBookings, updatedEquipment };
  },

  deleteBooking(
    bookings: Booking[],
    allEquipment: Equipment[],
    bookingId: string,
  ) {
    const targetBooking = bookings.find((b: any) => b.id === bookingId);
    let updatedEquipment = allEquipment;

    if (targetBooking) {
      updatedEquipment = allEquipment.map((e: any) => {
        const isPartOfBooking = targetBooking.items.some(
          (item: any) => item.id === e.id,
        );
        if (isPartOfBooking) {
          return { ...e, status: "Available" };
        }
        return e;
      });
    }

    const updatedBookings = bookings.filter((b: any) => b.id !== bookingId);

    this.saveBookings(updatedBookings);
    this.saveEquipment(updatedEquipment);

    return { updatedBookings, updatedEquipment };
  },

  getNamedUserLists(): any[] {
    const data = localStorage.getItem("harlow_named_user_lists");
    return data ? JSON.parse(data) : [];
  },

  saveNamedUserLists(userLists: any[]) {
    localStorage.setItem("harlow_named_user_lists", JSON.stringify(userLists));
  },
};
