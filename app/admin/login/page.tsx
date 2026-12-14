import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="admin-app admin-login-app" aria-busy="true">
          <p className="admin-muted admin-login-app__legal">Đang tải...</p>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}