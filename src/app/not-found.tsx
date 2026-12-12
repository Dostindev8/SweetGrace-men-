import Link from "next/link";
import Image from "next/image";
import { SITE } from "@/data/site";

export default function NotFound() {
  return (
    <main className="sg-wave-bg flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
      <div className="sg-card max-w-md p-8">
        <div className="relative mx-auto mb-4 h-24 w-24">
          <Image
            src={SITE.brand.logoPng}
            alt={SITE.name}
            fill
            quality={95}
            className="object-contain"
            sizes="96px"
          />
        </div>
        <h1 className="font-serif text-3xl font-bold text-[var(--tinta)]">
          Página no encontrada
        </h1>
        <p className="mt-3 text-sm text-[var(--tinta)]/80">
          El enlace que buscas no existe o fue movido. Vuelve al menú oficial de{" "}
          {SITE.name}.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--rosa-cta)] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--rosa-fuerte)]"
        >
          Volver al menú
        </Link>
      </div>
    </main>
  );
}
