import type { Metadata, Viewport } from "next";
import { Dancing_Script, Nunito, Playfair_Display } from "next/font/google";
import { BUSINESS } from "@/config/business";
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
  themeColor: "#EE7893",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://sweetgrace.vercel.app"),
  title: `${BUSINESS.name} | ${BUSINESS.tagline}`,
  description: `${BUSINESS.tagline}. ${BUSINESS.instagramBio}`,
  openGraph: {
    title: `${BUSINESS.name} | ${BUSINESS.tagline}`,
    description: `${BUSINESS.tagline}. ${BUSINESS.instagramBio}`,
    type: "website",
    locale: "es_DO",
    siteName: BUSINESS.name,
    images: [
      {
        url: "/brand/logo.png",
        width: 1024,
        height: 1024,
        alt: `${BUSINESS.name} — ${BUSINESS.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BUSINESS.name} | ${BUSINESS.tagline}`,
    description: `${BUSINESS.tagline}. ${BUSINESS.instagramBio}`,
    images: ["/brand/logo.png"],
  },
  icons: {
    icon: "/brand/logo.png",
    apple: "/brand/logo.png",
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
    name: BUSINESS.name,
    description: `${BUSINESS.tagline}. ${BUSINESS.instagramBio}`,
    telephone: BUSINESS.whatsappDisplay,
    sameAs: [BUSINESS.instagramUrl],
    founder: {
      "@type": "Person",
      name: BUSINESS.owner,
    },
    priceRange: "RD$",
  };

  return (
    <html
      lang="es-DO"
      className={`${dancingScript.variable} ${playfairDisplay.variable} ${nunito.variable}`}
    >
      <body className="min-h-screen bg-[var(--crema)] text-[var(--tinta)] antialiased">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[var(--rosa-cta)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Ir al contenido principal
        </a>
        {children}
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </body>
    </html>
  );
}
