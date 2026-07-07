import {
  BookingRecord,
  MaintenanceToolRecord,
  PaymentRecord,
  Property,
  UserRecord,
} from "@/types";

import seedUsers from "@/data/users.json";
import seedProperties from "@/data/properties.json";
import seedBookings from "@/data/bookings.json";
import seedPayments from "@/data/payments.json";
import seedTools from "@/data/tools.json";

/**
 * DatabaseService
 * ----------------------------------------------------------------------
 * A mock "REST API" backed by JSON seed data and persisted to
 * localStorage so that CRUD operations survive page reloads within a
 * browser session — without needing a real backend. Every public method
 * returns a Promise and includes an artificial network delay so the UI
 * can meaningfully exercise its loading states, exactly like a real API.
 *
 * Implemented as a Singleton so the whole app shares one in-memory cache.
 * ----------------------------------------------------------------------
 */

const STORAGE_KEYS = {
  users: "srems_db_users",
  properties: "srems_db_properties",
  bookings: "srems_db_bookings",
  payments: "srems_db_payments",
  tools: "srems_db_tools",
  seedVersion: "srems_db_seed_version",
} as const;

// Bump this whenever seed JSON files change shape so returning users get fresh data.
const SEED_VERSION = "v3";

const NETWORK_DELAY_MS = 260;

