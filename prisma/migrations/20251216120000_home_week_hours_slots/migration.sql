-- Khung giờ + bác sĩ tuỳ chọn từng khung
ALTER TABLE "HomeWeekDay" ADD COLUMN IF NOT EXISTS "hoursSlots" JSONB;