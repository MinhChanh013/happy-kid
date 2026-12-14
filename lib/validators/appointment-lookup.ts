import { z } from "zod";
import { isValidChildNameQuery, normalizePersonName, normalizePhone } from "@/lib/lookup-normalize";

export const appointmentLookupSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("phone"),
    value: z.string().trim().min(8).max(20)
  }),
  z.object({
    mode: z.literal("child"),
    value: z
      .string()
      .trim()
      .min(5)
      .max(100)
      .refine(isValidChildNameQuery, "Vui lòng nhập đủ họ tên bé (ví dụ: Nguyễn Văn An).")
  })
]);

export type AppointmentLookupInput = z.infer<typeof appointmentLookupSchema>;

export function lookupQueryFromInput(input: AppointmentLookupInput): { phone?: string; childName?: string } {
  if (input.mode === "phone") {
    const phone = normalizePhone(input.value);
    if (!phone) throw new Error("INVALID_PHONE");
    return { phone };
  }
  return { childName: normalizePersonName(input.value) };
}