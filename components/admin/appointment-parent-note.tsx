type Props = {
  note: string | null | undefined;
  variant?: "table" | "inline";
};

export function AppointmentParentNote({ note, variant = "table" }: Props) {
  const text = note?.trim();
  if (!text) {
    return (
      <span className={`admin-appointment-note admin-appointment-note--empty admin-appointment-note--${variant}`}>
        Không có ghi chú
      </span>
    );
  }

  return (
    <div className={`admin-appointment-note admin-appointment-note--has admin-appointment-note--${variant}`}>
      <span className="admin-appointment-note__label">Ghi chú phụ huynh</span>
      <p className="admin-appointment-note__text">{text}</p>
    </div>
  );
}