import React from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, Video, BookOpen, ExternalLink } from 'lucide-react';

const Resources: React.FC = () => {
  const resources = [
    {
      category: 'Documentation',
      items: [
        { title: 'OCPP 2.0.1 Implementation Guide', type: 'PDF', size: '2.4 MB', icon: FileText },
        { title: 'API Reference Documentation', type: 'Web', size: 'Online', icon: ExternalLink },
        { title: 'Hardware Compatibility List', type: 'PDF', size: '1.8 MB', icon: FileText },
        { title: 'Security Best Practices', type: 'PDF', size: '3.1 MB', icon: FileText }
      ]
    },
    {
      category: 'Training Materials',
      items: [
        { title: 'Installation & Setup Video', type: 'Video', size: '15 min', icon: Video },
        { title: 'Troubleshooting Guide', type: 'PDF', size: '4.2 MB', icon: BookOpen },
        { title: 'Advanced Configuration', type: 'Video', size: '22 min', icon: Video },
        { title: 'Partner Onboarding Checklist', type: 'PDF', size: '1.2 MB', icon: FileText }
      ]
    },
    {
      category: 'Marketing Assets',
      items: [
        { title: 'Horizop Energy Brand Guidelines', type: 'PDF', size: '5.6 MB', icon: FileText },
        { title: 'Product Brochures', type: 'PDF', size: '8.3 MB', icon: FileText },
        { title: 'Case Study Templates', type: 'PDF', size: '2.1 MB', icon: FileText },
        { title: 'Social Media Kit', type: 'ZIP', size: '12.4 MB', icon: Download }
      ]
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-horizop-navy">Partner Resources</h1>
        <p className="mt-3 max-w-3xl mx-auto text-horizop-navy/70">
          Everything you need to succeed with Horizop Energy. Download guides, watch training videos, and access marketing materials.
        </p>
      </motion.div>

      <div className="space-y-12">
        {resources.map((category, categoryIndex) => (
          <motion.section
            key={category.category}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 * categoryIndex }}
            className="bg-white rounded-xl border border-horizop-gold/20 p-8 shadow-sm"
          >
            <h2 className="text-2xl font-semibold text-horizop-navy mb-6">{category.category}</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {category.items.map((item, itemIndex) => (
                <motion.div
                  key={itemIndex}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.05 * itemIndex }}
                  whileHover={{ y: -2 }}
                  className="flex items-center justify-between p-4 rounded-lg border border-horizop-gold/10 hover:border-horizop-gold/30 hover:bg-horizop-gold/5 transition-all duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <item.icon className="h-5 w-5 text-horizop-gold flex-shrink-0" />
                    <div>
                      <h3 className="font-medium text-horizop-navy">{item.title}</h3>
                      <p className="text-sm text-horizop-navy/60">{item.type} • {item.size}</p>
                    </div>
                  </div>
                  <button className="text-horizop-gold hover:text-horizop-navy transition-colors">
                    <Download className="h-4 w-4" />
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.section>
        ))}
      </div>

    </div>
  );
};

export default Resources;
