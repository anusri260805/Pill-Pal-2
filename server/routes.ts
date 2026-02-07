import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  // Middleware to ensure user is authenticated
  const requireAuth = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ message: "Unauthorized" });
  };

  // Auth Routes (handled by setupAuth largely, but exposing status)
  app.get(api.auth.user.path, (req, res) => {
    if (req.isAuthenticated()) {
      return res.json(req.user);
    }
    res.status(401).send("Not logged in");
  });

  // Medicines
  app.get(api.medicines.list.path, requireAuth, async (req, res) => {
    const meds = await storage.getMedicines(req.user!.id);
    res.json(meds);
  });

  app.post(api.medicines.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.medicines.create.input.parse(req.body);
      const med = await storage.createMedicine(req.user!.id, input);
      res.status(201).json(med);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.medicines.update.path, requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.medicines.update.input.parse(req.body);
      
      // Verify ownership
      const existing = await storage.getMedicine(id);
      if (!existing || existing.userId !== req.user!.id) {
        return res.status(404).json({ message: "Medicine not found" });
      }

      const updated = await storage.updateMedicine(id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.medicines.delete.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    const existing = await storage.getMedicine(id);
    if (!existing || existing.userId !== req.user!.id) {
      return res.status(404).json({ message: "Medicine not found" });
    }
    await storage.deleteMedicine(id);
    res.status(204).end();
  });

  // Tracking
  app.get(api.tracking.list.path, requireAuth, async (req, res) => {
    const logs = await storage.getTracking(req.user!.id);
    res.json(logs);
  });

  app.post(api.tracking.log.path, requireAuth, async (req, res) => {
    try {
      const input = api.tracking.log.input.parse(req.body);
      const log = await storage.logTracking(req.user!.id, input);
      
      // If status is 'taken', decrement stock
      if (input.status === 'taken') {
        const med = await storage.getMedicine(input.medicineId);
        if (med && med.totalTablets && med.totalTablets > 0) {
          await storage.updateMedicine(med.id, { totalTablets: med.totalTablets - 1 });
        }
      }

      res.status(201).json(log);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Doctors
  app.get(api.doctors.list.path, requireAuth, async (req, res) => {
    const docs = await storage.getDoctors(req.user!.id);
    res.json(docs);
  });

  app.post(api.doctors.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.doctors.create.input.parse(req.body);
      const doc = await storage.createDoctor(req.user!.id, input);
      res.status(201).json(doc);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Contacts
  app.get(api.contacts.list.path, requireAuth, async (req, res) => {
    const contacts = await storage.getContacts(req.user!.id);
    res.json(contacts);
  });

  app.post(api.contacts.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.contacts.create.input.parse(req.body);
      const contact = await storage.createContact(req.user!.id, input);
      res.status(201).json(contact);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Simple seed data if no medicines exist for user
  // This is a bit tricky since we need a user to check.
  // We'll skip auto-seeding for now and rely on manual entry or a dedicated seed script if needed.

  return httpServer;
}
