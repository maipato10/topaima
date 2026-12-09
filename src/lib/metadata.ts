import type { Metadata } from "next";
import { site } from "@/config/site";

/** Served by src/app/opengraph-image.png (cropped from the master logo). */
const socialImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "TOPAIMA Technology Group logo: Built on Vision. Driven by Innovation.",
};

/** Consistent per-page metadata: title, description, canonical URL and social cards. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const socialTitle = title ? `${title} | ${site.name}` : site.name;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: site.locale,
      url: path,
      title: socialTitle,
      description,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [socialImage],
    },
  };
}
