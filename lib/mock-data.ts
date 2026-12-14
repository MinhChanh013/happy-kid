export type DoctorProfile = {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  initials: string;
  photo?: string;
};

export const doctors: DoctorProfile[] = [
  {
    id: "doctor-1",
    name: "BS. Nguyễn Hoàng Thế Nhân",
    specialty: "Nhi khoa tổng quát",
    experience: "Phòng khám nhi Happy Kid · Quy Nhơn",
    initials: "TN",
    photo: "/images/doctors/bs-nguyen-hoang-the-nhan.jpg"
  },
  { id: "doctor-2", name: "BS. Trần Thu Hà", specialty: "Dinh dưỡng nhi khoa", experience: "9 năm kinh nghiệm", initials: "TH" },
  { id: "doctor-3", name: "BS. Lê Hoàng Nam", specialty: "Nhi khoa", experience: "8 năm kinh nghiệm", initials: "HN" }
];

export const services = [
  { id: "service-1", name: "Khám nhi tổng quát", detail: "Khám và tư vấn sức khỏe toàn diện cho trẻ." },
  { id: "service-2", name: "Khám trẻ sơ sinh", detail: "Theo dõi sức khỏe và sự phát triển ban đầu." },
  { id: "service-3", name: "Tư vấn dinh dưỡng", detail: "Tư vấn chế độ dinh dưỡng theo độ tuổi." },
  { id: "service-4", name: "Tư vấn tiêm chủng", detail: "Tư vấn lịch tiêm chủng phù hợp cho bé." }
];

export const todayAppointments = [
  { code: "HK-1401", child: "Bé Minh Khang", parent: "Nguyễn Thị Mai", phone: "•••• •• 128", time: "08:30", doctor: "BS. Nguyễn Minh Anh", status: "Đã xác nhận" },
  { code: "HK-1402", child: "Bé Gia Hân", parent: "Trần Văn Long", phone: "•••• •• 582", time: "09:00", doctor: "BS. Trần Thu Hà", status: "Chờ xác nhận" },
  { code: "HK-1403", child: "Bé Đức Anh", parent: "Lê Thị Hương", phone: "•••• •• 913", time: "09:30", doctor: "BS. Lê Hoàng Nam", status: "Đã khám" },
  { code: "HK-1404", child: "Bé Bảo Ngọc", parent: "Phạm Minh Tuấn", phone: "•••• •• 440", time: "10:00", doctor: "BS. Nguyễn Minh Anh", status: "Đã hủy" }
];