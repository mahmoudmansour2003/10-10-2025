import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const BusinessPricing: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <motion.header 
        initial={{ opacity: 0, y: 12 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5 }} 
        className="mb-10 text-center"
      >
        <h1 className="text-3xl font-bold text-horizop-navy">Pricing</h1>
        <p className="mt-2 text-horizop-navy/70">Transparent plans that scale from pilot to nationwide rollout.</p>
      </motion.header>

      <div className="grid md:grid-cols-3 gap-6">
        {[{
          name: 'Starter',
          price: '$0.00',
          period: 'per charger / mo',
          features: ['Up to 10 chargers', 'Basic dashboard', 'Email support']
        }, {
          name: 'Growth',
          price: '$7.50',
          period: 'per charger / mo',
          features: ['Unlimited sites', 'Dynamic Load Mgmt', 'Reports & billing']
        }, {
          name: 'Enterprise',
          price: 'Talk to us',
          period: '',
          features: ['SSO & audit logs', '24/7 support', 'Custom SLAs']
        }].map((p, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.05 * i }}
            whileHover={{ y: -4, boxShadow: '0 10px 24px rgba(0,0,0,0.08)' }}
            className="rounded-xl border border-horizop-gold/20 p-6 bg-white shadow-sm"
          >
            <h2 className="text-xl font-semibold text-horizop-navy">{p.name}</h2>
            <div className="mt-4">
              <span className="text-3xl font-bold text-horizop-navy">{p.price}</span>
              {p.period && <span className="ml-1 text-sm text-horizop-navy/60">{p.period}</span>}
            </div>
            <ul className="mt-4 text-sm text-horizop-navy/80 space-y-1 list-disc list-inside">
              {p.features.map((f, idx) => <li key={idx}>{f}</li>)}
            </ul>
            <Link to="/contact-sales" className="mt-6 inline-flex w-full items-center justify-center rounded-md bg-horizop-gold py-2 font-medium text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold">Contact Sales</Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default BusinessPricing;


