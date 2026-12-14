"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

type NavAction = {
  "aria-label": string;
  href?: string;
  onClick?: () => void;
};

function WeekNavButton({ action, children }: { action: NavAction; children: ReactNode }) {
  if (action.href) {
    return (
      <Link href={action.href} className="admin-action" aria-label={action["aria-label"]}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className="admin-action" aria-label={action["aria-label"]} onClick={action.onClick}>
      {children}
    </button>
  );
}

export function AdminWeekNavToolbar({
  rangeLabel,
  prev,
  next,
  currentWeek
}: {
  rangeLabel: string;
  prev: NavAction;
  next: NavAction;
  currentWeek: NavAction & { label?: string };
}) {
  const currentLabel = currentWeek.label ?? "Về tuần hiện tại";

  const currentControl = currentWeek.href ? (
    <Link href={currentWeek.href} className="text-link week-admin-toolbar__current">
      {currentLabel}
    </Link>
  ) : (
    <button type="button" className="text-link week-admin-toolbar__current" onClick={currentWeek.onClick}>
      {currentLabel}
    </button>
  );

  return (
    <div className="admin-panel week-admin-toolbar">
      <div className="week-admin-toolbar__center">
        <WeekNavButton action={prev}>
          <ChevronLeft size={16} />
        </WeekNavButton>
        <b className="week-admin-range">{rangeLabel}</b>
        <WeekNavButton action={next}>
          <ChevronRight size={16} />
        </WeekNavButton>
      </div>
      {currentControl}
    </div>
  );
}