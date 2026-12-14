# Happy Kids – Pediatric Clinic

Website giới thiệu phòng khám nhi và đặt lịch khám trực tuyến.

## Yêu cầu

- Node.js 20.9+
- npm
- PostgreSQL/Supabase (chỉ cần khi bật persistence)

## Chạy giao diện

```bash
npm install
cp .env.example .env.local
npm run dev
```

Mở http://localhost:3000.

Giao diện hiện sử dụng dữ liệu mẫu để có thể chạy ngay khi chưa có schema Supabase. API đặt lịch hiện validate dữ liệu và trả về trạng thái demo; chưa ghi dữ liệu thật.

## Kết nối database (Supabase)

1. Supabase Dashboard → **Connect** → **ORM** → **Prisma** — copy `DATABASE_URL` (port **6543**, `pgbouncer=true`) và `DIRECT_URL` (port **5432**).
2. Dán vào **`.env.local`** (Next.js ưu tiên file này hơn `.env`). User dạng `postgres.[project-ref]`, không phải chỉ `postgres`.
3. Nếu mật khẩu có ký tự đặc biệt (`@`, `#`, `%`…), cần **URL-encode** phần mật khẩu trong connection string.
4. Kiểm tra: `npm run db:check` → phải in `Kết nối OK`.
5. Lần đầu: `npm run db:generate`, `npx prisma migrate deploy`, `npm run db:seed`.
6. **Restart** `npm run dev` sau khi đổi `.env.local`.

Lỗi `Authentication failed ... credentials for postgres are not valid` = sai mật khẩu hoặc URL cũ — reset mật khẩu DB trên Supabase và cập nhật lại hai biến trên.

## Các trang

- `/` – Trang chủ
- `/dat-lich` – Đặt lịch khám (UI demo)
- `/tra-cuu-lich` – Tra cứu lịch (UI demo, chưa gửi OTP)
- `/admin` – Dashboard quản trị (UI demo)
- `/admin/lich-kham` – Quản lý lịch bác sĩ (UI demo)
- `/admin/benh-nhan` – Danh sách lịch khám trong ngày (UI demo)

## Bảo mật – trạng thái hiện tại

Đã có:
- API route mẫu có Zod validation.
- Secret chỉ đọc từ biến môi trường server.
- Không đưa thông tin bệnh nhi thật vào dữ liệu demo.
- Security headers cơ bản trong `next.config.ts`.

Chưa triển khai, không được xem là production-ready:
- Đăng nhập admin, session cookie và RBAC.
- OTP thật, hash OTP, giới hạn số lần thử và rate limit phân tán.
- CAPTCHA/chống bot.
- Database persistence và transaction chống double booking.
- RLS policies, backup, audit log và kiểm thử bảo mật.

Không dùng trang demo này để tiếp nhận dữ liệu sức khỏe thật trước khi hoàn thiện các mục trên.
