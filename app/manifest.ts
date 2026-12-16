import type { MetadataRoute } from "next";
import { clinic } from "@/lib/clinic";
import { SEO_LOGO_PATH } from "@/lib/seo/assets";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: clinic.name,
    short_name: "Happy Kid",
    description: `Phòng khám nhi Happy Kid – ${clinic.city}`,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#f5c518",
    lang: "vi",
    icons: [
      {
        src: SEO_LOGO_PATH,
        sizes: "512x512",
        type: "image/png",
        purpose: "any"
      }
    ]
  };
}