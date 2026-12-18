import { CalendarClock, CakeSlice, CreditCard, MessageCircleCheck } from "lucide-react";

const STEPS = [
  {
    number: 1,
    title: "Elige tus postres",
    description: "Explora el menú, selecciona tamaño o presentación y agrégalos al carrito.",
    Icon: CakeSlice,
  },
  {
    number: 2,
    title: "Tus datos y fecha",
    description: "Completa tus datos, elige retiro o delivery y la fecha de entrega deseada.",
    Icon: CalendarClock,
  },
  {
    number: 3,
    title: "Deposita el 50%",
    description: "Realiza el depósito del 50% a la cuenta del banco de tu preferencia.",
    Icon: CreditCard,
  },
  {
    number: 4,
    title: "Envía tu comprobante",
    description: "Envía tu comprobante por WhatsApp y completa el resto el día de la entrega.",
    Icon: MessageCircleCheck,
  },
] as const;

export function HowToOrderSection() {
  return (
    <section
      id="como-pedir"
      aria-labelledby="how-to-order-heading"
      className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6"
    >
      <div className="text-center">
        <p className="inline-flex items-center rounded-full bg-[var(--menta-suave)] px-3.5 py-1 text-xs font-extrabold tracking-wider text-[var(--menta-fuerte)] uppercase">
          Proceso sencillo
        </p>
        <h2
          id="how-to-order-heading"
          className="mt-2 text-3xl font-extrabold text-[var(--teal-oscuro)] sm:text-4xl"
        >
          Cómo pedir
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm font-semibold text-[var(--tinta)]/75">
          Todos los encargos se confirman con un depósito inicial del 50%. El saldo
          restante se completa el día de la entrega.
        </p>
      </div>

      <ol className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ number, title, description, Icon }) => (
          <li
            key={number}
            className="sg-card relative flex flex-col items-center border border-[var(--rosa)]/15 p-5 text-center"
          >
            <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--rosa-suave)] text-[var(--rosa-texto)]">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="text-xs font-extrabold tracking-widest text-[var(--rosa-texto)] uppercase">
              Paso {number}
            </span>
            <h3 className="mt-1 text-base font-extrabold text-[var(--teal-oscuro)]">
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--tinta)]/75">
              {description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
