import { motion } from "framer-motion";

const results = [
  { value: "32%", label: "Average cost reduction in first 90 days" },
  { value: "4.2x", label: "Return on investment within 6 months" },
  { value: "98%", label: "On-time delivery improvement" },
];

const ResultsSection = () => (
  <section id="results" className="border-t border-nexuz-dark-border bg-nexuz-dark py-16 sm:py-24">
    <div className="mx-auto max-w-7xl px-5 sm:px-6">
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-10 sm:mb-16 text-center">
        <p className="mb-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-primary">Real Fleets, Real Results</p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground lg:text-5xl">
          Experience the <span className="nexuz-gradient-text">ROI</span>
        </h2>
      </motion.div>
      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
        {results.map((r, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15 }}
            className="nexuz-card-dark rounded-xl p-6 sm:p-8 text-center"
          >
            <p className="nexuz-gradient-text mb-2 font-display text-4xl sm:text-5xl font-bold">{r.value}</p>
            <p className="text-sm text-muted-foreground">{r.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default ResultsSection;
