import React from 'react';
import { motion } from 'framer-motion';

const BusinessCaseStudies: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="relative overflow-hidden rounded-2xl border border-horizop-gold/20 bg-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 px-6 py-12 md:px-10 md:py-16"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-horizop-navy">Case Studies</h1>
          <p className="mt-3 max-w-3xl text-horizop-navy/70">A snapshot of how organizations use Horizop Energy to deploy reliable EV charging and optimize energy spend.</p>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-10">
        {[{
          title: 'Corporate HQ Campus',
          impact: '45% lower peak demand charges',
          note: 'Dynamic Load Management across 120 chargers'
        }, {
          title: 'Logistics Fleet Depot',
          impact: '98% charger uptime',
          note: 'Automated health alerts and overnight scheduling'
        }, {
          title: 'Retail Parking',
          impact: '+18% dwell time',
          note: 'Branded driver app and contactless payments'
        }].map((c, i) => (
          <motion.article
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 * i }}
            className="rounded-xl border border-horizop-gold/20 p-6 bg-white shadow-sm"
          >
            <h2 className="text-lg font-semibold text-horizop-navy">{c.title}</h2>
            <p className="mt-2 text-sm text-horizop-navy/70">{c.note}</p>
            <p className="mt-3 text-horizop-gold font-semibold">{c.impact}</p>
          </motion.article>
        ))}
      </div>
    </div>
  );
};

export default BusinessCaseStudies;


