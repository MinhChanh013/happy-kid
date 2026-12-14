import type { ReactNode } from "react";

/** Login ngoài (dashboard); shell bọc ở `(dashboard)/layout`. */
export function AdminLayoutGate({ children }: { children: ReactNode }) {
  return children;
}