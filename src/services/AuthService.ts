import { AuthSession, CustomerRecord, UserRecord } from "@/types";
import { DatabaseService } from "./DatabaseService";
import { Admin, Agent, Customer } from "@/lib/oop/User";
import { generateId } from "@/lib/utils/id";

const SESSION_KEY = "srems_session";

function toDomainUser(record: UserRecord): Customer | Agent | Admin {
  switch (record.role) {
    case "customer":
      return new Customer(record);
    case "agent":
      return new Agent(record);
    case "admin":
      return new Admin(record);
    default:
      throw new Error("Unknown role");
  }
}

export interface SignupPayload {
  fname: string;
  lname: string;
  email: string;
  password: string;
  phone: string;
  role: "customer" | "agent";
  licenceNumber?: string;
  agency?: string;
}

export const AuthService = {
  /** Validates credentials via DatabaseService and, on success, opens a session. */
  async login(email: string, password: string): Promise<AuthSession> {
    const record = await DatabaseService.getUserByEmail(email);
    if (!record) throw new Error("No account found with that email address.");

    const domainUser = toDomainUser(record);
    const ok = domainUser.login(password);
    if (!ok) {
      if (!record.isActive) throw new Error("This account has been deactivated. Contact an administrator.");
      throw new Error("Incorrect password. Please try again.");
    }

    const session: AuthSession = {
      userId: record.userId,
      role: record.role,
      fname: record.fname,
      lname: record.lname,
      email: record.email,
    };
    this.persistSession(session);
    return session;
  },

  async signup(payload: SignupPayload): Promise<AuthSession> {
    const existing = await DatabaseService.getUserByEmail(payload.email);
    if (existing) throw new Error("An account with that email already exists.");

    const base = {
      userId: generateId("u"),
      fname: payload.fname,
      lname: payload.lname,
      email: payload.email,
      password: payload.password,
      phone: payload.phone,
      avatarUrl: "",
      createdAt: new Date().toISOString(),
      isActive: true,
    };

    let record: UserRecord;
    if (payload.role === "agent") {
      record = {
        ...base,
        role: "agent",
        licenceNumber: payload.licenceNumber || generateId("LIC").toUpperCase(),
        agency: payload.agency || "Independent",
        verificationStatus: "pending",
        rating: 0,
        propertiesListed: 0,
      };
    } else {
      record = {
        ...base,
        role: "customer",
        savedPropertyIds: [],
      } as CustomerRecord;
    }

    await DatabaseService.createUser(record);

    const session: AuthSession = {
      userId: record.userId,
      role: record.role,
      fname: record.fname,
      lname: record.lname,
      email: record.email,
    };
    this.persistSession(session);
    return session;
  },

  logout(): void {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(SESSION_KEY);
  },

  persistSession(session: AuthSession): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  },

  getPersistedSession(): AuthSession | null {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthSession;
    } catch {
      return null;
    }
  },
};
