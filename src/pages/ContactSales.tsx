import React, { useState } from 'react';

const ContactSales: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-horizop-navy">Contact Sales</h1>
      <p className="mt-2 text-horizop-navy/70">Tell us about your project and a Horizop Energy specialist will get in touch.</p>

      {submitted ? (
        <div className="mt-8 rounded-lg border border-horizop-gold/20 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-horizop-navy">Thanks! 🎉</h2>
          <p className="mt-2 text-horizop-navy/70">We received your request and will reach out within 1–2 business days.</p>
        </div>
      ) : (
        <form
          className="mt-8 grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
        >
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-horizop-navy">First name</label>
              <input required className="mt-1 w-full rounded-md border border-horizop-gold/30 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-horizop-gold/40" />
            </div>
            <div>
              <label className="block text-sm font-medium text-horizop-navy">Last name</label>
              <input required className="mt-1 w-full rounded-md border border-horizop-gold/30 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-horizop-gold/40" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-horizop-navy">Work email</label>
            <input type="email" required className="mt-1 w-full rounded-md border border-horizop-gold/30 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-horizop-gold/40" />
          </div>
          <div>
            <label className="block text-sm font-medium text-horizop-navy">Company</label>
            <input className="mt-1 w-full rounded-md border border-horizop-gold/30 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-horizop-gold/40" />
          </div>
          <div>
            <label className="block text-sm font-medium text-horizop-navy">How can we help?</label>
            <textarea rows={5} className="mt-1 w-full rounded-md border border-horizop-gold/30 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-horizop-gold/40" placeholder="Fleet, workplace, retail, public charging…" />
          </div>
          <button type="submit" className="mt-2 inline-flex items-center justify-center rounded-md bg-horizop-gold px-4 py-2 font-medium text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold">
            Submit
          </button>
        </form>
      )}
    </div>
  );
};

export default ContactSales;
