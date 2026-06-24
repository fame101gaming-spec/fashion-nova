import React from 'react';
import Link from 'next/link';
import { FileText, Shield, AlertCircle, CreditCard, Lock, RefreshCw, Scale, Mail } from 'lucide-react';

export const dynamic = 'force-dynamic';

const sections = [
  {
    id: 'accounts',
    icon: Lock,
    title: '1. Account Registration & Security',
    content: [
      'Every new evaluator must deposit $26 to activate their account.',
      'Each phone number may only be used to register one account. If duplicate use of the same number is detected, the platform reserves the right to freeze the account and permanently prohibit the account holder from working on the platform.',
      'Evaluators are responsible for maintaining the confidentiality of their account and password. The platform will not compensate for any losses caused by evaluator negligence.',
    ],
  },
  {
    id: 'platform',
    icon: Shield,
    title: '2. Evaluation Process & Platform Operations',
    content: [
      'All fashion products are automatically matched to evaluator account activity and randomly distributed to qualified accounts. This ensures a fair and harmonious platform environment where evaluators can properly complete product evaluations and receive reasonable commissions based on merchant conditions.',
      'To ensure fairness among all cooperating merchants, the platform randomly distributes fashion products from 30 different merchants to each evaluator, supporting long-term and balanced platform operations.',
      'Products are allocated based on evaluator membership, with a minimum of 30 products and a maximum of 40 products per account.',
      'Evaluators must ensure that all fashion products have been successfully uploaded to the database before requesting redemption or account closure. Otherwise, the request will be considered invalid.',
    ],
  },
  {
    id: 'financial',
    icon: CreditCard,
    title: '3. Commissions & Financial Policies',
    content: [
      'The platform provides different commission rates based on evaluator membership. For general products, commissions range from 0.5% to 1.5%. For the latest products, commissions range from 20% to 45%.',
      'Before evaluating fashion products, each evaluator must maintain a minimum $100 security deposit. After completing all product evaluations, evaluators may redeem funds from their account, with redemptions limited to once per day.',
      'Evaluators must confirm the deposit address with Customer Support before each deposit to avoid losses. The platform is not responsible for any losses caused by incorrect deposits.',
      'After submitting a redemption request, evaluators must reconfirm redemption details with Customer Support. Approved redemption amounts are typically received on the same day.',
      'All existing redemption requests will be canceled once an evaluator receives the Newcomer’s Reward, which may only be claimed once per evaluator.',
      'Evaluators must provide accurate personal and banking information when requesting redemption to ensure legal compliance and tax reporting. Providing false or outdated information will result in permanent account freezing and related responsibility.',
    ],
  },
  {
    id: 'conduct',
    icon: AlertCircle,
    title: '4. Compliance & Disciplinary Action',
    content: [
      'If an evaluator account is frozen, the merchant will determine whether the account is eligible for unfreezing.',
      'If an evaluator fails to complete product evaluations on time without providing a valid explanation or notifying Customer Support, the platform may take necessary actions, including temporary account freezing, requiring additional deposits, or pursuing legal responsibility.',
      'Any attempt to disrupt platform operations or its peaceful working environment will not be tolerated. The platform reserves the right to pursue legal action, claim compensation for losses, and protect its reputation and interests.',
      'The platform implements identity verification procedures in accordance with local anti-money laundering and anti-terrorism financing regulations. Evaluators must comply with all local and international laws, including tax and foreign exchange regulations.',
      'If an evaluator fails to submit compliant information or complete verification within the required time frame, the redemption request will be rejected.',
      'Applying for an account extension may affect the evaluator’s reputation points.',
    ],
  },
  {
    id: 'general',
    icon: FileText,
    title: '5. Privacy, Support & Updates',
    content: [
      'Evaluators may submit complaints or suggestions through Customer Support. The platform will review and respond within a reasonable time.',
      'The platform will keep all evaluator information confidential in accordance with the Privacy Policy and applicable data protection laws and will comply with local personal information protection regulations.',
      'The platform reserves the right to update these rules to ensure compliance with legal regulations and market practices. Any changes will be announced in advance through platform notices and email notifications.',
      'All fashion evaluators are required to strictly follow the above rules. We are committed to providing a safe, compliant trading environment and ensuring that all evaluators can enjoy a high-quality service experience. If you have any questions, please contact our customer support team promptly.',
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* Hero */}
      <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-800 text-white py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-xs font-semibold tracking-widest uppercase text-zinc-400 border border-zinc-700 px-3 py-1 rounded-full">Legal</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight mb-4">Terms &amp; Conditions</h1>
          <p className="text-zinc-400 text-lg max-w-2xl leading-relaxed">
            Please read these terms carefully before using Fashion Nova. They govern your access to and use of our platform and services.
          </p>
          <div className="mt-8 flex flex-wrap gap-6 text-sm text-zinc-500">
            <span>Effective date: January 1, 2026</span>
            <span>·</span>
            <span>Last updated: April 2026</span>
            <span>·</span>
            <span>Version 2.0</span>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="border-b border-zinc-100 bg-zinc-50">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4">Table of Contents</p>
          <div className="flex flex-wrap gap-2">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="text-sm text-zinc-600 hover:text-black border border-zinc-200 hover:border-zinc-400 bg-white px-3 py-1.5 rounded-full transition-all"
              >
                {s.title.split('. ')[1]}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-16">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <div key={section.id} id={section.id} className="scroll-mt-24">
                <div className="flex items-start gap-5 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon size={18} className="text-zinc-700" />
                  </div>
                  <h2 className="text-2xl font-bold text-zinc-900">{section.title}</h2>
                </div>
                <div className="pl-15 space-y-4 ml-[60px]">
                  {section.content.map((para, i) => (
                    <p key={i} className={`leading-relaxed text-sm ${para.startsWith('—') ? 'pl-4 border-l-2 border-zinc-200 text-zinc-500' : 'text-zinc-600'}`}>
                      {para}
                    </p>
                  ))}
                </div>
                <div className="mt-10 border-b border-zinc-100" />
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="mt-16 bg-zinc-50 border border-zinc-200 rounded-2xl p-8 text-center">
          <p className="text-sm text-zinc-500 mb-4">Questions about these Terms &amp; Conditions?</p>
          <Link href="/contact" className="inline-flex items-center gap-2 bg-black text-white text-sm font-semibold px-6 py-3 rounded-full hover:bg-zinc-800 transition-colors">
            <Mail size={15} /> Contact Support
          </Link>
          <p className="text-xs text-zinc-400 mt-4">
            Also see our{' '}
            <Link href="/privacy" className="underline hover:text-black">Privacy Policy</Link>
            {' '}and{' '}
            <Link href="/about" className="underline hover:text-black">About Us</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
