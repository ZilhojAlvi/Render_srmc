import { AgentRecord, UserRecord } from "@/types";
import { DatabaseService } from "./DatabaseService";
import { Admin } from "@/lib/oop/User";

export const UserService = {
  async list(): Promise<UserRecord[]> {
    return DatabaseService.getUsers();
  },

  async getById(id: string): Promise<UserRecord | undefined> {
    return DatabaseService.getUserById(id);
  },

  async setActive(userId: string, isActive: boolean): Promise<UserRecord> {
    return DatabaseService.updateUser(userId, { isActive });
  },

  async verifyAgent(agentId: string, approve: boolean): Promise<UserRecord> {
    const record = await DatabaseService.getUserById(agentId);
    if (!record || record.role !== "agent") throw new Error("Agent not found.");
    const admin = new Admin({
      userId: "system",
      fname: "System",
      lname: "",
      email: "system@srems.com",
      password: "",
      phone: "",
      isActive: true,
      role: "admin",
      department: "Automated",
      createdAt: new Date().toISOString(),
    });
    const updated = admin.verifyAgent(record as AgentRecord, approve);
    return DatabaseService.updateUser(agentId, updated);
  },

  async updateProfile(userId: string, updates: Partial<UserRecord>): Promise<UserRecord> {
    return DatabaseService.updateUser(userId, updates);
  },
};
