import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, CalendarDays, Clock3, Moon, Stethoscope } from "lucide-react";
import { Reveal } from "@/components/reveal";
import type { HomeWeekScheduleDto } from "@/lib/week-schedule-utils";
import type { ClinicHoursSlotDisplay } from "@/lib/clinic-hours-slots";
import { formatFullDateSlashVn } from "@/lib/week-schedule-utils";

export function WeekScheduleBoard({ schedule }: { schedule: HomeWeekScheduleDto }) {
  const openDays = schedule.days.filter((d) => d.isOpen).length;

  return (
    <div className="week-schedule-wrap">
      <Reveal>
        <div className="week-schedule-meta">
          <WeekMetaChip icon={<CalendarDays size={18} />} label="Tuần hiện tại" value={schedule.weekRangeLabel} />
          <WeekMetaChip icon={<Clock3 size={18} />} label="Ngày tiếp nhận" value={`${openDays} / 7 ngày`} />
        </div>
      </Reveal>

      <div className="week-schedule-grid">
        {schedule.days.map((day, i) => (
          <Reveal key={day.dayDate} delay={i * 0.05}>
            <article
              className={`week-day-card ${day.isToday ? "is-today" : ""} ${day.isOpen ? "is-open" : "is-closed"}`}
            >
              <header className="week-day-head">
                <span className="week-day-name">{day.weekdayName}</span>
                <time className="week-day-date" dateTime={day.dayDate}>
                  {formatFullDateSlashVn(day.dayDate)}
                </time>
              </header>
              {day.isToday ? <span className="week-today-pill">Hôm nay</span> : null}
              <WeekDaySlots slots={day.hourSlots} isOpen={day.isOpen} />
              {day.note ? <p className="week-day-note">{day.note}</p> : null}
              <footer className="week-day-foot">
                {day.isOpen ? (
                  <span className="week-status week-status-open">Đang mở lịch</span>
                ) : (
                  <span className="week-status week-status-closed">
                    <Moon size={12} /> Nghỉ
                  </span>
                )}
              </footer>
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.15}>
        <div className="week-schedule-cta">
          <p>Ba mẹ chọn ngày phù hợp trong tuần và đặt lịch trực tuyến — phòng khám xác nhận qua điện thoại.</p>
          <Link href="/dat-lich" className="button button-blue">
            Đặt lịch khám <ArrowRight size={17} />
          </Link>
        </div>
      </Reveal>
    </div>
  );
}

function WeekDaySlots({ slots, isOpen }: { slots: ClinicHoursSlotDisplay[]; isOpen: boolean }) {
  if (!isOpen) {
    return (
      <div className="week-day-slots week-day-slots--closed" aria-label="Nghỉ khám">
        <span className="week-day-slots__closed-label">Nghỉ khám</span>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="week-day-slots week-day-slots--empty">
        <span>Đang cập nhật giờ</span>
      </div>
    );
  }

  return (
    <ul className="week-day-slots">
      {slots.map((slot, index) => (
        <li className="week-day-slot" key={`${slot.start}-${slot.end}-${index}`}>
          <span className="week-day-slot__time">
            {slot.start}
            <span className="week-day-slot__dash" aria-hidden>
              –
            </span>
            {slot.end}
          </span>
          {slot.doctorName?.trim() ? (
            <span className="week-day-slot__doctor">
              <Stethoscope size={12} aria-hidden />
              {slot.doctorName.trim()}
            </span>
          ) : (
            <span className="week-day-slot__doctor week-day-slot__doctor--muted">Chưa gán bác sĩ</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function WeekMetaChip({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="week-meta-chip">
      <span className="week-meta-icon">{icon}</span>
      <span>
        <small>{label}</small>
        <b>{value}</b>
      </span>
    </div>
  );
}