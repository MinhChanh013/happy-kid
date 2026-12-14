"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ClinicGalleryItem } from "@/lib/clinic-gallery";

const AUTO_MS = 5000;

function slidesPerViewForWidth(width: number): number {
  if (width < 640) return 1;
  if (width < 900) return 2;
  if (width < 1100) return 3;
  return 4;
}

export function ClinicGallerySlider({ items }: { items: ClinicGalleryItem[] }) {
  const [slidesPerView, setSlidesPerView] = useState(4);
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

  const maxIndex = Math.max(0, items.length - slidesPerView);
  const pageCount = maxIndex + 1;
  const showControls = items.length > slidesPerView;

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

  if (items.length === 0) {
    return <p className="gallery-slider__empty">Hình ảnh không gian phòng khám đang được cập nhật.</p>;
  }

  const trackStyle = {
    "--gallery-slides-per-view": slidesPerView,
    "--gallery-slider-index": index
  } as CSSProperties;

  return (
    <div
      className="gallery-slider"
      ref={rootRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setPaused(false);
      }}
    >
      <div className="gallery-slider__frame">
        <div className="gallery-slider__viewport-wrap">
          <div className="gallery-slider__viewport" aria-live="polite">
            <div className="gallery-slider__track" style={trackStyle}>
              {items.map((item) => (
                <div className="gallery-slider__slide" key={item.id}>
                  <article className="gallery-square-card">
                    <div className="gallery-square-media">
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        sizes="(max-width:640px) 88vw, (max-width:900px) 45vw, 22vw"
                      />
                    </div>
                    <div className="gallery-square-copy">
                      <h3>{item.title}</h3>
                      <p>{item.caption}</p>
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
                className="gallery-slider__nav gallery-slider__nav--overlay gallery-slider__nav--prev"
                aria-label="Ảnh trước"
                onClick={() => go(-1)}
              >
                <ChevronLeft size={22} aria-hidden />
              </button>
              <button
                type="button"
                className="gallery-slider__nav gallery-slider__nav--overlay gallery-slider__nav--next"
                aria-label="Ảnh tiếp theo"
                onClick={() => go(1)}
              >
                <ChevronRight size={22} aria-hidden />
              </button>
            </>
          ) : null}
        </div>
      </div>

      {showControls ? (
        <div className="gallery-slider__dots" role="tablist" aria-label="Chọn nhóm ảnh gallery">
          {Array.from({ length: pageCount }, (_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Nhóm ảnh ${i + 1}`}
              className={`gallery-slider__dot${i === index ? " is-active" : ""}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}