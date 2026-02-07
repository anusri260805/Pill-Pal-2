import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const medicines = pgTable("medicines", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  dosage: text("dosage").notNull(), // Description e.g., "10mg"
  type: text("type").notNull(), // Tablet, Syrup, Injection
  
  // Schedule flags
  morning: boolean("morning").default(false),
  afternoon: boolean("afternoon").default(false),
  night: boolean("night").default(false),
  
  // Time & Duration
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  
  // Stock Management
  totalTablets: integer("total_tablets").default(0),
  lowStockThreshold: integer("low_stock_threshold").default(5),
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const medicineTracking = pgTable("medicine_tracking", {
  id: serial("id").primaryKey(),
  medicineId: integer("medicine_id").notNull(),
  userId: integer("user_id").notNull(),
  takenAt: timestamp("taken_at").defaultNow(),
  status: text("status").notNull(), // 'taken', 'missed', 'snoozed'
  scheduledTime: text("scheduled_time"), // e.g. "morning", "afternoon", "night"
  date: date("date").defaultNow(),
});

export const doctors = pgTable("doctors", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  hospital: text("hospital"),
  contact: text("contact"),
  // We'll store a base64 string or URL for the prescription for MVP simplicity
  prescriptionImage: text("prescription_image"),
});

export const emergencyContacts = pgTable("emergency_contacts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  relation: text("relation"),
});

// Schemas
export const insertUserSchema = createInsertSchema(users);
export const insertMedicineSchema = createInsertSchema(medicines).omit({ id: true, createdAt: true, userId: true });
export const insertTrackingSchema = createInsertSchema(medicineTracking).omit({ id: true, takenAt: true, userId: true });
export const insertDoctorSchema = createInsertSchema(doctors).omit({ id: true, userId: true });
export const insertContactSchema = createInsertSchema(emergencyContacts).omit({ id: true, userId: true });

// Types
export type User = typeof users.$inferSelect;
export type Medicine = typeof medicines.$inferSelect;
export type Tracking = typeof medicineTracking.$inferSelect;
export type Doctor = typeof doctors.$inferSelect;
export type Contact = typeof emergencyContacts.$inferSelect;
