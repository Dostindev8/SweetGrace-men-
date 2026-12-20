"use client";

import { WhatsAppIcon } from "@/components/BrandIcons";
import { buildGenericInquiryUrl } from "@/lib/whatsapp";
import { useCartStore } from "@/store/cart";

export function WhatsAppFab() {
  const isDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  if (isDrawerOpen) return null;

  return (
    <a
      href={buildGenericInquiryUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir a Sweet Grace por WhatsApp"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--whatsapp-cta)] text-white shadow-lg transition hover:scale-105 hover:brightness-95"
      style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