function delay<T>(value: T, ms: number = NETWORK_DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

class DatabaseServiceImpl {
  private users: UserRecord[];
  private properties: Property[];
  private bookings: BookingRecord[];
  private payments: PaymentRecord[];
  private tools: MaintenanceToolRecord[];

  constructor() {
    const existingVersion = readStorage<string>(STORAGE_KEYS.seedVersion, "");
    const needsReseed = existingVersion !== SEED_VERSION;

    if (needsReseed) {
      writeStorage(STORAGE_KEYS.seedVersion, SEED_VERSION);
    }

    this.users = needsReseed
      ? (seedUsers as UserRecord[])
      : readStorage<UserRecord[]>(STORAGE_KEYS.users, seedUsers as UserRecord[]);
    this.properties = needsReseed
      ? (seedProperties as Property[])
      : readStorage<Property[]>(STORAGE_KEYS.properties, seedProperties as Property[]);
    this.bookings = needsReseed
      ? (seedBookings as BookingRecord[])
      : readStorage<BookingRecord[]>(STORAGE_KEYS.bookings, seedBookings as BookingRecord[]);
    this.payments = needsReseed
      ? (seedPayments as PaymentRecord[])
      : readStorage<PaymentRecord[]>(STORAGE_KEYS.payments, seedPayments as PaymentRecord[]);
    this.tools = needsReseed
      ? (seedTools as MaintenanceToolRecord[])
      : readStorage<MaintenanceToolRecord[]>(STORAGE_KEYS.tools, seedTools as MaintenanceToolRecord[]);

    if (needsReseed) this.persistAll();
  }

  private persistAll() {
    writeStorage(STORAGE_KEYS.users, this.users);
    writeStorage(STORAGE_KEYS.properties, this.properties);
    writeStorage(STORAGE_KEYS.bookings, this.bookings);
    writeStorage(STORAGE_KEYS.payments, this.payments);
    writeStorage(STORAGE_KEYS.tools, this.tools);
  }

  resetToSeed(): Promise<void> {
    this.users = seedUsers as UserRecord[];
    this.properties = seedProperties as Property[];
    this.bookings = seedBookings as BookingRecord[];
    this.payments = seedPayments as PaymentRecord[];
    this.tools = seedTools as MaintenanceToolRecord[];
    this.persistAll();
    return delay(undefined);
  }

  // -------------------------------------------------------------- Users --
  getUsers(): Promise<UserRecord[]> {
    return delay([...this.users]);
  }

  getUserById(userId: string): Promise<UserRecord | undefined> {
    return delay(this.users.find((u) => u.userId === userId));
  }

  getUserByEmail(email: string): Promise<UserRecord | undefined> {
    return delay(
      this.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
    );
  }

  createUser(user: UserRecord): Promise<UserRecord> {
    this.users.push(user);
    writeStorage(STORAGE_KEYS.users, this.users);
    return delay(user);
  }

  updateUser(userId: string, updates: Partial<UserRecord>): Promise<UserRecord> {
    const idx = this.users.findIndex((u) => u.userId === userId);
    if (idx === -1) return Promise.reject(new Error("User not found"));
    this.users[idx] = { ...this.users[idx], ...updates } as UserRecord;
    writeStorage(STORAGE_KEYS.users, this.users);
    return delay(this.users[idx]);
  }

  deleteUser(userId: string): Promise<void> {
    this.users = this.users.filter((u) => u.userId !== userId);
    writeStorage(STORAGE_KEYS.users, this.users);
    return delay(undefined);
  }

  // --------------------------------------------------------- Properties --
  getProperties(): Promise<Property[]> {
    return delay([...this.properties]);
  }

  getPropertyById(propertyId: string): Promise<Property | undefined> {
    return delay(this.properties.find((p) => p.propertyId === propertyId));
  }

  getPropertiesByAgent(agentId: string): Promise<Property[]> {
    return delay(this.properties.filter((p) => p.agentId === agentId));
  }

  createProperty(property: Property): Promise<Property> {
    this.properties.unshift(property);
    writeStorage(STORAGE_KEYS.properties, this.properties);
    return delay(property);
  }

  updateProperty(propertyId: string, updates: Partial<Property>): Promise<Property> {
    const idx = this.properties.findIndex((p) => p.propertyId === propertyId);
    if (idx === -1) return Promise.reject(new Error("Property not found"));
    this.properties[idx] = { ...this.properties[idx], ...updates } as Property;
    writeStorage(STORAGE_KEYS.properties, this.properties);
    return delay(this.properties[idx]);
  }

  deleteProperty(propertyId: string): Promise<void> {
    this.properties = this.properties.filter((p) => p.propertyId !== propertyId);
    writeStorage(STORAGE_KEYS.properties, this.properties);
    return delay(undefined);
  }

  // ----------------------------------------------------------- Bookings --
  getBookings(): Promise<BookingRecord[]> {
    return delay([...this.bookings]);
  }

  getBookingById(bookingId: string): Promise<BookingRecord | undefined> {
    return delay(this.bookings.find((b) => b.bookingId === bookingId));
  }

  getBookingsByCustomer(customerId: string): Promise<BookingRecord[]> {
    return delay(this.bookings.filter((b) => b.customerId === customerId));
  }

  getBookingsByAgent(agentId: string): Promise<BookingRecord[]> {
    return delay(this.bookings.filter((b) => b.agentId === agentId));
  }

  createBooking(booking: BookingRecord): Promise<BookingRecord> {
    this.bookings.unshift(booking);
    writeStorage(STORAGE_KEYS.bookings, this.bookings);
    return delay(booking);
  }

  updateBooking(bookingId: string, updates: Partial<BookingRecord>): Promise<BookingRecord> {
    const idx = this.bookings.findIndex((b) => b.bookingId === bookingId);
    if (idx === -1) return Promise.reject(new Error("Booking not found"));
    this.bookings[idx] = { ...this.bookings[idx], ...updates } as BookingRecord;
    writeStorage(STORAGE_KEYS.bookings, this.bookings);
    return delay(this.bookings[idx]);
  }

  // ----------------------------------------------------------- Payments --
  getPayments(): Promise<PaymentRecord[]> {
    return delay([...this.payments]);
  }

  getPaymentsByCustomer(customerId: string): Promise<PaymentRecord[]> {
    return delay(this.payments.filter((p) => p.customerId === customerId));
  }

  createPayment(payment: PaymentRecord): Promise<PaymentRecord> {
    this.payments.unshift(payment);
    writeStorage(STORAGE_KEYS.payments, this.payments);
    return delay(payment);
  }

  // -------------------------------------------------- Maintenance Tools --
  getTools(): Promise<MaintenanceToolRecord[]> {
    return delay([...this.tools]);
  }
}

// Singleton instance shared across the whole application.
export const DatabaseService = new DatabaseServiceImpl();
