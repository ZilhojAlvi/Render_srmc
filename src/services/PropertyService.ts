import { Property, PropertyFilters } from "@/types";
import { DatabaseService } from "./DatabaseService";
import { createPropertyModel } from "@/lib/oop/Property";
import { generateId } from "@/lib/utils/id";

export const PropertyService = {
  async list(): Promise<Property[]> {
    return DatabaseService.getProperties();
  },

  async getById(id: string): Promise<Property | undefined> {
    return DatabaseService.getPropertyById(id);
  },

  async listByAgent(agentId: string): Promise<Property[]> {
    return DatabaseService.getPropertiesByAgent(agentId);
  },

  /** Applies the full PropertyFilters object (keyword, type, price range, etc.) */
  async search(filters: PropertyFilters): Promise<Property[]> {
    const all = await DatabaseService.getProperties();
    let results = [...all];

    if (filters.keyword) {
      const q = filters.keyword.toLowerCase();
      results = results.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (filters.type && filters.type !== "all") {
      results = results.filter((p) => p.type === filters.type);
    }
    if (filters.purpose && filters.purpose !== "all") {
      results = results.filter((p) => p.purpose === filters.purpose);
    }
    if (filters.city) {
      results = results.filter((p) => p.city.toLowerCase() === filters.city!.toLowerCase());
    }
    if (typeof filters.minPrice === "number") {
      results = results.filter((p) => p.price >= filters.minPrice!);
    }
    if (typeof filters.maxPrice === "number") {
      results = results.filter((p) => p.price <= filters.maxPrice!);
    }
    if (typeof filters.minSquareFeet === "number") {
      results = results.filter((p) => p.squareFeet >= filters.minSquareFeet!);
    }
    if (typeof filters.minBeds === "number") {
      results = results.filter(
        (p) => p.type === "residential" && p.bedrooms >= filters.minBeds!
      );
    }
    if (typeof filters.minBaths === "number") {
      results = results.filter(
        (p) => p.type === "residential" && p.bathrooms >= filters.minBaths!
      );
    }
    if (filters.status && filters.status !== "all") {
      results = results.filter((p) => p.status === filters.status);
    }

    switch (filters.sortBy) {
      case "price_asc":
        results.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        results.sort((a, b) => b.price - a.price);
        break;
      case "size_desc":
        results.sort((a, b) => b.squareFeet - a.squareFeet);
        break;
      case "newest":
      default:
        results.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }

    return results;
  },

  async create(data: Omit<Property, "propertyId" | "createdAt" | "updatedAt">): Promise<Property> {
    const now = new Date().toISOString();
    const property = {
      ...data,
      propertyId: generateId("p"),
      createdAt: now,
      updatedAt: now,
    } as Property;
    return DatabaseService.createProperty(property);
  },

  async update(id: string, updates: Partial<Property>): Promise<Property> {
    return DatabaseService.updateProperty(id, { ...updates, updatedAt: new Date().toISOString() });
  },

  async remove(id: string): Promise<void> {
    return DatabaseService.deleteProperty(id);
  },

  /** Computes tax for a given property using the polymorphic OOP model. */
  calculateTax(property: Property): number {
    return createPropertyModel(property).calculateTax();
  },
};
