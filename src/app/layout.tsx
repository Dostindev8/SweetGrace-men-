import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dancing-script/wght.css";
import "@fontsource-variable/nunito/wght.css";
import "@fontsource-variable/playfair-display/wght.css";
import { SITE } from "@/data/site";
import "./globals.css";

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
    <html lang="es-DO" suppressHydrationWarning>
      <head>
        <noscript>
          <style>{`.sg-intro-overlay{display:none!important}body{overflow:auto!important}`}</style>
        </noscript>
        <link
          rel="preload"
          as="image"
          href="/images/intro/intro-kitchen.webp"
        />
        <link
          rel="preload"
          as="image"
          href="/images/intro/intro-emblem.webp"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k=${JSON.stringify(SITE.intro.sessionKey)};if(sessionStorage.getItem(k)==="1"){document.documentElement.classList.add("sg-intro-skip");}else{document.documentElement.classList.add("sg-intro-lock");}}catch(e){document.documentElement.classList.add("sg-intro-lock");}})();`,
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
