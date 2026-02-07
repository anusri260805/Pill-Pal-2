import { z } from 'zod';
import { insertUserSchema, insertMedicineSchema, insertTrackingSchema, insertDoctorSchema, insertContactSchema, medicines, medicineTracking, doctors, emergencyContacts } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/register' as const,
      input: insertUserSchema,
      responses: {
        201: z.object({ id: z.number(), username: z.string() }),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: insertUserSchema,
      responses: {
        200: z.object({ id: z.number(), username: z.string() }),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.void(),
      },
    },
    user: {
      method: 'GET' as const,
      path: '/api/user' as const,
      responses: {
        200: z.object({ id: z.number(), username: z.string() }),
        401: errorSchemas.unauthorized,
      },
    },
  },
  medicines: {
    list: {
      method: 'GET' as const,
      path: '/api/medicines' as const,
      responses: {
        200: z.array(z.custom<typeof medicines.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/medicines' as const,
      input: insertMedicineSchema,
      responses: {
        201: z.custom<typeof medicines.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/medicines/:id' as const,
      input: insertMedicineSchema.partial(),
      responses: {
        200: z.custom<typeof medicines.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/medicines/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  tracking: {
    list: {
      method: 'GET' as const,
      path: '/api/tracking' as const,
      responses: {
        200: z.array(z.custom<typeof medicineTracking.$inferSelect>()),
      },
    },
    log: {
      method: 'POST' as const,
      path: '/api/tracking' as const,
      input: insertTrackingSchema,
      responses: {
        201: z.custom<typeof medicineTracking.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  doctors: {
    list: {
      method: 'GET' as const,
      path: '/api/doctors' as const,
      responses: {
        200: z.array(z.custom<typeof doctors.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/doctors' as const,
      input: insertDoctorSchema,
      responses: {
        201: z.custom<typeof doctors.$inferSelect>(),
      },
    },
  },
  contacts: {
    list: {
      method: 'GET' as const,
      path: '/api/contacts' as const,
      responses: {
        200: z.array(z.custom<typeof emergencyContacts.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/contacts' as const,
      input: insertContactSchema,
      responses: {
        201: z.custom<typeof emergencyContacts.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
