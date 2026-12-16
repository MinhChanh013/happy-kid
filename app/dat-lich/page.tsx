import { BookingForm } from "@/components/booking-form";
import { getDoctorsForUI } from "@/lib/get-doctors-for-ui";
import { getServicesForUI } from "@/lib/get-services-for-ui";
import { baseMetadata } from "@/lib/seo/metadata";

export const revalidate = 60;

export const metadata = baseMetadata({
  title: "Đặt lịch khám",
  description:
    "Đặt lịch khám nhi Happy Kid tại Quy Nhơn Đông, Gia Lai. Bác sĩ Nguyễn Hoàng Thế Nhân — chọn dịch vụ, bác sĩ và khung giờ.",
  alternates: { canonical: "/dat-lich" }
});

export default async function BookingPage() {
  const [services, doctors] = await Promise.all([getServicesForUI(), getDoctorsForUI()]);

  return (
    <div className="page-shell">
      <div className="container narrow">
        <div className="page-heading">
          <span className="eyebrow">HAPPY KID · QUY NHƠN · ĐẶT LỊCH</span>
          <h1>
            Đặt lịch khám <em>cho bé.</em>
          </h1>
          <p>Chọn dịch vụ từ phòng khám, bác sĩ và thời gian phù hợp. Ba mẹ chưa cần tạo tài khoản.</p>
        </div>
        <BookingForm services={services} doctors={doctors} />
      </div>
    </div>
  );
}