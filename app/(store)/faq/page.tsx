import React from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: 'NOTICE — One account per evaluator',
    a: `To ensure fairness and strict compliance with our platform's regulations, each evaluator is permitted to register and use only one account.

Any instance of duplicate account registration or malicious account creation may result in suspension or termination of additional accounts, or restrictions on account functionalities.

We appreciate your cooperation in maintaining a fair and secure environment.`,
  },
  {
    q: 'DEPOSIT',
    a: `To ensure the security of your funds and the accuracy of information, all deposit transactions must be coordinated through our customer support team.

Please contact our customer support to obtain the latest deposit details and instructions before proceeding with any transactions.

Thank you for your understanding and cooperation.`,
  },
  {
    q: 'REDEMPTION',
    a: `To ensure a smooth and secure redemption process, please adhere to the following requirements:

• Complete evaluation for all products: ensure that all related products have been fully evaluated.

• After a successful redemption submission: contact our customer support team to confirm the details and complete the account verification process.

Failure to complete these steps may result in delays or other issues. Thank you for your cooperation.`,
  },
  {
    q: 'EVALUATION',
    a: `To enhance your experience, the following rules apply to account evaluations:

• Minimum balance: a minimum account balance of 50 USD is required to begin the evaluation process.

• General fashion products: evaluating general (normal) fashion products yields a gross commission of 0.5% of the product price.

• Latest fashion (premium) products: evaluating premium products yields a gross commission of 20% of the product price (or 20% of the funded shortfall when a premium task was completed after a pending/negative-balance step, as implemented in the platform).

• Referral bonus: if your account was registered with a referrer, you receive the full gross evaluation commission; an additional 28% of that same gross amount is credited to your direct referrer (not deducted from your reward). Training accounts use the same 0.5% / 20% product-type rates for gross commission.

Commission rules above reflect how the platform calculates rewards; support can clarify edge cases.`,
  },
];

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-white pt-32 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-black uppercase tracking-tighter mb-4 text-center">Frequently Asked Questions</h1>
        <p className="text-zinc-500 text-center mb-16 uppercase tracking-widest text-xs font-bold">
          Policies, deposits, redemption, and evaluations
        </p>

        <div className="space-y-6">
          {faqs.map((faq, i) => (
            <div key={i} className="border-b border-zinc-100 pb-6 group cursor-pointer">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-black uppercase tracking-tight text-lg group-hover:text-zinc-600 transition-colors pr-4">
                  {faq.q}
                </h3>
                <ChevronDown className="text-zinc-400 group-hover:text-black transition-colors shrink-0" size={20} />
              </div>
              <p className="text-zinc-500 text-sm leading-relaxed max-w-2xl whitespace-pre-line">
                {faq.a}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-20 p-12 bg-zinc-50 text-center">
          <h2 className="text-xl font-black uppercase tracking-tight mb-4 text-black">Still have questions?</h2>
          <p className="text-zinc-500 text-sm mb-8 uppercase tracking-widest font-bold">Our support team is available to assist you.</p>
          <a href="/contact"
            className="inline-block bg-black text-white px-8 py-4 font-black uppercase tracking-widest text-sm hover:bg-zinc-800 transition-all"
          >
            Contact Us
          </a>
        </div>
      </div>
    </div>
  );
}
