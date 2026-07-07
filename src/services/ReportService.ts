import { AgentRecord, CustomerRecord, AdminRecord, SystemReport } from "@/types";
import { DatabaseService } from "./DatabaseService";
import { Admin } from "@/lib/oop/User";

export const ReportService = {
  async generate(): Promise<SystemReport> {
    const [users, properties, bookings, payments] = await Promise.all([
      DatabaseService.getUsers(),
      DatabaseService.getProperties(),
      DatabaseService.getBookings(),
      DatabaseService.getPayments(),
    ]);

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

    return admin.generateSystemReport({
      users: users as (CustomerRecord | AgentRecord | AdminRecord)[],
      properties,
      bookings,
      payments,
    });
  },
};
