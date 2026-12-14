import { clinic } from "@/lib/clinic";

export function ClinicJsonLd() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${clinic.siteUrl}/#website`,
        url: clinic.siteUrl,
        name: clinic.name,
        inLanguage: "vi-VN"
      },
      {
        "@type": "MedicalClinic",
        "@id": `${clinic.siteUrl}/#clinic`,
        name: clinic.name,
        alternateName: ["Happy Kid", "Phòng khám nhi Quy Nhơn"],
        url: clinic.siteUrl,
        telephone: clinic.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: clinic.city,
          addressRegion: clinic.province,
          addressCountry: "VN"
        },
        medicalSpecialty: "Pediatric"
      },
      {
        "@type": "Physician",
        name: clinic.doctorName,
        alternateName: ["Nguyễn Hoàng Thế Nhân"],
        medicalSpecialty: "Pediatrics",
        worksFor: { "@id": `${clinic.siteUrl}/#clinic` }
      }
    ]
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />;
}