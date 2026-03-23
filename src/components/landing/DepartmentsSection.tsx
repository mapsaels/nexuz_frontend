import { motion } from "framer-motion";
import { Crown, Calculator, Truck, Wrench } from "lucide-react";

const departments = [
  { icon: Crown, title: "Director Mode", subtitle: "The Control Tower", desc: "Full Triple-Feed Sidebar, Global Metrics Ribbon, Nexy AI with company-wide insights, and Statutory Generator for tax filings.", color: "text-nexuz-blue" },
  { icon: Calculator, title: "Accountant Mode", subtitle: "The Financial Hub", desc: "Revenue vs Expenses focus, Dynamic Calculator (Rate × Tonnage), NAPSA/NHIMA compliance suite, and Payroll Deductor.", color: "text-nexuz-green" },
  { icon: Truck, title: "Transport Manager", subtitle: "The Dispatch Hub", desc: "Fleet Overview Map, Bulk Orders management, driver dispatch with NRC/Passport, and LOADED/OFFLOADED execution.", color: "text-nexuz-amber" },
  { icon: Wrench, title: "Workshop Manager", subtitle: "The Maintenance Suite", desc: "Digital Job Cards linked to Truck IDs, Technical Catalog of spares, and Internal/Freelancer labor toggle.", color: "text-nexuz-cyan" },
];

const DepartmentsSection = () => (
  <section id="departments" className="border-t border-nexuz-dark-border bg-nexuz-dark py-16 sm:py-24">
    <div className="mx-auto max-w-7xl px-5 sm:px-6">
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-10 sm:mb-16 text-center">
        <p className="mb-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-primary">7 Departments, Fully Integrated</p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground lg:text-5xl">
          Where is your profit <span className="nexuz-gradient-text">disappearing?</span>
        </h2>
      </motion.div>
      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
        {departments.map((d, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15 }}
            className="nexuz-card-dark rounded-xl p-6 sm:p-8 transition hover:border-primary/30"
          >
            <div className={`mb-3 sm:mb-4 ${d.color}`}>
              <d.icon size={28} />
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-primary-foreground">{d.title}</h3>
            <p className="mb-2 sm:mb-3 text-sm font-medium text-primary">{d.subtitle}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">{d.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default DepartmentsSection;
