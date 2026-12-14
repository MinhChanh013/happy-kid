import { PrismaClient } from "@prisma/client";
import { mockHomeWeekSchedule } from "../lib/mock-week-schedule";
import { syncDoctorsFromCatalog } from "../lib/sync-doctors-catalog";
import { ensureSuperAdmin } from "../lib/seed-super-admin";
import { mondayWeekStartYmd } from "../lib/week-schedule-utils";
import { ensureSiteMediaCatalog } from "../lib/site-media";

const prisma = new PrismaClient();

const defaultServices = [
  {
    name: "Khám nhi tổng quát",
    description: "Khám và tư vấn sức khỏe toàn diện cho trẻ.",
    durationMin: 30
  },
  {
    name: "Khám trẻ sơ sinh",
    description: "Theo dõi sức khỏe và sự phát triển ban đầu.",
    durationMin: 30
  },
  {
    name: "Tư vấn dinh dưỡng",
    description: "Tư vấn chế độ dinh dưỡng theo độ tuổi.",
    durationMin: 25
  },
  {
    name: "Tư vấn tiêm chủng",
    description: "Tư vấn lịch tiêm chủng phù hợp cho bé.",
    durationMin: 20
  }
];

function toDate(ymd: string) {
  return new Date(`${ymd}T12:00:00.000Z`);
}

async function main() {
  const superResult = await ensureSuperAdmin(prisma);
  console.log(`Super admin: ${superResult}.`);

  const doctorSync = await syncDoctorsFromCatalog(prisma);
  if (doctorSync.created || doctorSync.updated) {
    console.log(`Doctors: +${doctorSync.created} mới, ${doctorSync.updated} cập nhật từ danh mục.`);
  }

  const count = await prisma.service.count();
  if (count === 0) {
    await prisma.service.createMany({ data: defaultServices });
    console.log(`Seeded ${defaultServices.length} services.`);
  } else {
    console.log(`Services already exist (${count}), skip seed.`);
  }

  try {
    await ensureSiteMediaCatalog();
    console.log("Site media catalog ensured (ảnh giao diện mặc định).");
  } catch (e) {
    console.warn("Bỏ qua seed ảnh giao diện (bảng SiteMedia có thể chưa migrate):", e);
  }

  try {
    const weekStart = mondayWeekStartYmd();
    const weekCount = await prisma.homeWeekDay.count({ where: { weekStart: toDate(weekStart) } });
    if (weekCount === 0) {
      const mock = mockHomeWeekSchedule(weekStart);
      await prisma.homeWeekDay.createMany({
        data: mock.days.map((d) => ({
          weekStart: toDate(weekStart),
          dayDate: toDate(d.dayDate),
          weekday: d.weekday,
          isOpen: d.isOpen,
          hoursLabel: d.hoursLabel,
          note: d.note
        }))
      });
      console.log("Seeded home week schedule for current week.");
    }
  } catch (e) {
    console.warn("Bỏ qua seed lịch tuần (bảng HomeWeekDay có thể chưa migrate):", e);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });