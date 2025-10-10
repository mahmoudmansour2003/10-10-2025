import React from 'react';
import { motion } from 'framer-motion';

const BusinessSolutions: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="relative overflow-hidden rounded-2xl border border-horizop-gold/20 bg-gradient-to-br from-horizop-ivory to-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 px-6 py-12 md:px-10 md:py-16"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-horizop-navy">Solutions for Businesses</h1>
          <p className="mt-3 max-w-3xl text-horizop-navy/70">Horizop Energy helps fleets, workplaces, real-estate and public operators deploy reliable EV charging and energy software at scale.</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="absolute -bottom-10 -right-10 h-56 w-56 rounded-full bg-horizop-gold/20 blur-2xl"
        />
      </div>

      <section className="grid md:grid-cols-3 gap-6 mt-10">
        {[
          { title: 'Workplace Charging', img: '/images/ev-3.jpg', desc: 'Smart scheduling, employee billing, and access control for offices and campuses. OCPP compliant and hardware-agnostic.' },
          { title: 'Fleet Electrification', img: '/images/ev-4.png', desc: 'Optimize depot charging costs with dynamic load management and energy forecasts. API-first platform for dispatch integrations.' },
          { title: 'Public & Retail', img: '/images/ev-5.jpg', desc: 'Driver app, roaming support, and payments out of the box. Increase footfall with reliable, branded charging experiences.' }
        ].map((c, i) => (
          <motion.article
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
            whileHover={{ y: -4 }}
            className="rounded-xl border border-horizop-gold/20 bg-white shadow-sm overflow-hidden"
          >
            <div className="h-40 w-full overflow-hidden">
              <motion.img
                src={c.img}
                onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
                className="h-full w-full object-cover"
                alt={c.title}
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.4 }}
              />
            </div>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-horizop-navy">{c.title}</h2>
              <p className="mt-2 text-sm text-horizop-navy/70">{c.desc}</p>
            </div>
          </motion.article>
        ))}
      </section>

      <section className="mt-12 grid md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="rounded-xl border border-horizop-gold/20 p-6 bg-white shadow-sm"
        >
          <h3 className="text-lg font-semibold text-horizop-navy">Energy & Software</h3>
          <ul className="mt-3 list-disc list-inside text-sm text-horizop-navy/80 space-y-1">
            <li>Dynamic Load Management (DLM) to reduce peak demand</li>
            <li>Tariff-aware smart charging and demand response</li>
            <li>Operator dashboard with alerts, health and analytics</li>
            <li>OCPP 1.6/2.0 ready and hardware-agnostic</li>
          </ul>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-xl border border-horizop-gold/20 p-6 bg-white shadow-sm"
        >
          <h3 className="text-lg font-semibold text-horizop-navy">Why Horizop Energy</h3>
          <ul className="mt-3 list-disc list-inside text-sm text-horizop-navy/80 space-y-1">
            <li>Rapid rollout with pre-vetted charger profiles</li>
            <li>Multi-site management with role-based access</li>
            <li>Billing, invoicing and tax-compliant reports</li>
            <li>Global i18n, enterprise SSO and audit logs</li>
          </ul>
        </motion.div>
      </section>
    </div>
  );
};

export default BusinessSolutions;


