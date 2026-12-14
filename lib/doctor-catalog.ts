/** Đội ngũ mặc định (khớp section trên trang chủ trước đây). */
export const defaultDoctorCatalog = [
  {
    fullName: "BS. Nguyễn Hoàng Thế Nhân",
    title: "Bác sĩ",
    specialty: "Nhi khoa tổng quát",
    description: "Phòng khám nhi Happy Kid · Quy Nhơn",
    avatarUrl: "/images/doctors/bs-nguyen-hoang-the-nhan.jpg"
  },
  {
    fullName: "BS. Trần Thu Hà",
    title: "Bác sĩ",
    specialty: "Dinh dưỡng nhi khoa",
    description: "9 năm kinh nghiệm",
    avatarUrl: null as string | null
  },
  {
    fullName: "BS. Lê Hoàng Nam",
    title: "Bác sĩ",
    specialty: "Nhi khoa",
    description: "8 năm kinh nghiệm",
    avatarUrl: null as string | null
  }
] as const;