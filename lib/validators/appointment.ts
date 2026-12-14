import { z } from "zod";
import { normalizePhone } from "@/lib/lookup-normalize";

const isoDateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày không hợp lệ");
const timeHm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Giờ không hợp lệ");

export const createAppointmentSchema = z.object({
  parentName: z.string().trim().min(2).max(100),
  parentPhone: z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      if (!normalizePhone(val)) {
        ctx.addIssue({ code: "custom", message: "Số điện thoại không hợp lệ" });
      }
    })
    .transform((val) => normalizePhone(val)!),
  childName: z.string().trim().min(2).max(100),
  childBirthDate: z
    .union([isoDateString, z.literal("")])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  doctorId: z.string().min(1).max(64),
  serviceId: z.string().min(1).max(64),
  appointmentDate: isoDateString,
  startTime: timeHm,
  parentNote: z.string().trim().max(500).optional()
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;