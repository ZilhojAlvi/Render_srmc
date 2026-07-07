import { BookingRecord, BookingStatus, PaymentMethod, PaymentRecord, Property } from "@/types";
import { DatabaseService } from "./DatabaseService";
import { BookingModel, PaymentModel } from "@/lib/oop/Booking";
import { generateId, generateTxnRef } from "@/lib/utils/id";

export const BookingService = {
  async listAll(): Promise<BookingRecord[]> {
    return DatabaseService.getBookings();
  },

  async listByCustomer(customerId: string): Promise<BookingRecord[]> {
    return DatabaseService.getBookingsByCustomer(customerId);
  },

  async listByAgent(agentId: string): Promise<BookingRecord[]> {
    return DatabaseService.getBookingsByAgent(agentId);
  },

  /** Step 1 of the booking flow: create a pending booking after availability check. */
  async createBooking(params: {
    property: Property;
    customerId: string;
    moveInDate: string;
    notes?: string;
  }): Promise<BookingRecord> {
    const { property, customerId, moveInDate, notes } = params;

    if (property.status !== "available") {
      throw new Error("This property is no longer available for booking.");
    }

    const now = new Date().toISOString();
    const record: BookingRecord = {
      bookingId: generateId("b"),
      propertyId: property.propertyId,
      customerId,
      agentId: property.agentId,
      bookingDate: now,
      moveInDate,
      status: "pending",
      totalAmount: property.price,
      notes,
      createdAt: now,
      updatedAt: now,
    };

    const created = await DatabaseService.createBooking(record);
    return created;
  },

  async updateStatus(bookingId: string, status: BookingStatus): Promise<BookingRecord> {
    const existing = await DatabaseService.getBookingById(bookingId);
    if (!existing) throw new Error("Booking not found.");
    const model = new BookingModel(existing);
    const updatedRecord =
      status === "confirmed"
        ? model.confirmBooking()
        : status === "cancelled"
        ? model.cancelBooking()
        : { ...existing, status };
    return DatabaseService.updateBooking(bookingId, updatedRecord);
  },

  /** Step 2: simulate a payment gateway transaction and verify it. */
  async processPayment(params: {
    bookingId: string;
    customerId: string;
    amount: number;
    method: PaymentMethod;
  }): Promise<PaymentRecord> {
    const { bookingId, customerId, amount, method } = params;
    const record: PaymentRecord = {
      paymentId: generateId("pay"),
      bookingId,
      customerId,
      amount,
      paymentDate: new Date().toISOString(),
      method,
      status: "pending",
      transactionRef: generateTxnRef(),
    };

    const model = new PaymentModel(record);
    const status = model.verifyStatus();
    const finalRecord = { ...record, status };

    const saved = await DatabaseService.createPayment(finalRecord);

    if (status === "success") {
      await this.updateStatus(bookingId, "confirmed");
      const booking = await DatabaseService.getBookingById(bookingId);
      if (booking) {
        await DatabaseService.updateProperty(booking.propertyId, { status: "booked" });
      }
    }

    return saved;
  },

  async cancelBooking(bookingId: string): Promise<BookingRecord> {
    return this.updateStatus(bookingId, "cancelled");
  },
};
