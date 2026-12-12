import type { Metadata, Viewport } from "next";
import { Dancing_Script, Nunito, Playfair_Display } from "next/font/google";
import { SITE } from "@/data/site";
import "./globals.css";

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-dancing",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#EA769D",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.siteUrl),
  title: `${SITE.name} | ${SITE.tagline}`,
  description: `${SITE.tagline}. ${SITE.instagramBio}`,
  openGraph: {
    title: `${SITE.name} | ${SITE.tagline}`,
    description: `${SITE.tagline}. ${SITE.instagramBio}`,
    type: "website",
    locale: "es_DO",
    siteName: SITE.name,
    images: [
      {
        url: SITE.brand.ogImage,
        width: 1200,
        height: 630,
        alt: `${SITE.name} — ${SITE.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} | ${SITE.tagline}`,
    description: `${SITE.tagline}. ${SITE.instagramBio}`,
    images: [SITE.brand.ogImage],
  },
  icons: {
    icon: [
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon.ico" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Bakery",
    name: SITE.name,
    description: `${SITE.tagline}. ${SITE.instagramBio}`,
    telephone: SITE.whatsappDisplay,
    email: SITE.email,
    sameAs: [SITE.instagramUrl],
    founder: {
      "@type": "Person",
      name: SITE.owner,
    },
    priceRange: "RD$",
  };

  return (
    <html
      lang="es-DO"
      className={`${dancingScript.variable} ${playfairDisplay.variable} ${nunito.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(sessionStorage.getItem("sweetgrace-intro-seen-v2")==="1"){document.documentElement.classList.add("sg-intro-skip");}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--crema)] text-[var(--tinta)] antialiased">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[var(--rosa-cta)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Ir al contenido principal
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
