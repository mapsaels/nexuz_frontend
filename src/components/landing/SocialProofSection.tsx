import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Star, Quote, TrendingUp, Shield, Truck, Building2 } from "lucide-react";

const useCountUp = (end: number, duration = 1800) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * end * 10) / 10);
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [end, duration]);

  return { ref, count };
};

const CounterCard = ({ end, suffix, label, decimals = 0 }: { end: number; suffix: string; label: string; decimals?: number }) => {
  const { ref, count } = useCountUp(end);
  return (
    <div ref={ref} className="rounded-xl border border-nexuz-dark-border bg-nexuz-dark-card/40 px-4 py-5 text-center">
      <p className="font-display text-2xl sm:text-3xl font-bold text-primary">
        {decimals > 0 ? count.toFixed(decimals) : Math.round(count)}{suffix}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
};

const logos = [
  { name: "Zambezi Haulage", icon: Truck },
  { name: "Copperbelt Logistics", icon: Building2 },
  { name: "SADC FreightLink", icon: TrendingUp },
  { name: "Kasumbalesa Transport", icon: Truck },
  { name: "Ndola Express", icon: Building2 },
  { name: "Lusaka Cargo Co.", icon: TrendingUp },
];

const testimonials = [
  {
    quote: "Nexuz cut our admin time by 60%. Sending invoices with POD attached saved us from delayed payments in the first month.",
    name: "David Mwanza",
    role: "Director, Zambezi Haulage",
    stars: 5,
  },
  {
    quote: "ZRA compliance used to be a headache. Now it's fully automated — invoices, QR codes, audit trails, everything.",
    name: "Grace Tembo",
    role: "Accountant, Copperbelt Logistics",
    stars: 5,
  },
  {
    quote: "The Virtual Workshop module transformed how we manage maintenance. Digital job cards and P/L per truck — game changer.",
    name: "Joseph Banda",
    role: "Fleet Manager, SADC FreightLink",
    stars: 5,
  },
];

const SocialProofSection = () => (
  <section className="border-t border-nexuz-dark-border bg-nexuz-dark py-16 sm:py-24">
    <div className="mx-auto max-w-7xl px-5 sm:px-6">
      {/* Trusted By */}
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-14 text-center">
        <p className="mb-8 text-xs font-medium uppercase tracking-widest text-muted-foreground">Trusted by Zambia's leading haulers</p>
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
          {logos.map((l, i) => (
            <motion.div
              key={l.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-2 rounded-lg border border-nexuz-dark-border bg-nexuz-dark-card/50 px-4 py-2.5 transition hover:border-primary/30"
            >
              <l.icon size={16} className="text-primary" />
              <span className="font-display text-xs font-semibold text-muted-foreground">{l.name}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Testimonials */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12 }}
            className="rounded-xl border border-nexuz-dark-border bg-nexuz-dark-card/60 p-5 sm:p-6 transition hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
          >
            <Quote size={20} className="mb-3 text-primary/40" />
            <p className="mb-4 text-sm leading-relaxed text-muted-foreground italic">"{t.quote}"</p>
            <div className="flex items-center gap-1 mb-3">
              {Array.from({ length: t.stars }).map((_, s) => (
                <Star key={s} size={13} className="fill-nexuz-amber text-nexuz-amber" />
              ))}
            </div>
            <p className="text-sm font-semibold text-primary-foreground">{t.name}</p>
            <p className="text-xs text-muted-foreground">{t.role}</p>
          </motion.div>
        ))}
      </div>

      {/* Stats ribbon with counter animation */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4"
      >
        <CounterCard end={380} suffix="+" label="Trucks Managed" />
        <CounterCard end={98} suffix="%" label="Uptime" />
        <CounterCard end={4.2} suffix="×" label="ROI Average" decimals={1} />
        <CounterCard end={32} suffix="%" label="Cost Reduction" />
      </motion.div>
    </div>
  </section>
);

export default SocialProofSection;
