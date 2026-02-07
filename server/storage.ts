import { users, medicines, medicineTracking, doctors, emergencyContacts } from "@shared/schema";
import type { User, InsertUser, Medicine, Tracking, Doctor, Contact } from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  sessionStore: session.Store;

  // Medicines
  getMedicines(userId: number): Promise<Medicine[]>;
  getMedicine(id: number): Promise<Medicine | undefined>;
  createMedicine(userId: number, medicine: Omit<Medicine, "id" | "createdAt" | "userId">): Promise<Medicine>;
  updateMedicine(id: number, medicine: Partial<Medicine>): Promise<Medicine>;
  deleteMedicine(id: number): Promise<void>;

  // Tracking
  getTracking(userId: number): Promise<Tracking[]>;
  logTracking(userId: number, tracking: Omit<Tracking, "id" | "userId" | "takenAt">): Promise<Tracking>;

  // Doctors
  getDoctors(userId: number): Promise<Doctor[]>;
  createDoctor(userId: number, doctor: Omit<Doctor, "id" | "userId">): Promise<Doctor>;

  // Contacts
  getContacts(userId: number): Promise<Contact[]>;
  createContact(userId: number, contact: Omit<Contact, "id" | "userId">): Promise<Contact>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getMedicines(userId: number): Promise<Medicine[]> {
    return db.select().from(medicines).where(eq(medicines.userId, userId));
  }

  async getMedicine(id: number): Promise<Medicine | undefined> {
    const [medicine] = await db.select().from(medicines).where(eq(medicines.id, id));
    return medicine;
  }

  async createMedicine(userId: number, medicine: Omit<Medicine, "id" | "createdAt" | "userId">): Promise<Medicine> {
    const [newMedicine] = await db
      .insert(medicines)
      .values({ ...medicine, userId })
      .returning();
    return newMedicine;
  }

  async updateMedicine(id: number, updates: Partial<Medicine>): Promise<Medicine> {
    const [updated] = await db
      .update(medicines)
      .set(updates)
      .where(eq(medicines.id, id))
      .returning();
    return updated;
  }

  async deleteMedicine(id: number): Promise<void> {
    await db.delete(medicines).where(eq(medicines.id, id));
  }

  async getTracking(userId: number): Promise<Tracking[]> {
    return db.select().from(medicineTracking).where(eq(medicineTracking.userId, userId)).orderBy(desc(medicineTracking.takenAt));
  }

  async logTracking(userId: number, tracking: Omit<Tracking, "id" | "userId" | "takenAt">): Promise<Tracking> {
    const [log] = await db
      .insert(medicineTracking)
      .values({ ...tracking, userId })
      .returning();
    return log;
  }

  async getDoctors(userId: number): Promise<Doctor[]> {
    return db.select().from(doctors).where(eq(doctors.userId, userId));
  }

  async createDoctor(userId: number, doctor: Omit<Doctor, "id" | "userId">): Promise<Doctor> {
    const [newDoctor] = await db
      .insert(doctors)
      .values({ ...doctor, userId })
      .returning();
    return newDoctor;
  }

  async getContacts(userId: number): Promise<Contact[]> {
    return db.select().from(emergencyContacts).where(eq(emergencyContacts.userId, userId));
  }

  async createContact(userId: number, contact: Omit<Contact, "id" | "userId">): Promise<Contact> {
    const [newContact] = await db
      .insert(emergencyContacts)
      .values({ ...contact, userId })
      .returning();
    return newContact;
  }
}

export const storage = new DatabaseStorage();
