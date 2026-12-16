import { clinic } from "@/lib/clinic";
import { SEO_LOGO_PATH } from "@/lib/seo/assets";
import { doctorPlainName } from "@/lib/seo/copy";

export function ClinicJsonLd() {
  const logoUrl = `${clinic.siteUrl}${SEO_LOGO_PATH}`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${clinic.siteUrl}/#website`,
        url: clinic.siteUrl,
        name: "Happy Kid",
        alternateName: [clinic.name, "Phòng khám nhi Happy Kid", "Happy Kids Pediatric Clinic"],
        inLanguage: "vi-VN",
        publisher: { "@id": `${clinic.siteUrl}/#clinic` }
      },
      {
        "@type": "MedicalClinic",
        "@id": `${clinic.siteUrl}/#clinic`,
        name: clinic.name,
        alternateName: ["Happy Kid", "Phòng khám nhi Quy Nhơn", "Happy Kids"],
        url: clinic.siteUrl,
        logo: logoUrl,
        image: logoUrl,
        telephone: clinic.phone,
        email: clinic.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: clinic.address,
          addressLocality: clinic.city,
          addressRegion: clinic.province,
          addressCountry: "VN"
        },
        openingHours: "Mo-Sa 08:00-17:00",
        medicalSpecialty: "Pediatric",
        sameAs: [clinic.social.facebook, clinic.social.zalo]
      },
      {
        "@type": "Physician",
        "@id": `${clinic.siteUrl}/#physician-nhan`,
        name: doctorPlainName,
        alternateName: [clinic.doctorName, clinic.doctorShort, "BS Nguyễn Hoàng Thế Nhân"],
        medicalSpecialty: "Pediatrics",
        knowsAbout: ["Nhi khoa", "Khám nhi tổng quát"],
        worksFor: { "@id": `${clinic.siteUrl}/#clinic` },
        url: `${clinic.siteUrl}/#bac-si`
      }
    ]
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />;
}