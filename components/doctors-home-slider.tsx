"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { DoctorAvatar } from "@/components/doctor-avatar";
import type { PublicDoctorCard } from "@/lib/doctor-display";

const AUTO_MS = 3000;

function slidesPerViewForWidth(width: number): number {
  if (width < 640) return 1;
  if (width < 1050) return 2;
  return 3;
}

export function DoctorsHomeSlider({ doctors }: { doctors: PublicDoctorCard[] }) {
  const [slidesPerView, setSlidesPerView] = useState(3);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setSlidesPerView(slidesPerViewForWidth(window.innerWidth));
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const maxIndex = Math.max(0, doctors.length - slidesPerView);
  const pageCount = maxIndex + 1;
  const showControls = doctors.length > slidesPerView;

  useEffect(() => {
    setIndex((i) => Math.min(i, maxIndex));
  }, [maxIndex]);

  const go = useCallback(
    (delta: number) => {
      if (maxIndex === 0) return;
      setIndex((i) => {
        const next = i + delta;
        if (next > maxIndex) return 0;
        if (next < 0) return maxIndex;
        return next;
      });
    },
    [maxIndex]
  );

  const goTo = useCallback(
    (target: number) => {
      setIndex(Math.max(0, Math.min(maxIndex, target)));
    },
    [maxIndex]
  );

  useEffect(() => {
    if (!showControls || paused || reduceMotion) return;
    const id = window.setInterval(() => go(1), AUTO_MS);
    return () => window.clearInterval(id);
  }, [showControls, paused, reduceMotion, go, slidesPerView]);

  if (doctors.length === 0) {
    return <p className="doctor-slider__empty">Đội ngũ bác sĩ đang được cập nhật.</p>;
  }

  const trackStyle = {
    "--doctor-slides-per-view": slidesPerView,
    "--doctor-slider-index": index
  } as CSSProperties;

  return (
    <div
      className="doctor-slider"
      ref={rootRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setPaused(false);
      }}
    >
      <div className="doctor-slider__frame">
        <div className="doctor-slider__viewport-wrap">
          <div className="doctor-slider__viewport" aria-live="polite">
            <div className="doctor-slider__track" style={trackStyle}>
              {doctors.map((doctor) => (
                <div className="doctor-slider__slide" key={doctor.id}>
                  <article className="doctor-card">
                    <DoctorAvatar
                      name={doctor.name}
                      initials={doctor.initials}
                      photo={doctor.photo}
                      imageSizes="(max-width: 640px) 88vw, (max-width: 1050px) 44vw, 28vw"
                    />
                    <div className="doctor-info">
                      <span className="doctor-label">BÁC SĨ NHI · QUY NHƠN</span>
                      <h3>{doctor.name}</h3>
                      <p>{doctor.specialty}</p>
                      <small>{doctor.experience}</small>
                      <Link href="/dat-lich">
                        Xem lịch khám <ArrowRight size={15} />
                      </Link>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>

          {showControls ? (
            <>
              <button
                type="button"
                className="doctor-slider__nav doctor-slider__nav--overlay doctor-slider__nav--prev"
                aria-label="Bác sĩ trước"
                onClick={() => go(-1)}
              >
                <ChevronLeft size={22} aria-hidden />
              </button>
              <button
                type="button"
                className="doctor-slider__nav doctor-slider__nav--overlay doctor-slider__nav--next"
                aria-label="Bác sĩ tiếp theo"
                onClick={() => go(1)}
              >
                <ChevronRight size={22} aria-hidden />
              </button>
            </>
          ) : null}
        </div>
      </div>

      {showControls ? (
        <div className="doctor-slider__dots" role="tablist" aria-label="Chọn nhóm bác sĩ">
          {Array.from({ length: pageCount }, (_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Nhóm bác sĩ ${i + 1}`}
              className={`doctor-slider__dot${i === index ? " is-active" : ""}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}