import Image from "next/image";

export function DoctorAvatar({
  name,
  initials,
  photo,
  imageSizes = "92px"
}: {
  name: string;
  initials: string;
  photo?: string;
  imageSizes?: string;
}) {
  if (photo) {
    return (
      <div className="doctor-avatar doctor-avatar-photo">
        <Image src={photo} alt={name} fill sizes={imageSizes} />
      </div>
    );
  }

  return <div className="doctor-avatar">{initials}</div>;
}