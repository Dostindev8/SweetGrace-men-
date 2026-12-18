import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dancing-script/wght.css";
import "@fontsource-variable/nunito/wght.css";
import { SITE } from "@/data/site";
import { GOOGLE_REPUTATION } from "@/config/reviews.config";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#EA769D",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.siteUrl),
  title: SITE.seoTitle,
  description: `${SITE.tagline}. ${SITE.instagramBio}`,
  openGraph: {
    title: SITE.seoTitle,
    description: `${SITE.tagline}. ${SITE.instagramBio}`,
    type: "website",
    locale: "es_DO",
    siteName: SITE.name,
    images: [
      {
        url: SITE.brand.ogImage,
        width: 1200,
        height: 630,
        alt: `${SITE.businessName} — ${SITE.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.seoTitle,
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

const CRITICAL_INTRO_CSS = `
html.sg-intro-skip .sg-intro-overlay{display:none!important}
html.sg-intro-lock,html.sg-intro-lock body{overflow:hidden!important;height:100%}
html.sg-intro-lock .sg-wave-bg>:not(.sg-intro-overlay){visibility:hidden!important;pointer-events:none!important}
.sg-intro-overlay{background-color:#FFF5F8;position:fixed;inset:0;z-index:90}
`.trim();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Bakery",
    name: SITE.businessName,
    alternateName: SITE.name,
    description: `${SITE.tagline}. ${SITE.instagramBio}`,
    url: SITE.siteUrl,
    image: `${SITE.siteUrl}${SITE.brand.ogImage}`,
    telephone: SITE.whatsappDisplay,
    email: SITE.email,
    sameAs: [SITE.instagramUrl],
    address: {
      "@type": "PostalAddress",
      streetAddress: "C. P.º de los Locutores 55, Ensanche Quisqueya",
      addressLocality: "Santo Domingo",
      postalCode: "10145",
      addressCountry: "DO",
    },
    founder: {
      "@type": "Person",
      name: SITE.owner,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: GOOGLE_REPUTATION.ratingValue,
      reviewCount: GOOGLE_REPUTATION.reviewCount,
      bestRating: 5,
      worstRating: 1,
    },
    priceRange: "RD$",
  };

  return (
    <html lang="es-DO" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: CRITICAL_INTRO_CSS }} />
        <noscript>
          <style>{`.sg-intro-overlay{display:none!important}html.sg-intro-lock,html.sg-intro-lock body{overflow:auto!important;height:auto}html.sg-intro-lock .sg-wave-bg>:not(.sg-intro-overlay){visibility:visible!important;pointer-events:auto!important}`}</style>
        </noscript>
        <link
          rel="preload"
          as="image"
          href={SITE.intro.kitchenSrc}
          imageSrcSet={SITE.intro.kitchenSrcSetWebp}
          imageSizes="100vw"
        />
        <link
          rel="preload"
          as="image"
          href={SITE.intro.emblemSrc}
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
